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
  { label: 'About', href: '#about', id: 'about' },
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
    'Computer Science undergraduate passionate about technology, building practical solutions, and exploring modern IT fields.',
  tags: ['#ComputerScience', '#NSBM', '#ITExplorer'],
  primaryCta: { label: 'Explore Projects', href: '#projects' },
  secondaryCta: { label: "Let's Connect", href: '#contact' },
}

export const ABOUT_ME = {
  eyebrow: 'ABOUT ME',
  title: 'Curious mind,',
  highlight: 'practical builder.',
  summary:
    'I am Savishka Ashinshana — a Computer Science undergraduate at NSBM Green University who enjoys learning new technologies, crafting approachable interfaces, and collaborating on real-world individual and team projects.',
  traits: [
    { label: 'Fast Learner', tone: 'lavender' },
    { label: 'Team Collaborator', tone: 'sky' },
    { label: 'Detail Oriented', tone: 'pink' },
  ],
}

export const CAREER_INTERESTS = [
  {
    id: 'cybersecurity-engineer',
    title: 'Cybersecurity Engineer',
    icon: 'ShieldCheck',
    tone: 'pink',
    cardClass:
      'bg-gradient-to-br from-soft-pink-soft via-cream/95 to-lavender-soft/35 border-soft-pink/65',
    note: 'Security-by-design, risk awareness & zero-trust systems.',
  },
  {
    id: 'full-stack-developer',
    title: 'Full Stack Developer',
    icon: 'Code2',
    tone: 'lavender',
    cardClass:
      'bg-gradient-to-br from-lavender-soft via-cream/95 to-sky-blue-soft/35 border-lavender/65',
    note: 'End-to-end web & mobile applications from UI to API.',
  },
  {
    id: 'devops-engineer',
    title: 'DevOps Engineer',
    icon: 'Workflow',
    tone: 'sky',
    cardClass:
      'bg-gradient-to-br from-sky-blue-soft via-cream/95 to-lavender-soft/35 border-sky-blue/70',
    note: 'CI/CD automation, containers & streamlined delivery.',
  },
  {
    id: 'qa-engineer',
    title: 'QA Engineer',
    icon: 'FlaskConical',
    tone: 'butter',
    cardClass:
      'bg-gradient-to-br from-butter-soft via-cream/95 to-soft-pink-soft/35 border-butter/85',
    note: 'Structured testing, API checks & dependable quality.',
  },
  {
    id: 'uiux-designer',
    title: 'UI/UX Designer',
    icon: 'Palette',
    tone: 'pink',
    cardClass:
      'bg-gradient-to-br from-soft-pink-soft via-cream/95 to-butter-soft/40 border-soft-pink/70',
    note: 'Wireframing, responsive layouts & accessible design.',
  },
  {
    id: 'ai-ml-engineer',
    title: 'AI / Machine Learning Engineer',
    icon: 'BrainCircuit',
    tone: 'lavender',
    cardClass:
      'bg-gradient-to-br from-lavender-soft via-cream/95 to-soft-pink-soft/35 border-lavender/65',
    note: 'Machine learning foundations & practical AI tools.',
  },
  {
    id: 'cloud-infra-engineer',
    title: 'Cloud & IT Infrastructure Engineer',
    icon: 'Server',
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
    ownershipLabel: 'Personal Project | Collaborative Contributions',
    title: 'ZeroTrust Security Platform',
    category: 'Cybersecurity',
    tone: 'lavender',
    previewType: 'zerotrust',
    image: '',
    bannerClass:
      'bg-gradient-to-br from-lavender/50 via-lavender-soft to-sky-blue-soft/85',
    description:
      'Enterprise Zero Trust security platform with collaborative feature branch development.',
    role: 'Repository Creator & Architecture Documentation',
    techTags: ['Zero Trust', 'Security Design', 'Git'],
    githubUrl: 'https://github.com/Ashi0411/ZeroTrust',
    secondaryGithubUrl: '',
    liveUrl: '',
  },
  {
    id: 'personal-finance-tracker',
    type: 'individual',
    ownershipLabel: 'Personal Project',
    title: 'Personal Finance Tracker',
    category: 'Mobile & Web',
    tone: 'pink',
    previewType: 'finance',
    image: '',
    bannerClass:
      'bg-gradient-to-br from-soft-pink/50 via-soft-pink-soft to-butter-soft/80',
    description:
      'Budgeting, savings goals, bilingual UI, and PDF/CSV statement exports across Flutter & web.',
    role: 'Solo Developer',
    techTags: ['Flutter', 'Dart', 'PHP', 'MySQL'],
    githubUrl: 'https://github.com/Ashi0411/personal-finance-tracker_mobile',
    secondaryGithubUrl: 'https://github.com/Ashi0411/personal-finance-tracker',
    secondaryGithubLabel: 'Web Repo',
    liveUrl: '',
  },
  {
    id: 'personal-portfolio-website',
    type: 'individual',
    ownershipLabel: 'Personal Project',
    title: 'Personal Portfolio Website',
    category: 'Frontend & UI/UX',
    tone: 'sky',
    previewType: 'portfolio',
    image: '',
    bannerClass:
      'bg-gradient-to-br from-sky-blue/50 via-sky-blue-soft to-lavender-soft/80',
    description:
      'Responsive Bento & pastel digital identity with light/dark themes and accessible UI tokens.',
    role: 'Solo Designer & Developer',
    techTags: ['React', 'Vite', 'Tailwind CSS', 'Motion'],
    githubUrl: 'https://github.com/Ashi0411',
    secondaryGithubUrl: '',
    liveUrl: '',
  },

  // ===================== GROUP PROJECTS =====================
  {
    id: 'ai-recruitment-platform',
    type: 'group',
    ownershipLabel: 'Group Project',
    title: 'AI Recruitment Platform (TalentAI)',
    category: 'Full-Stack & AI',
    tone: 'lavender',
    previewType: 'recruitment',
    image: '',
    bannerClass:
      'bg-gradient-to-br from-lavender/45 via-sky-blue-soft to-cream',
    description:
      'Full-stack recruitment platform with AI-assisted screening and role-based portals.',
    role: 'Recruiter Portal, API Service & Backend Setup',
    techTags: ['ASP.NET Core', 'Angular', 'TypeScript', 'MySQL'],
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
    image: '',
    bannerClass:
      'bg-gradient-to-br from-sky-blue/50 via-butter-soft/75 to-lavender-soft/75',
    description:
      'Trilingual preschool management and AI growth companion connecting educators and parents.',
    role: 'Parent Module Firebase & Firestore Integration',
    techTags: ['Flutter', 'Dart', 'Firebase', 'Gemini AI'],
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
    image: '',
    bannerClass:
      'bg-gradient-to-br from-butter/55 via-soft-pink-soft/75 to-lavender-soft/70',
    description:
      'Home service marketplace connecting customers, verified providers, and admins.',
    role: 'Backend Services, DTOs, Exception Handling & Home Page',
    techTags: ['Java', 'Spring Boot', 'JavaScript', 'HTML/CSS'],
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
    image: '',
    bannerClass:
      'bg-gradient-to-br from-soft-pink/45 via-lavender-soft/75 to-cream',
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
    tone: 'lavender',
  },
  {
    id: 'artificial-intelligence',
    title: 'Artificial Intelligence',
    issuer: 'UniAthena',
    tone: 'sky',
  },
  {
    id: 'python-uom',
    title: 'Python',
    issuer: 'University of Moratuwa CODL',
    tone: 'butter',
  },
  {
    id: 'data-viz-python',
    title: 'Data Visualization with Python',
    issuer: 'Certified Course',
    tone: 'pink',
  },
  {
    id: 'web-design',
    title: 'Web Design',
    issuer: 'Certified Course',
    tone: 'lavender',
  },
  {
    id: 'project-management',
    title: 'Project Management',
    issuer: 'Certified Course',
    tone: 'sky',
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
