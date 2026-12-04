import { portfolioKnowledge } from '../../data/portfolioKnowledge.js';
import approvedKnowledgeExport from '../../data/approvedKnowledge.json';
import { Index } from 'flexsearch';

function normalize(value) {
  return value
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function buildChunks() {
  const chunks = [];
  const personal = portfolioKnowledge.personal;
  chunks.push({
    category: 'profile',
    text: `${personal.name} is a ${personal.role} based in ${personal.location}. ${personal.introduction} Availability: ${personal.availability}.`,
  });

  Object.entries(portfolioKnowledge.skills).forEach(([category, skills]) => {
    chunks.push({
      category: `skills:${category}`,
      text: `${category} skills: ${skills.join(', ')}.`,
    });
  });

  chunks.push({
    category: 'education',
    text: `Education: ${portfolioKnowledge.education.degree} at ${portfolioKnowledge.education.institution}, ${portfolioKnowledge.education.period}. CGPA: ${portfolioKnowledge.education.cgpa}.`,
  });
  chunks.push({
    category: 'higher-secondary',
    text: `Higher Secondary Education: ${portfolioKnowledge.education.higherSecondary.institution}, ${portfolioKnowledge.education.higherSecondary.period}. ${portfolioKnowledge.education.higherSecondary.board}, ${portfolioKnowledge.education.higherSecondary.percentage}.`,
  });
  chunks.push({
    category: 'recognition',
    text: `Recognition: ${portfolioKnowledge.recognition}`,
  });
  chunks.push({
    category: 'location',
    text: `Location: ${portfolioKnowledge.personal.location}. Areas shown on the portfolio: ${portfolioKnowledge.personal.areas.join(', ')}.`,
  });
  portfolioKnowledge.training.forEach((training) => {
    chunks.push({
      category: `training:${training.title}`,
      text: `Training: ${training.title} at ${training.organization}, ${training.location}, ${training.date}. Technologies covered: ${training.skills.join(', ')}.`,
    });
  });
  chunks.push({
    category: 'credentials',
    text: `Credentials: ${portfolioKnowledge.credentials.join(', ')}.`,
  });

  portfolioKnowledge.projects.forEach((project) => {
    chunks.push({
      category: `project:${project.name}`,
      text: `Project: ${project.name}. ${project.description} Technologies: ${project.technologies.join(', ')}. Features: ${project.features.join(', ')}.${project.architecture ? ` Architecture: ${project.architecture}.` : ''}`,
      metadata: project,
    });
  });
  chunks.push({
    category: 'projects-overview',
    text: `All portfolio projects: ${portfolioKnowledge.projects.map((project) => project.name).join(', ')}. There are ${portfolioKnowledge.projects.length} projects in the portfolio.`,
  });

  portfolioKnowledge.services.forEach((service) => {
    chunks.push({
      category: `service:${service.title}`,
      text: `Service: ${service.title}. ${service.description}`,
    });
  });

  portfolioKnowledge.experience.forEach((experience) => {
    chunks.push({
      category: `experience:${experience.title}`,
      text: `Project experience: ${experience.title}. Role: ${experience.role}. Duration: ${experience.duration}. Team size: ${experience.teamSize}. Technologies: ${experience.technologies.join(', ')}. Features: ${experience.features.join(', ')}.`,
    });
  });

  const contact = portfolioKnowledge.contact;
  chunks.push({
    category: 'contact',
    text: `Contact: portfolio email ${contact.email}; resume email ${contact.resumeEmail}; phone ${contact.phone}; WhatsApp ${contact.whatsapp}; LinkedIn ${contact.linkedIn}; LinkedIn profile alias ${contact.linkedInProfileAlias}; GitHub ${contact.github}; Instagram ${contact.instagram}; Twitter/X ${contact.twitter}; Resume ${contact.resume}.`,
  });
  chunks.push({
    category: 'navigation',
    text: `Navigation links: Home (${portfolioKnowledge.navigation[0].id}), About (${portfolioKnowledge.navigation[1].id}), Skills (${portfolioKnowledge.navigation[2].id}), Services (${portfolioKnowledge.navigation[3].id}), Projects (${portfolioKnowledge.navigation[4].id}), Resume (${portfolioKnowledge.navigation[5].id}), Contact (${portfolioKnowledge.navigation[6].id}).`,
  });
  chunks.push({
    category: 'public-profile',
    text: `Public GitHub profile: ${portfolioKnowledge.publicProfiles.githubBio}. Additional public-profile skills: ${portfolioKnowledge.publicProfiles.githubExtraSkills.join(', ')}. X/Twitter profile: ${portfolioKnowledge.publicProfiles.twitterBio}. Location: ${portfolioKnowledge.publicProfiles.twitterLocation}.`,
  });

  const approvedItems = Array.isArray(approvedKnowledgeExport.approvedKnowledge)
    ? approvedKnowledgeExport.approvedKnowledge
    : [];
  approvedItems.forEach((item) => {
    if (item.metadata?.approvalStatus !== 'approved') return;
    const sourceUrl = item.source?.url || item.content?.contentUrl || '';
    const title = item.content?.title || 'Approved public source';
    const body = item.content?.body || item.content?.description || '';
    if (!body) return;
    chunks.push({
      category: `approved:${item.source?.platform || 'website'}:${title}`,
      text: `Approved public source - ${title}. ${body}. Source: ${sourceUrl}.`,
      metadata: {
        sourceUrl,
        platform: item.source?.platform,
        extractedAt: item.source?.extractedAt,
      },
    });
  });

  return chunks;
}

const chunks = buildChunks();
const knowledgeIndex = new Index({
  tokenize: 'forward',
  resolution: 9,
});
chunks.forEach((chunk, index) => {
  knowledgeIndex.add(index, normalize(`${chunk.category} ${chunk.text}`));
});

export function retrievePortfolioKnowledge(question, limit = 5) {
  const tokens = normalize(question).split(' ').filter((word) => word.length > 1);
  const indexedIds = knowledgeIndex.search(normalize(question), limit * 2);
  const ranked = chunks.map((chunk, index) => {
    const haystack = normalize(`${chunk.category} ${chunk.text}`);
    let score = 0;
    tokens.forEach((token) => {
      if (haystack.includes(token)) score += token.length > 3 ? 3 : 1;
    });
    if (indexedIds.includes(index)) score += 4;
    if (/^(hi|hello|hey)\b/.test(normalize(question))) score = chunk.category === 'profile' ? 2 : 0;
    return { ...chunk, score };
  });

  return ranked
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ text, category, metadata }) => ({ text, category, metadata }));
}

export function buildPortfolioContext(question) {
  const retrieved = retrievePortfolioKnowledge(question);
  if (!retrieved.length) return 'No matching verified portfolio details were found.';
  return retrieved.map((item) => item.text).join('\n\n');
}
