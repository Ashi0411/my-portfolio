/**
 * Concise, non-repetitive portfolio data for Ashi (Savishka Ashinshana).
 * All project links, tech tags, and qualifications are verified from real sources.
 */

export const SITE_META = {
  logo: 'ashi.dev',
  displayName: 'Savishka Ashinshana',
  shortName: 'Ashi',
  role: 'Aspiring IT Professional',
  degree: 'BSc (Hons) in Computer Science',
  university: 'NSBM Green University',
  batch: '24.2',
  closingMessage: 'Designed & built with curiosity.',
}

export const NAV_LINKS = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'Interests', href: '#interests', id: 'interests' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Education', href: '#education', id: 'education' },
  { label: 'Contact', href: '#contact', id: 'contact' },
]

export const CONTACT_INFO = {
  email: 'savishkaashinshana@gmail.com',
  githubUrl: 'https://github.com/Ashi0411',
  githubHandle: '@Ashi0411',
  linkedinUrl: 'https://www.linkedin.com/in/savishka-ashinshana',
}

export const HERO_CONTENT = {
  greeting: 'WELCOME TO MY DIGITAL WORLD',
  headingPrefix: "Hello, I'm",
  headingName: 'Ashinshana!',
  subheading: 'Aspiring IT Professional',
  degree: 'BSc (Hons) in Computer Science',
  intro:
    'A curious, practical builder pursuing a BSc (Hons) in Computer Science — passionate about learning new technologies, designing approachable interfaces, and collaborating on real-world projects.',
  traits: [
    { label: 'Fast Learner', tone: 'lavender' },
    { label: 'Team Collaborator', tone: 'sky' },
    { label: 'Detail Oriented', tone: 'pink' },
  ],
  primaryCta: { label: 'Explore Projects', href: '#projects' },
  secondaryCta: { label: "Let's Connect", href: '#contact' },
}

export const CAREER_INTERESTS = [
  {
    id: 'devops-engineer',
    title: 'DevOps Engineer',
    icon: 'devops',
    tone: 'sky',
    cardClass:
      'bg-gradient-to-br from-sky-blue-soft via-cream/95 to-lavender-soft/35 border-sky-blue/70',
    note: 'CI/CD automation, containers & streamlined delivery.',
  },
  {
    id: 'full-stack-developer',
    title: 'Full Stack Developer',
    icon: 'fullstack',
    tone: 'lavender',
    cardClass:
      'bg-gradient-to-br from-lavender-soft via-cream/95 to-sky-blue-soft/35 border-lavender/65',
    note: 'End-to-end web & mobile applications from UI to API.',
  },
  {
    id: 'qa-engineer',
    title: 'QA Engineer',
    icon: 'qa',
    tone: 'butter',
    cardClass:
      'bg-gradient-to-br from-butter-soft via-cream/95 to-soft-pink-soft/35 border-butter/85',
    note: 'Structured testing, API checks & dependable quality.',
  },
  {
    id: 'cybersecurity-engineer',
    title: 'Cybersecurity Engineer',
    icon: 'cybersecurity',
    tone: 'pink',
    cardClass:
      'bg-gradient-to-br from-soft-pink-soft via-cream/95 to-lavender-soft/35 border-soft-pink/65',
    note: 'Security-by-design, risk awareness & zero-trust systems.',
  },
  {
    id: 'uiux-designer',
    title: 'UI/UX Designer',
    icon: 'uiux',
    tone: 'pink',
    cardClass:
      'bg-gradient-to-br from-soft-pink-soft via-cream/95 to-butter-soft/40 border-soft-pink/70',
    note: 'Wireframing, responsive layouts & accessible design.',
  },
  {
    id: 'ai-ml-engineer',
    title: 'AI / Machine Learning Engineer',
    icon: 'aiml',
    tone: 'lavender',
    cardClass:
      'bg-gradient-to-br from-lavender-soft via-cream/95 to-soft-pink-soft/35 border-lavender/65',
    note: 'Machine learning foundations & practical AI tools.',
  },
  {
    id: 'cloud-infra-engineer',
    title: 'Cloud & IT Infrastructure Engineer',
    icon: 'cloud',
    tone: 'sky',
    cardClass:
      'bg-gradient-to-br from-sky-blue-soft via-cream/95 to-butter-soft/35 border-sky-blue/70',
    note: 'Cloud hosting, resilient services & core infrastructure.',
  },
]

