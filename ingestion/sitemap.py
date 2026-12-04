import urllib.parse
import requests

USER_AGENT = "ZeeAI-Knowledge-Ingestion/1.0"


def discover_sitemap_urls(start_url, max_pages=12):
    parsed = urllib.parse.urlparse(start_url)
    sitemap_url = f"{parsed.scheme}://{parsed.netloc}/sitemap.xml"
    try:
        response = requests.get(
            sitemap_url,
            headers={"User-Agent": USER_AGENT},
            timeout=12,
        )
        response.raise_for_status()
    except requests.RequestException:
        return []

    text = response.text
    urls = []
    for tag in ("<loc>", "&lt;loc&gt;"):
        if tag not in text:
            continue
    from xml.etree import ElementTree
    try:
        root = ElementTree.fromstring(text)
    except ElementTree.ParseError:
        return []

    for element in root.iter():
        if element.tag.endswith("loc") and element.text:
            urls.append(element.text.strip())
    return urls[:max_pages]
