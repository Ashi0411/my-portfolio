-- =============================================================================
-- Idempotent Seed Script: Actual Portfolio Data from src/data/portfolio.js
-- Safety:
--   - Uses ON CONFLICT (...) DO NOTHING so re-running never creates duplicates
--     and NEVER overwrites edits made later through the Admin Dashboard.
--   - Preserves every existing record, local asset key, icon key, and link 1:1.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Profile (1 record)
-- -----------------------------------------------------------------------------
INSERT INTO public.profiles (
  slug,
  brand_logo,
  display_name,
  short_name,
  hero_greeting,
  hero_heading_prefix,
  hero_heading_name,
  professional_title,
  degree,
  university,
  batch,
  intro,
  traits,
  email,
  hero_image_key,
  hero_image_url,
  cv_url,
  closing_message,
  is_published
)
VALUES (
  'primary',
  'ashi.dev',
  'Savishka Ashinshana',
  'Ashi',
  'WELCOME TO MY DIGITAL WORLD',
  'Hello, I''m',
  'Ashinshana!',
  'Aspiring IT Professional',
  'BSc (Hons) in Computer Science',
  'NSBM Green University',
  '24.2',
  'A curious, practical builder pursuing a BSc (Hons) in Computer Science — passionate about learning new technologies, designing approachable interfaces, and collaborating on real-world projects.',
  '[
    {"label": "Fast Learner", "tone": "lavender"},
    {"label": "Team Collaborator", "tone": "sky"},
    {"label": "Detail Oriented", "tone": "pink"}
  ]'::jsonb,
  'savishkaashinshana@gmail.com',
  'hero-developer',
  NULL,
  NULL,
  'Designed & built with curiosity.',
  true
)
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. Portfolio Settings (2 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.portfolio_settings (setting_key, setting_value, is_public)
VALUES
  (
    'hero_ctas',
    '{
      "primary": {"label": "Explore Projects", "href": "#projects"},
      "secondary": {"label": "Let''s Connect", "href": "#contact"}
    }'::jsonb,
    true
  ),
  (
    'cert_platforms',
    '[
      {"key": "uom", "label": "UoM", "title": "University of Moratuwa Open Learning"},
      {"key": "uniathena", "label": "UniAthena", "title": "UniAthena"},
      {"key": "oracle", "label": "Oracle", "title": "Oracle"}
    ]'::jsonb,
    true
  )
