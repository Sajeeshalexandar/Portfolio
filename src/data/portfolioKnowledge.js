export const projects = [
  {
    featured: true,
    img: '/hospitalManagement.png',
    imgAlt: 'Screenshot of Hospital Management SaaS',
    tags: ['Python', 'Django', 'SaaS', 'REST API'],
    title: 'Hospital Management SaaS',
    desc: 'A full-featured hospital management platform where doctors consult patients online and patients can find doctors and hospitals. Includes complete CRUD operations for Super Admin, Hospital Admin, Doctor, Patient, and Receptionist roles.',
    features: [
      'Online doctor consultations',
      'Finding doctors and hospitals',
      'CRUD operations for Super Admin, Hospital Admin, Doctor, Patient, and Receptionist roles',
    ],
    links: [
      { href: 'https://hospital-management-saas-disk.onrender.com/', icon: 'fa-solid fa-arrow-up-right-from-square', label: 'Live Demo' },
      { href: 'https://github.com/Sajeeshalexandar/Hospital', icon: 'fa-brands fa-github', label: 'GitHub' },
    ],
  },
  {
    img: '/scopeIndiaClone.png',
    imgAlt: 'Screenshot of Scope India Website Clone',
    tags: ['HTML', 'CSS', 'JavaScript', 'Student Portal'],
    title: 'Scope India Clone',
    desc: 'A faithful clone of the Scope India institutional website, complete with a student portal for course discovery, admissions information, and academic resources.',
    features: ['Student portal', 'Course discovery', 'Admissions information', 'Academic resources'],
    links: [
      { href: 'https://scopeindia-website.onrender.com/', icon: 'fa-solid fa-arrow-up-right-from-square', label: 'Live Demo' },
      { href: 'https://github.com/Sajeeshalexandar/ScopeIndia_Website', icon: 'fa-brands fa-github', label: 'GitHub' },
    ],
  },
  {
    img: '/cardflipGame.png',
    imgAlt: 'Screenshot of the Card Flip Memory Game',
    tags: ['HTML', 'CSS', 'JavaScript'],
    title: 'Card Flip Memory Game',
    desc: 'A fun and interactive memory card game built using HTML, CSS, and JavaScript. Players flip cards to find matching pairs while improving memory and concentration. Features smooth animations, responsive design, and engaging gameplay.',
    features: ['Flip cards to find matching pairs', 'Smooth animations', 'Responsive design'],
    links: [
      { href: 'https://github.com/Sajeeshalexandar/myProjects/blob/SajeeshAlexandar/CardFlipGame.html', icon: 'fa-brands fa-github', label: 'GitHub' },
    ],
  },
  {
    img: '/QuizzApp.png',
    imgAlt: 'Screenshot of the Interactive Quiz Application',
    tags: ['HTML', 'CSS', 'JavaScript'],
    title: 'Interactive Quiz Application',
    desc: 'A responsive quiz application developed with HTML, CSS, and JavaScript. It presents multiple-choice questions, tracks scores in real time, provides instant feedback, and delivers the final result after completion.',
    features: ['Multiple-choice questions', 'Real-time scores', 'Instant feedback', 'Final results'],
    links: [
      { href: 'https://github.com/Sajeeshalexandar/myProjects/blob/SajeeshAlexandar/QuizApp.html', icon: 'fa-brands fa-github', label: 'GitHub' },
    ],
  },
  {
    img: '/dynamicIdCard.png',
    imgAlt: 'Screenshot of the Dynamic ID Card Generator',
    tags: ['HTML', 'CSS', 'jQuery'],
    title: 'Dynamic ID Card Generator',
    desc: 'A web application that generates professional-looking ID cards using user input. Built with HTML, CSS, JavaScript, and jQuery, it allows users to enter personal details and instantly preview a customized ID card.',
    features: ['Enter personal details', 'Instantly preview a customized ID card'],
    links: [
      { href: 'https://github.com/Sajeeshalexandar/myProjects/blob/SajeeshAlexandar/jQueryIDcard.html', icon: 'fa-brands fa-github', label: 'GitHub' },
    ],
  },
  {
    img: '/BaloonPop.png',
    imgAlt: 'Screenshot of the Balloon Pop Arcade Game',
    tags: ['HTML', 'CSS', 'JavaScript'],
    title: 'Balloon Pop Arcade Game',
    desc: 'A simple and entertaining browser game where players pop balloons to earn points before time runs out. Developed using HTML, CSS, and JavaScript with smooth animations and score tracking.',
    features: ['Pop balloons to earn points', 'Timed play', 'Score tracking'],
    links: [
      { href: 'https://github.com/Sajeeshalexandar/myProjects/blob/SajeeshAlexandar/popBaloonGame.html', icon: 'fa-brands fa-github', label: 'GitHub' },
    ],
  },
  {
    img: '/TodoApp.png',
    imgAlt: 'Screenshot of the Todo List Manager',
    tags: ['HTML', 'CSS', 'JavaScript'],
    title: 'Todo List Manager',
    desc: 'A clean and user-friendly task management application built with HTML, CSS, and JavaScript. Users can add, edit, delete, and organize daily tasks, making productivity simple and efficient.',
    features: ['Add, edit, and delete tasks', 'Organize daily tasks'],
    links: [
      { href: 'https://github.com/Sajeeshalexandar/myProjects/blob/SajeeshAlexandar/todoList.html', icon: 'fa-brands fa-github', label: 'GitHub' },
    ],
  },
  {
    img: '/petApp.png',
    imgAlt: 'Screenshot of the PetHub pet shop website',
    tags: ['React', 'CSS', 'JavaScript'],
    title: 'PetHub – Pet Shop Website',
    desc: 'A modern React-based pet shop website featuring an attractive user interface for browsing pets and pet products. Designed with reusable React components, responsive layouts, and a clean shopping experience.',
    features: ['Browse pets and pet products', 'Reusable React components', 'Responsive layout'],
    links: [
      { href: 'https://github.com/Sajeeshalexandar/ReactProjects/tree/master/src/PetHub', icon: 'fa-brands fa-github', label: 'GitHub' },
    ],
  },
].map((project) => ({ ...project, problemSolved: null, architecture: null }));