export const PROJECTS = [
  // ===================== INDIVIDUAL PROJECTS =====================
  {
    id: 'zerotrust-platform',
    type: 'individual',
    ownershipLabel: 'Personal | Collaborative',
    title: 'ZeroTrust Security Platform',
    category: 'Cybersecurity',
    tone: 'lavender',
    previewType: 'zerotrust',
    imageKey: 'zerotrust',
    description:
      'Enterprise Zero Trust security platform with collaborative feature branches.',
    role: 'Repository Creator & Architecture Documentation',
    techTags: ['Zero Trust', 'Security', 'Git'],
    githubUrl: 'https://github.com/Ashi0411/ZeroTrust',
    secondaryGithubUrl: '',
    liveUrl: '',
  },
  {
    id: 'personal-finance-tracker',
    type: 'individual',
    ownershipLabel: 'Personal Project',
    platformBadge: 'Mobile App',
    title: 'Personal Finance Tracker',
    category: 'Mobile App',
    tone: 'pink',
    previewType: 'finance',
    imageKey: 'finance',
    description:
      'Mobile app for budgeting, savings goals, bilingual UI, and PDF/CSV exports.',
    role: 'Solo Developer',
    techTags: ['Flutter', 'Dart', 'Provider'],
    githubUrl: 'https://github.com/Ashi0411/personal-finance-tracker_mobile',
    secondaryGithubUrl: '',
    liveUrl: '',
  },
  {
    id: 'studymate',
    type: 'individual',
    ownershipLabel: 'Personal Project',
    platformBadge: 'Mobile App',
    title: 'StudyMate',
    category: 'Mobile App',
    tone: 'sky',
    previewType: 'studymate',
    imageKey: 'studymate',
    description:
      'Mobile app for university study planning, lecture tracking, and GPA management.',
    role: 'Solo Developer',
    techTags: ['TypeScript', 'React Native', 'Supabase'],
    githubUrl: 'https://github.com/Ashi0411/StudyMate-University-Learning-Companion',
    secondaryGithubUrl: '',
    liveUrl: '',
  },

  // ===================== GROUP PROJECTS =====================
  {
    id: 'ai-recruitment-platform',
    type: 'group',
    ownershipLabel: 'Group Project',
    title: 'AI Recruitment Platform',
    category: 'Full-Stack & AI',
    tone: 'lavender',
    previewType: 'recruitment',
    imageKey: null,
    description:
      'Recruitment platform with AI-assisted screening and role portals.',
    role: 'Recruiter Portal, API Service & Backend Setup',
    techTags: ['ASP.NET Core', 'Angular', 'MySQL'],
    githubUrl: 'https://github.com/Lakshan994/AI-Recruitment-Platform',
    secondaryGithubUrl: '',
    liveUrl: '',
  },
  {
    id: 'smartnest',
    type: 'group',
    ownershipLabel: 'Group Project',
    title: 'SmartNest',
    category: 'Mobile & AI',
    tone: 'sky',
    previewType: 'smartnest',
    imageKey: null,
    description:
      'Trilingual preschool management and AI growth companion app.',
    role: 'Parent Module Firebase & Firestore Integration',
    techTags: ['Flutter', 'Firebase', 'Gemini AI'],
    githubUrl: 'https://github.com/Y-Udayanga/SmartNest',
    secondaryGithubUrl: '',
    liveUrl: '',
  },
  {
    id: 'fixit-springboot',
    type: 'group',
    ownershipLabel: 'Group Project',
    title: 'SpringBoot WebApp / FixIt',
    category: 'Web Marketplace',
    tone: 'butter',
    previewType: 'fixit',
    imageKey: null,
    description:
      'Home service marketplace connecting customers and providers.',
    role: 'Backend Services, DTOs, Exception Handling & Home Page',
    techTags: ['Java', 'Spring Boot', 'JavaScript'],
    githubUrl: 'https://github.com/mchithna/SpringBoot_WebApp',
    secondaryGithubUrl: '',
    liveUrl: '',
  },
  {
    id: 'shakya-platform',
    type: 'group',
    ownershipLabel: 'Group Project',
    title: 'Shakya Platform',
    category: 'Collaborative Web',
    tone: 'pink',
    previewType: 'shakya',
    imageKey: null,
    description: 'Collaborative group platform repository.',
    role: 'Contribution details to be confirmed',
    techTags: [],
    githubUrl: 'https://github.com/mchithna/shakya-platform',
    secondaryGithubUrl: '',
    liveUrl: '',
    repoPrivateNote: true,
  },
]