ON CONFLICT (setting_key) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 3. Social Links (3 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.social_links (
  profile_id, slug, platform, label, handle, url, icon_key, tone, display_order, is_published
)
SELECT
  p.id,
  v.slug,
  v.platform,
  v.label,
  v.handle,
  v.url,
  v.icon_key,
  v.tone,
  v.display_order,
  true
FROM public.profiles AS p
CROSS JOIN (
  VALUES
    ('github',   'GitHub',   'GitHub',   '@Ashi0411',            'https://github.com/Ashi0411',                     'github',   'lavender', 1),
    ('linkedin', 'LinkedIn', 'LinkedIn', 'Savishka Ashinshana',  'https://www.linkedin.com/in/savishka-ashinshana', 'linkedin', 'sky',      2),
    ('email',    'Email',    'Email',    'savishkaashinshana@gmail.com', 'mailto:savishkaashinshana@gmail.com',    'mail',     'pink',     3)
) AS v(slug, platform, label, handle, url, icon_key, tone, display_order)
WHERE p.slug = 'primary'
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 4. Career Interests — "What I'm Exploring" (7 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.career_interests (
  slug, title, note, icon_key, tone, display_order, is_published
)
VALUES
  ('devops-engineer',         'DevOps Engineer',                    'CI/CD automation, containers & streamlined delivery.',      'devops',        'sky',      1, true),
  ('full-stack-developer',    'Full Stack Developer',               'End-to-end web & mobile applications from UI to API.',      'fullstack',     'lavender', 2, true),
  ('qa-engineer',             'QA Engineer',                        'Structured testing, API checks & dependable quality.',      'qa',            'butter',   3, true),
  ('cybersecurity-engineer',  'Cybersecurity Engineer',             'Security-by-design, risk awareness & zero-trust systems.',  'cybersecurity', 'pink',     4, true),
  ('uiux-designer',           'UI/UX Designer',                     'Wireframing, responsive layouts & accessible design.',      'uiux',          'pink',     5, true),
  ('ai-ml-engineer',          'AI / Machine Learning Engineer',     'Machine learning foundations & practical AI tools.',        'aiml',          'lavender', 6, true),
  ('cloud-infra-engineer',    'Cloud & IT Infrastructure Engineer', 'Cloud hosting, resilient services & core infrastructure.',  'cloud',         'sky',      7, true)
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 5. Projects (7 records: 3 Individual + 4 Group)
-- -----------------------------------------------------------------------------
INSERT INTO public.projects (
  slug,
  project_type,
  ownership_label,
  platform_badge,
  title,
  category,
  description,
  role,
  tone,
  preview_type,
  image_key,
  image_url,
  github_url,
  secondary_github_url,
  secondary_github_label,
  live_url,
  repo_private_note,
  show_in_hero,
  hero_order,
  display_order,
  is_published
)
VALUES
  -- Individual Projects
  (
    'zerotrust-platform',
    'individual',
    'Personal | Collaborative',
    NULL,
    'ZeroTrust Security Platform',
    'Cybersecurity',
    'Enterprise Zero Trust security platform with collaborative feature branches.',
    'Repository Creator & Architecture Documentation',
    'lavender',
    'zerotrust',
    'zerotrust',
    NULL,
    'https://github.com/Ashi0411/ZeroTrust',
    NULL,
    NULL,
    NULL,
    false,
    true,
    1,
    1,
    true
  ),
  (
    'personal-finance-tracker',
    'individual',
    'Personal Project',
    'Mobile App',
    'Personal Finance Tracker',
    'Mobile App',
    'Mobile app for budgeting, savings goals, bilingual UI, and PDF/CSV exports.',
    'Solo Developer',
    'pink',
    'finance',
    'finance',
    NULL,
    'https://github.com/Ashi0411/personal-finance-tracker_mobile',
    NULL,
    NULL,
    NULL,
    false,
    true,
    2,
    2,
    true
  ),
  (
    'studymate',
    'individual',
    'Personal Project',
    'Mobile App',
    'StudyMate',
    'Mobile App',
    'Mobile app for university study planning, lecture tracking, and GPA management.',
    'Solo Developer',
    'sky',
    'studymate',
    'studymate',
    NULL,
    'https://github.com/Ashi0411/StudyMate-University-Learning-Companion',
    NULL,
    NULL,
    NULL,
    false,
    true,
    3,
    3,
    true
  ),
  -- Group Projects
  (
    'ai-recruitment-platform',
    'group',
    'Group Project',
    NULL,
    'AI Recruitment Platform',
    'Full-Stack & AI',
    'Recruitment platform with AI-assisted screening and role portals.',
    'Recruiter Portal, API Service & Backend Setup',
    'lavender',
    'recruitment',
    NULL,
    NULL,
    'https://github.com/Lakshan994/AI-Recruitment-Platform',
    NULL,
    NULL,
    NULL,
    false,
    false,
    0,
    4,
    true
  ),
  (
    'smartnest',
    'group',
    'Group Project',
    NULL,
    'SmartNest',
    'Mobile & AI',
    'Trilingual preschool management and AI growth companion app.',
    'Parent Module Firebase & Firestore Integration',
    'sky',
    'smartnest',
    NULL,
    NULL,
    'https://github.com/Y-Udayanga/SmartNest',
    NULL,
    NULL,
    NULL,
    false,
    false,
    0,
    5,
    true
  ),
  (
    'fixit-springboot',
    'group',
    'Group Project',
    NULL,
    'SpringBoot WebApp / FixIt',
    'Web Marketplace',
    'Home service marketplace connecting customers and providers.',
    'Backend Services, DTOs, Exception Handling & Home Page',
    'butter',
    'fixit',
    NULL,
    NULL,
    'https://github.com/mchithna/SpringBoot_WebApp',
    NULL,
    NULL,
    NULL,
    false,
    false,
    0,
    6,
    true
  ),
  (
    'shakya-platform',
    'group',
    'Group Project',
    NULL,
    'Shakya Platform',
    'Collaborative Web',
    'Collaborative group platform repository.',
    'Contribution details to be confirmed',
    'pink',
    'shakya',
    NULL,
    NULL,
    'https://github.com/mchithna/shakya-platform',
    NULL,
    NULL,
    NULL,
    true,
    false,
    0,
    7,
    true
  )
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 6. Project Technologies (18 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.project_technologies (project_id, name, display_order)
SELECT p.id, t.name, t.display_order
FROM public.projects AS p
JOIN (
  VALUES
    ('zerotrust-platform',       'Zero Trust',   1),
    ('zerotrust-platform',       'Security',     2),
    ('zerotrust-platform',       'Git',          3),
    ('personal-finance-tracker', 'Flutter',      1),
    ('personal-finance-tracker', 'Dart',         2),
    ('personal-finance-tracker', 'Provider',     3),
    ('studymate',                'TypeScript',   1),
    ('studymate',                'React Native', 2),
    ('studymate',                'Supabase',     3),
    ('ai-recruitment-platform',  'ASP.NET Core', 1),
    ('ai-recruitment-platform',  'Angular',      2),
    ('ai-recruitment-platform',  'MySQL',        3),
    ('smartnest',                'Flutter',      1),
    ('smartnest',                'Firebase',     2),
    ('smartnest',                'Gemini AI',    3),
    ('fixit-springboot',         'Java',         1),
    ('fixit-springboot',         'Spring Boot',  2),
    ('fixit-springboot',         'JavaScript',   3)
) AS t(project_slug, name, display_order)
  ON t.project_slug = p.slug
ON CONFLICT (project_id, name) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 7. Skill Categories (6 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.skill_categories (slug, title, icon_key, tone, display_order, is_published)
VALUES
  ('languages',     'Languages',           'Code2',       'lavender', 1, true),
  ('frontend',      'Frontend & Mobile',   'Layout',      'sky',      2, true),
  ('backend-db',    'Backend & Databases', 'Database',    'pink',     3, true),
  ('cybersecurity', 'Cybersecurity',       'ShieldCheck', 'pink',     4, true),
  ('devops-cloud',  'DevOps & Cloud',      'Cloud',       'sky',      5, true),
  ('ai-ui-tools',   'AI, UI/UX & Tools',   'Wrench',      'butter',   6, true)
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 8. Skills (38 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.skills (category_id, name, display_order, is_published)
SELECT c.id, s.name, s.display_order, true
FROM public.skill_categories AS c
JOIN (
  VALUES
    -- Languages (8)
    ('languages',     'JavaScript',          1),
    ('languages',     'TypeScript',          2),
    ('languages',     'Dart',                3),
    ('languages',     'Java',                4),
    ('languages',     'Python',              5),
    ('languages',     'C#',                  6),
    ('languages',     'C++',                 7),
    ('languages',     'PHP',                 8),
    -- Frontend & Mobile (7)
    ('frontend',      'React',               1),
    ('frontend',      'Angular',             2),
    ('frontend',      'Flutter',             3),
    ('frontend',      'React Native',        4),
    ('frontend',      'Tailwind CSS',        5),
    ('frontend',      'Vite',                6),
    ('frontend',      'HTML & CSS',          7),
    -- Backend & Databases (8)
    ('backend-db',    'Spring Boot',         1),
    ('backend-db',    'ASP.NET Core',        2),
    ('backend-db',    'Flask',               3),
    ('backend-db',    'REST APIs',           4),
    ('backend-db',    'MySQL',               5),
    ('backend-db',    'Firestore',           6),
    ('backend-db',    'Firebase',            7),
    ('backend-db',    'Supabase',            8),
    -- Cybersecurity (4)
    ('cybersecurity', 'Zero Trust Concepts', 1),
    ('cybersecurity', 'Auth & RBAC',         2),
    ('cybersecurity', 'JWT Security',        3),
    ('cybersecurity', 'Data Isolation',      4),
    -- DevOps & Cloud (5)
    ('devops-cloud',  'Docker',              1),
    ('devops-cloud',  'Kubernetes',          2),
    ('devops-cloud',  'GitHub Actions',      3),
    ('devops-cloud',  'CI/CD',               4),
    ('devops-cloud',  'Render',              5),
    -- AI, UI/UX & Tools (6)
    ('ai-ui-tools',   'Gemini API',          1),
    ('ai-ui-tools',   'Wireframing',         2),
    ('ai-ui-tools',   'Responsive UI',       3),
    ('ai-ui-tools',   'Accessibility',       4),
    ('ai-ui-tools',   'Git & GitHub',        5),
    ('ai-ui-tools',   'Postman',             6)
) AS s(category_slug, name, display_order)
  ON s.category_slug = c.slug
ON CONFLICT (category_id, name) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 9. Education (2 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.education (
  slug, monogram, degree, institution, status, logo_key, logo_url, tone, display_order, is_published
)
VALUES
  ('nsbm', 'NSBM', 'BSc (Hons) in Computer Science', 'NSBM Green University', 'Undergraduate', 'nsbm', NULL, 'lavender', 1, true),
  ('ims',  'IMS',  'Diploma in English',             'IMS Campus',            'Completed',     'ims',  NULL, 'sky',      2, true)
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 10. Certifications (6 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.certifications (
  slug, title, issuer, icon_type, tone, credential_url, certificate_image_url, display_order, is_published
)
VALUES
  ('ml-algorithms',           'Machine Learning Algorithms',    'UniAthena / Cambridge',                'ml',        'lavender', NULL, NULL, 1, true),
  ('artificial-intelligence', 'Artificial Intelligence',        'UniAthena',                            'ai',        'sky',      NULL, NULL, 2, true),
  ('python-uom',              'Python',                         'University of Moratuwa Open Learning', 'python',    'butter',   NULL, NULL, 3, true),
  ('data-viz-python',         'Data Visualization with Python', 'Certified Course',                     'dataviz',   'pink',     NULL, NULL, 4, true),
  ('web-design',              'Web Design',                     'Certified Course',                     'webdesign', 'sky',      NULL, NULL, 5, true),
  ('project-management',      'Project Management',             'Certified Course',                     'pm',        'butter',   NULL, NULL, 6, true)
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 11. Activities — "Beyond the Classroom" (2 records)
-- -----------------------------------------------------------------------------
INSERT INTO public.activities (
  slug, title, role, note, logo_key, logo_url, logo_alt, tags, tone, display_order, is_published
)
VALUES
  (
    'naia-nsbm',
    'NAIA – NSBM AI Association',
    'Member',
    'Active member collaborating with peers in AI community initiatives and team events.',
    'naia',
    NULL,
    'NAIA — NSBM Artificial Intelligence Association logo',
    ARRAY['AI Community', 'Teamwork'],
    'lavender',
    1,
    true
  ),
  (
    'nsbm-ieee',
    'NSBM IEEE Student Branch',
    'Volunteer',
    'Volunteering in university IEEE activities with teamwork and community collaboration.',
    'ieee',
    NULL,
    'NSBM IEEE Student Branch logo',
    ARRAY['Volunteering', 'Collaboration'],
    'sky',
    2,
    true
  )
ON CONFLICT (slug) DO NOTHING;

COMMIT;
