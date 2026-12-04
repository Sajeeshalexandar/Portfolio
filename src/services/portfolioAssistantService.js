import { languages, portfolioKnowledge } from '../data/portfolioKnowledge';

const projectAliases = {
  'Hospital Management SaaS': ['hospital', 'hospital management', 'hospital saas'],
  'Scope India Clone': ['scope india', 'scope clone'],
  'Card Flip Memory Game': ['card flip', 'memory game'],
  'Interactive Quiz Application': ['quiz app', 'quiz application'],
  'Dynamic ID Card Generator': ['id card', 'dynamic id'],
  'Balloon Pop Arcade Game': ['balloon pop', 'balloon game'],
  'Todo List Manager': ['todo', 'to do list', 'task manager'],
  'PetHub – Pet Shop Website': ['pethub', 'pet hub', 'pet shop'],
};

const technologyExplanations = [
  { term: 'django rest framework', explanation: 'Django REST Framework is a toolkit for building web APIs with Django.' },
  { term: 'rest api', explanation: 'A REST API lets software exchange data through predictable web requests and responses.' },
  { term: 'react', explanation: 'React is a JavaScript library for building user interfaces from reusable components.' },
  { term: 'django', explanation: 'Django is a Python web framework that provides tools for building server-side web applications.' },
  { term: 'sqlite', explanation: 'SQLite is a lightweight relational database that stores data in a local file.' },
  { term: 'sql', explanation: 'SQL is a language used to query and manage data in relational databases.' },
  { term: 'javascript', explanation: 'JavaScript is a programming language commonly used to add behavior to websites and build web applications.' },
  { term: 'python', explanation: 'Python is a general-purpose programming language used for web development and many other kinds of software.' },
  { term: 'html', explanation: 'HTML defines the structure and content of web pages.' },
  { term: 'css', explanation: 'CSS controls the presentation and layout of web pages.' },
  { term: 'bootstrap', explanation: 'Bootstrap is a front-end toolkit with reusable styles and components for responsive interfaces.' },
  { term: 'jquery', explanation: 'jQuery is a JavaScript library that simplifies common DOM and browser interactions.' },
  { term: 'iot', explanation: 'IoT, or the Internet of Things, refers to physical devices that connect and exchange data.' },
  { term: 'saas', explanation: 'SaaS means software delivered as an online service rather than installed and managed entirely by each user.' },
  { term: 'frontend', explanation: 'Frontend development builds the parts of a website that visitors see and interact with.' },
  { term: 'backend', explanation: 'Backend development handles server-side logic, data, and APIs behind a website.' },
  { term: 'ui ux', explanation: 'UI is the interface people use, while UX is the overall experience of using a product.' },
];