export const services = [
  {
    icon: 'fa-brands fa-figma',
    title: 'UI & UX',
    desc: 'I design clean, intuitive, and user-centered interfaces that enhance usability and deliver engaging digital experiences. Every design is crafted to balance aesthetics with functionality.',
  },
  {
    icon: 'fa-solid fa-code',
    title: 'Frontend',
    desc: 'I build modern, responsive, and user-friendly web interfaces using the latest technologies. My focus is on creating fast, accessible, and visually engaging experiences that work seamlessly across all devices.',
  },
  {
    icon: 'fa-solid fa-database',
    title: 'Backend',
    desc: 'I develop secure, scalable, and high-performance backend solutions with robust APIs, efficient databases, and reliable server-side architecture to power modern web applications.',
  },
];

export const technicalSkills = [
  { icon: 'fa-brands fa-html5', label: 'HTML5' },
  { icon: 'fa-brands fa-css3-alt', label: 'CSS3' },
  { icon: 'fa-brands fa-js', label: 'JavaScript' },
  { icon: 'fa-brands fa-react', label: 'React' },
  { icon: 'fa-brands fa-bootstrap', label: 'Bootstrap' },
  { icon: 'fa-solid fa-code', label: 'jQuery' },
  { icon: 'fa-brands fa-python', label: 'Python' },
  { icon: 'fa-solid fa-database', label: 'SQL' },
  { icon: 'fa-brands fa-git-alt', label: 'Git' },
  { icon: 'fa-brands fa-github', label: 'GitHub' },
  { icon: 'fa-solid fa-server', label: 'Django' },
];

export const languages = [
  { name: 'English', display: '90%', width: '90%' },
  { name: 'Malayalam', display: '100%', width: '100%' },
  { name: 'Tamil', display: '78%', width: '75%' },
  { name: 'Hindi', display: '70%', width: '60%' },
];

export const resumeFacts = {
  degree: 'B.E. CSE',
  period: '2022–2026',
  cgpa: '8.55',
  institution: 'Narayanaguru College of Engineering',
  recognition: 'First place in national-level coding and debugging competitions, 2025.',
  skills: ['Python', 'Django REST Framework', 'React', 'JavaScript', 'SQLite', 'REST APIs', 'IoT'],
  credentials: ['IBM SkillsBuild certification', 'UiPath Academy certification'],
};

export const portfolioKnowledge = {
  personal: {
    name: 'Sajeesh Alexandar',
    role: 'Web Developer',
    location: 'Kerala, India',
    availability: 'Available for Full-Stack Projects',
    introduction: 'A Computer Science and Engineering student passionate about full-stack web development who enjoys building modern web applications using Python, JavaScript, React, SQL, Git, and Django.',
    interests: ['Full-stack web development', 'Responsive websites', 'IoT-integrated systems'],
  },
  skills: {
    frontend: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Bootstrap', 'jQuery'],
    backend: ['Python', 'Django', 'Django REST Framework', 'REST APIs'],
    databases: ['SQL', 'SQLite'],
    tools: ['Git', 'GitHub'],
    additional: ['IoT'],
  },
  education: {
    degree: resumeFacts.degree,
    period: resumeFacts.period,
    cgpa: resumeFacts.cgpa,
    institution: resumeFacts.institution,
  },
  recognition: resumeFacts.recognition,
  credentials: resumeFacts.credentials,
  experience: [],
  services: services.map(({ title, desc }) => ({ title, description: desc })),
  projects: projects.map(({ title, desc, features, tags, links, problemSolved, architecture }) => ({
    name: title,
    description: desc,
    features,
    technologies: tags,
    problemSolved,
    architecture,
    links: links.map(({ label, href }) => ({ label, href })),
  })),
  contact: {
    email: 'sajeeshalexander@gmail.com',
    whatsapp: 'https://wa.me/918921685844',
    instagram: 'https://www.instagram.com/_zatrix_/',
    linkedIn: 'https://www.linkedin.com/in/sajeeshalexandar/',
    github: 'https://github.com/Sajeeshalexandar',
    resume: '/Sajeesh_Alexandar_Resume.pdf',
  },
  navigation: [
    { label: 'Home', id: 'home' },
    { label: 'About', id: 'about1' },
    { label: 'Skills', id: 'skills' },
    { label: 'Services', id: 'services1' },
    { label: 'Projects', id: 'projects1' },
    { label: 'Resume', id: 'resume1' },
    { label: 'Contact', id: 'contact1' },
  ],
};