export const TECHNICAL_SKILL_CATEGORIES = [
  {
    id: 'languages',
    title: 'Languages',
    icon: 'Code2',
    tone: 'lavender',
    items: ['JavaScript', 'TypeScript', 'Dart', 'Java', 'Python', 'C#', 'C++', 'PHP'],
  },
  {
    id: 'frontend',
    title: 'Frontend & Mobile',
    icon: 'Layout',
    tone: 'sky',
    items: ['React', 'Angular', 'Flutter', 'React Native', 'Tailwind CSS', 'Vite', 'HTML & CSS'],
  },
  {
    id: 'backend-db',
    title: 'Backend & Databases',
    icon: 'Database',
    tone: 'pink',
    items: ['Spring Boot', 'ASP.NET Core', 'Flask', 'REST APIs', 'MySQL', 'Firestore', 'Firebase', 'Supabase'],
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity',
    icon: 'ShieldCheck',
    tone: 'pink',
    items: ['Zero Trust Concepts', 'Auth & RBAC', 'JWT Security', 'Data Isolation'],
  },
  {
    id: 'devops-cloud',
    title: 'DevOps & Cloud',
    icon: 'Cloud',
    tone: 'sky',
    items: ['Docker', 'Kubernetes', 'GitHub Actions', 'CI/CD', 'Render'],
  },
  {
    id: 'ai-ui-tools',
    title: 'AI, UI/UX & Tools',
    icon: 'Wrench',
    tone: 'butter',
    items: ['Gemini API', 'Wireframing', 'Responsive UI', 'Accessibility', 'Git & GitHub', 'Postman'],
  },
]

export const EDUCATION_ITEMS = [
  {
    id: 'nsbm',
    monogram: 'NSBM',
    degree: 'BSc (Hons) in Computer Science',
    institution: 'NSBM Green University',
    status: 'Undergraduate',
    tone: 'lavender',
  },
  {
    id: 'ims',
    monogram: 'IMS',
    degree: 'Diploma in English',
    institution: 'IMS Campus',
    status: 'Completed',
    tone: 'sky',
  },
]

export const CERTIFICATIONS = [
  {
    id: 'ml-algorithms',
    title: 'Machine Learning Algorithms',
    issuer: 'UniAthena / Cambridge',
    iconType: 'ml',
    tone: 'lavender',
  },
  {
    id: 'artificial-intelligence',
    title: 'Artificial Intelligence',
    issuer: 'UniAthena',
    iconType: 'ai',
    tone: 'sky',
  },
  {
    id: 'python-uom',
    title: 'Python',
    issuer: 'University of Moratuwa Open Learning',
    iconType: 'python',
    tone: 'butter',
  },
  {
    id: 'data-viz-python',
    title: 'Data Visualization with Python',
    issuer: 'Certified Course',
    iconType: 'dataviz',
    tone: 'pink',
  },
  {
    id: 'web-design',
    title: 'Web Design',
    issuer: 'Certified Course',
    iconType: 'webdesign',
    tone: 'sky',
  },
  {
    id: 'project-management',
    title: 'Project Management',
    issuer: 'Certified Course',
    iconType: 'pm',
    tone: 'butter',
  },
]

export const BEYOND_THE_CLASSROOM = [
  {
    id: 'naia-nsbm',
    title: 'NAIA – NSBM AI Association',
    role: 'Member',
    note: 'Active member collaborating with peers in AI community initiatives and team events.',
    logoKey: 'naia',
    logoAlt: 'NAIA — NSBM Artificial Intelligence Association logo',
    tone: 'lavender',
    cardClass:
      'bg-gradient-to-br from-lavender-soft/90 via-cream/95 to-soft-pink-soft/45 border-lavender/65',
    tags: ['AI Community', 'Teamwork'],
  },
  {
    id: 'nsbm-ieee',
    title: 'NSBM IEEE Student Branch',
    role: 'Volunteer',
    note: 'Volunteering in university IEEE activities with teamwork and community collaboration.',
    logoKey: 'ieee',
    logoAlt: 'NSBM IEEE Student Branch logo',
    tone: 'sky',
    cardClass:
      'bg-gradient-to-br from-sky-blue-soft/90 via-cream/95 to-lavender-soft/45 border-sky-blue/70',
    tags: ['Volunteering', 'Collaboration'],
  },
]