function normalizeQuestion(question) {
  return question.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function findProject(question) {
  return portfolioKnowledge.projects.find((project) => (
    (projectAliases[project.name] || [project.name.toLowerCase()])
      .some((alias) => question.includes(normalizeQuestion(alias)))
  ));
}

function formatList(items) {
  if (items.length < 2) return items[0] || '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function describeProject(project, question) {
  const cleanDescription = project.description.trim().replace(/[.?!]+$/, '');
  const description = cleanDescription.charAt(0).toLowerCase() + cleanDescription.slice(1);
  const summary = `${project.name} is ${description}`;
  const asksAboutArchitecture = /architect|database|system design|code structure|how did .*build|how was .*built|implementation details/.test(question);
  const asksAboutTechnology = /technolog|tech stack|framework|programming language|built with|what .*use|which .*use/.test(question);
  const asksAboutProblem = /problem|challenge|issue did|why was it built/.test(question);
  const asksAboutFeatures = /feature|include|what does .* do|purpose/.test(question);

  if (asksAboutArchitecture) {
    return `${summary}. The portfolio does not document its internal architecture, so I can’t confirm those implementation details.`;
  }
  if (asksAboutProblem) return `The portfolio does not state a formal problem statement for this project. ${summary}.`;
  if (asksAboutFeatures && project.features.length) {
    return `${project.name} includes ${formatList(project.features)}.`;
  }
  if (asksAboutTechnology) return `${summary}. The listed technologies are ${formatList(project.technologies)}.`;

  return `${summary}. The listed technologies are ${formatList(project.technologies)}.`;
}

export function getLocalPortfolioAssistantReply(question, previousMessages = []) {
  const normalized = normalizeQuestion(question);

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(normalized)) {
    return 'Hi! What would you like to know about Sajeesh’s portfolio, projects, skills, or services?';
  }
  if (/^(thanks|thank you)\b/.test(normalized)) {
    return 'You’re welcome! Feel free to ask about any of Sajeesh’s projects, skills, or services.';
  }
  if (/who are you|your name|what are you/.test(normalized)) {
    return 'I’m Zee, the AI assistant for Sajeesh Alexandar’s portfolio. I can explain the information listed here and help you find ways to contact him.';
  }

  if (/who is|tell me about|introduce|what does .* do|role|location|where is|where does|based in|about sajeesh/.test(normalized)) {
    const { personal } = portfolioKnowledge;
    return `${personal.name} is a ${personal.role} and Computer Science and Engineering student based in ${personal.location}. He is passionate about full-stack web development and enjoys building modern web applications using Python, JavaScript, React, SQL, Git, and Django.`;
  }
  if (/available|availability/.test(normalized)) {
    return `${portfolioKnowledge.personal.name} is listed as ${portfolioKnowledge.personal.availability.toLowerCase()}. You can reach him through the contact options on this portfolio.`;
  }

  if (/contact|reach|hire|email|whatsapp|connect|message|phone/.test(normalized)) {
    return `You can contact Sajeesh at ${portfolioKnowledge.contact.email} or start a WhatsApp conversation. He also lists GitHub, LinkedIn, and Instagram on the portfolio.`;
  }

  const explicitProject = findProject(normalized);
  const refersToPreviousProject = /\b(it|that|this|the project|tell me more|explain more)\b/.test(normalized);
  const contextualProject = refersToPreviousProject
    ? [...previousMessages]
      .reverse()
      .filter((message) => message.role === 'user')
      .map((message) => findProject(normalizeQuestion(message.content)))
      .find(Boolean)
    : undefined;
  const project = explicitProject || contextualProject;

  if (project) return describeProject(project, normalized);

  if (/project|projects|portfolio work|what has .*built|what did .*build/.test(normalized)) {
    const technology = portfolioKnowledge.skills.frontend
      .concat(portfolioKnowledge.skills.backend, portfolioKnowledge.skills.databases, portfolioKnowledge.skills.tools)
      .find((skill) => normalized.includes(normalizeQuestion(skill)));
    if (technology) {
      const relatedProjects = portfolioKnowledge.projects.filter((item) => (
        item.technologies.some((itemTechnology) => normalizeQuestion(itemTechnology) === normalizeQuestion(technology))
      ));
      if (relatedProjects.length) {
        return `The portfolio lists ${technology} for ${formatList(relatedProjects.map((item) => item.name))}.`;
      }
    }

    if (/explain|describe|tell me about|choose|pick/.test(normalized)) {
      const featuredProject = portfolioKnowledge.projects[0];
      return `One example is ${describeProject(featuredProject, 'explain the project')} Which project would you like to hear about next?`;
    }

    return `Sajeesh’s projects include ${formatList(portfolioKnowledge.projects.map((item) => item.name))}. Ask me about a project by name and I can explain its listed features and technologies.`;
  }

  const explanation = technologyExplanations.find(({ term }) => normalized.includes(term));
  if (explanation && /what is|what does|explain|define|meaning of|how does/.test(normalized)) {
    const relatedProject = portfolioKnowledge.projects.find((item) => (
      item.technologies.some((technology) => normalizeQuestion(technology).includes(explanation.term))
    ));
    const portfolioContext = relatedProject
      ? ` The portfolio lists it among the technologies for ${relatedProject.name}.`
      : ' Sajeesh lists it among his portfolio skills or services.';
    return `${explanation.explanation}${portfolioContext}`;
  }

  if (/language|languages|speak/.test(normalized)) {
    return `The portfolio displays these languages and levels: ${formatList(languages.map(({ name, display }) => `${name} (${display})`))}.`;
  }

  if (/skill|skills|technology|technologies|tech stack|framework|programming|technical|know|expertise|good at/.test(normalized)) {
    const { skills } = portfolioKnowledge;
    return `Sajeesh’s frontend skills include ${formatList(skills.frontend)}. His backend toolkit includes ${formatList(skills.backend)}, and he also lists ${formatList(skills.databases)} for databases, ${formatList(skills.tools)} as tools, and ${formatList(skills.additional)} as an additional skill.`;
  }

  if (/service|services|offer|ui ux|design|frontend|backend|website|web app|business|build|create|develop|capabilit/.test(normalized)) {
    return `Sajeesh lists UI and UX design, frontend development, and backend development as services. The portfolio describes his work as creating user-centered interfaces, responsive web experiences, and server-side solutions with APIs and databases.`;
  }

  if (/social|github|linkedin|instagram|twitter|x profile|public profile/.test(normalized)) {
    const { contact, publicProfiles } = portfolioKnowledge;
    return `Sajeesh’s social and professional links are GitHub (${contact.github}), LinkedIn (${contact.linkedIn}), Instagram (${contact.instagram}), and X (${contact.twitter}). His public GitHub bio describes him as a Computer Science Engineer and Full-Stack Developer who uses Python, Django, React, and JavaScript. His X bio says “${publicProfiles.twitterBio}” and places him in ${publicProfiles.twitterLocation}.`;
  }

  if (/iot|lpg|gas leak|cylinder|real.?time monitoring/.test(normalized)) {
    const iotProject = portfolioKnowledge.experience[0];
    return `${iotProject.title} was a ${iotProject.duration} project with a team of ${iotProject.teamSize}, where Sajeesh worked as a ${iotProject.role}. It used ${formatList(iotProject.technologies)} and included ${formatList(iotProject.features)}.`;
  }

  if (/training|logiprompt|srishti|java development|python development|web development training/.test(normalized)) {
    return `Sajeesh lists these training experiences: Web Development Training at Srishti Innovative Technopark in July 2025 covering HTML5, CSS3, JavaScript, and Bootstrap; Python Development Training at Logiprompt in January 2025 covering Python, IDLE, and VS Code; and Java Development Training at Srishti Innovative in August 2024 covering Java, JDK, and Eclipse IDE.`;
  }

  if (/higher secondary|school|chemboor|85%/.test(normalized)) {
    const { higherSecondary } = portfolioKnowledge.education;
    return `Sajeesh completed Higher Secondary Education at ${higherSecondary.institution} in ${higherSecondary.period}. The listed State Board result is ${higherSecondary.percentage}.`;
  }

  if (/education|degree|college|cgpa|academic|study|studies|certification|certificate|recognition|award|resume|\bcv\b/.test(normalized)) {
    const { education, credentials, recognition } = portfolioKnowledge;
    const educationAnswer = `Sajeesh is pursuing a ${education.degree} at ${education.institution} (${education.period}) with a listed CGPA of ${education.cgpa}.`;
    if (/certification|certificate/.test(normalized)) {
      return `${educationAnswer} The portfolio also lists ${formatList(credentials)} as certifications.`;
    }
    if (/recognition|award/.test(normalized)) {
      return `${recognition} The portfolio lists this recognition for 2025.`;
    }
    return `${educationAnswer} The resume also lists ${recognition} You can open or download the resume from the Resume section.`;
  }

  if (/experience|employment|work history|job/.test(normalized)) {
    const technology = portfolioKnowledge.skills.frontend
      .concat(portfolioKnowledge.skills.backend, portfolioKnowledge.skills.databases, portfolioKnowledge.skills.tools)
      .find((skill) => normalized.includes(normalizeQuestion(skill)));
    if (technology) {
      const relatedProjects = portfolioKnowledge.projects.filter((item) => (
        item.technologies.some((itemTechnology) => normalizeQuestion(itemTechnology) === normalizeQuestion(technology))
      ));
      const projectAnswer = relatedProjects.length
        ? ` The portfolio showcases ${formatList(relatedProjects.map((item) => item.name))} using it.`
        : '';
      return `${technology} is listed among Sajeesh’s skills, but the portfolio does not list formal employment history.${projectAnswer}`;
    }
    return 'The portfolio does not list formal employment history. It does showcase practical work through projects such as the Hospital Management SaaS, Scope India Clone, and PetHub.';
  }

  if (/price|pricing|cost|quote|budget|charge/.test(normalized)) {
    return 'Pricing is not listed on the portfolio. You can contact Sajeesh to discuss the scope and requirements of a project.';
  }

  if (/sajeesh|his | he |him|portfolio|project|resume|skill|service/.test(`${normalized} `)) {
    return 'I don’t see that detail in the verified portfolio information. I can help with Sajeesh’s projects, skills, services, education, or contact options.';
  }

  return 'I’m Zee, Sajeesh’s portfolio assistant, so I can answer questions about his portfolio, projects, skills, services, education, and contact options. What would you like to explore?';
}

