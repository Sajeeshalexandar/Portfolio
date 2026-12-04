import hashlib
import ipaddress
import socket
import time
import urllib.parse
import urllib.robotparser
from datetime import datetime, timezone

import requests
from bs4 import BeautifulSoup
from sitemap import discover_sitemap_urls


MAX_RESPONSE_BYTES = 2_000_000
REQUEST_TIMEOUT = 12
USER_AGENT = "ZeeAI-Knowledge-Ingestion/1.0"


def is_private_address(address):
    try:
        parsed = ipaddress.ip_address(address)
        return parsed.is_private or parsed.is_loopback or parsed.is_link_local or parsed.is_reserved or parsed.is_unspecified
    except ValueError:
        return True


def validate_public_url(raw_url):
    parsed = urllib.parse.urlparse(raw_url)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS URLs are allowed.")
    if parsed.username or parsed.password:
        raise ValueError("Embedded URL credentials are not allowed.")
    hostname = parsed.hostname
    if not hostname or hostname == "localhost" or hostname.endswith(".localhost"):
        raise ValueError("Local and private network addresses are not allowed.")
    try:
        addresses = socket.getaddrinfo(hostname, parsed.port or (443 if parsed.scheme == "https" else 80))
    except socket.gaierror as error:
        raise ValueError(f"Hostname could not be resolved: {error}") from error
    if not addresses or any(is_private_address(address[4][0]) for address in addresses):
        raise ValueError("The URL resolves to a private network address.")
    return parsed


def fetch(url):
    response = requests.get(
        url,
        headers={"User-Agent": USER_AGENT},
        timeout=REQUEST_TIMEOUT,
        allow_redirects=True,
    )
    final_url = response.url
    validate_public_url(final_url)
    if not response.ok:
        raise ValueError(f"Page returned HTTP {response.status_code}.")
    content_type = response.headers.get("Content-Type", "")
    if "text/html" not in content_type and "application/xhtml+xml" not in content_type:
        raise ValueError("Only public HTML pages are supported.")
    content = response.content
    if len(content) > MAX_RESPONSE_BYTES:
        raise ValueError("The page exceeds the 2 MB extraction limit.")
    return content.decode(response.encoding or "utf-8", errors="replace"), final_url


def clean_text(value):
    return " ".join(value.replace("\xa0", " ").split()) if value else ""


def extract_page(html, final_url, platform):
    soup = BeautifulSoup(html, "html.parser")
    for element in soup(["script", "style", "noscript", "nav", "header", "footer", "aside", "form"]):
        element.decompose()

    title_element = soup.find("h1") or soup.find("title")
    title = clean_text(title_element.get_text(" ", strip=True)) if title_element else ""
    description_element = soup.find("meta", attrs={"name": "description"}) or soup.find("meta", attrs={"property": "og:description"})
    description = clean_text(description_element.get("content")) if description_element else ""
    body_root = soup.find("main") or soup.find("article") or soup.find(attrs={"role": "main"}) or soup.body or soup
    body = clean_text(body_root.get_text("\n", strip=True))

    canonical_element = soup.find("link", attrs={"rel": "canonical"})
    canonical_url = urllib.parse.urljoin(final_url, canonical_element.get("href")) if canonical_element and canonical_element.get("href") else final_url
    domain = urllib.parse.urlparse(canonical_url).hostname or ""

    links = []
    for anchor in soup.find_all("a", href=True):
        absolute = urllib.parse.urljoin(final_url, anchor["href"])
        parsed = urllib.parse.urlparse(absolute)
        if parsed.scheme not in ("http", "https"):
            continue
        label = clean_text(anchor.get_text(" ", strip=True)) or parsed.hostname
        if absolute != final_url:
            links.append({"label": label, "href": absolute})
    unique_links = []
    seen = set()
    for link in links:
        if link["href"] not in seen:
            seen.add(link["href"])
            unique_links.append(link)

    content_hash = hashlib.sha256(body.encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc).isoformat()
    return {
        "source": {
            "url": canonical_url,
            "domain": domain,
            "platform": platform,
            "sourceType": "public_webpage",
            "extractedAt": now,
            "lastChecked": now,
        },
        "content": {
            "title": title,
            "description": description,
            "body": body[:20_000],
            "publishedAt": "",
            "contentUrl": canonical_url,
            "category": "general_webpage",
            "tags": [],
        },
        "metadata": {
            "language": soup.html["lang"] if soup.html and soup.html.get("lang") else "unknown",
            "contentHash": content_hash,
            "verificationStatus": "unverified",
            "approvalStatus": "pending",
        },
        "discoveredLinks": unique_links[:100],
    }


def robots_allow(url):
    parsed = urllib.parse.urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    try:
        parser = urllib.robotparser.RobotFileParser()
        parser.set_url(robots_url)
        parser.read()
        return parser.can_fetch(USER_AGENT, url)
    except Exception:
        return True


def crawl_public_source(start_url, platform="website", max_pages=12):
    max_pages = max(1, min(int(max_pages), 12))
    validate_public_url(start_url)
    origin = urllib.parse.urlparse(start_url).scheme + "://" + urllib.parse.urlparse(start_url).netloc
    queue = [start_url]
    for sitemap_url in discover_sitemap_urls(start_url, max_pages):
        if sitemap_url.startswith(origin) and sitemap_url not in queue:
            queue.append(sitemap_url)
    visited = set()
    pages = []
    failures = []

    while queue and len(pages) < max_pages:
        url = queue.pop(0)
        if url in visited:
            continue
        visited.add(url)
        if not url.startswith(origin):
            failures.append({"url": url, "reason": "External domain blocked until explicitly approved."})
            continue
        if not robots_allow(url):
            failures.append({"url": url, "reason": "Blocked by robots.txt."})
            continue
        try:
            html, final_url = fetch(url)
            page = extract_page(html, final_url, platform)
            pages.append(page)
            for link in page["discoveredLinks"]:
                absolute = link["href"]
                if absolute.startswith(origin) and absolute not in visited and absolute not in queue:
                    queue.append(absolute)
            time.sleep(0.5)
        except Exception as error:
            failures.append({"url": url, "reason": str(error)})

    return {"pages": pages, "failures": failures, "visited": len(visited)}
