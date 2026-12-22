# Savishka Ashinshana — Personal Portfolio (`ashi.dev`)

Personal portfolio website for **Savishka Ashinshana**, a **BSc (Hons) in Computer Science** undergraduate at **NSBM Green University**.

**Live Website:** [https://my-portfolio-ebb9.netlify.app](https://my-portfolio-ebb9.netlify.app)

---

## Highlights

- **Creative Bento & Digital Scrapbook UI** — Responsive layout featuring a 3-column Hero stage, Career Interests mosaic, filterable Individual & Group Projects with detail modals, Technical Toolkit, 2-row Education & Certifications showcase, Beyond the Classroom activities, and a Postcard Contact section.
- **Light & Dark Themes** — Dreamy pastel Light Mode and WCAG AA+ Midnight Slate Dark Mode (`#0B1020` / `#151C30` / `#1C2740`) with persisted theme toggle.
- **Supabase-Powered Dynamic Content** — Public portfolio data is hydrated from a normalized PostgreSQL 17 schema with strict Row Level Security (RLS), cold-start failure handling, and resilient image/asset resolution.
- **Protected Admin Dashboard (`/admin/dashboard`)** — Lazy-loaded admin workspace protected by server-verified Supabase Auth (`auth.getUser()`) plus explicit `public.admin_users` RBAC. Supports CRUD management for Profile & Settings, Projects & Technologies, Skills, Education, Certifications, Career Interests, Activities, Social Links, `portfolio-media` uploads, and the private Contact Inbox.
- **Secure Contact Form Pipeline** — Public messages are submitted through the `submit-contact` Supabase Edge Function featuring strict CORS origin allowlisting, honeypot filtering, schema-matched validation, salted SHA-256 IP rate limiting (no raw IPs stored), and an accessible `mailto:` fallback.

---

## Tech Stack

- **Frontend:** React 19 (JavaScript / JSX), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Motion, Lucide React
- **Backend & Database:** Supabase (PostgreSQL 17, Auth, Row Level Security, Storage, Deno 2 Edge Functions)
- **Tooling & Hosting:** Oxlint, Supabase CLI, Netlify (`public/_redirects`) & Vercel (`vercel.json`) SPA routing support

---

## Project Structure

```text
MyPortfolio/
├── public/
│   ├── _redirects               # Netlify SPA rewrite rule
│   ├── favicon.ico / .svg / .png
│   └── apple-touch-icon.png
├── src/
│   ├── admin/                   # Lazy-loaded protected Admin Dashboard
│   ├── assets/                  # Bundled illustrations, logos & brand emblem
│   ├── components/
│   │   ├── layout/              # Navbar, Footer, UniverseBackground
│   │   └── ui/                  # Button, Badge, SectionHeading, ProjectModal, etc.
│   ├── context/                 # PortfolioProvider & shared context
│   ├── data/                    # Static local fallback dataset
│   ├── hooks/                   # usePortfolioData, useTheme, useActiveSection
│   ├── lib/                     # Centralized Supabase client & env guards
│   ├── sections/                # Hero, Interests, Projects, Skills, Education, Activities, Contact
│   ├── services/                # portfolioService, authService, adminService, contactService
│   ├── styles/                  # Design tokens & light/dark surfaces
│   └── utils/                   # Asset resolver, SPA router, class helpers
├── supabase/
│   ├── config.jsonc             # Local stack & public function config
│   ├── functions/submit-contact/# Public contact submission Edge Function
│   ├── migrations/              # Versioned SQL migrations (001–005)
│   ├── seed.sql                 # Idempotent initial portfolio seed data
│   ├── verify_migration.sql     # Read-only schema, data & RLS security audit
│   └── README.md                # Database, Storage, Edge Function & RLS guide
├── .env.example                 # Safe environment variable template
├── index.html
├── vercel.json
└── vite.config.js
```

---

## Local Development

### Prerequisites

- Node.js 20+ (tested on Node.js 24)
- npm
- Optional: Docker + Supabase CLI (for running a local Supabase stack)

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables:

   Copy `.env.example` to `.env.development.local` (for local Supabase) or `.env.local` (for a hosted Supabase project) and fill in your **public** Supabase URL and publishable key:

   ```env
   VITE_SUPABASE_URL=http://127.0.0.1:54321
   VITE_SUPABASE_PUBLISHABLE_KEY=<YOUR_PUBLISHABLE_KEY>
   ```

   > **Security note:** Never place `service_role` keys, `sb_secret_*` keys, or database passwords in frontend `.env` files. All `.env*` files except `.env.example` are Git-ignored, and `src/lib/supabase.js` enforces HTTPS in production builds and blocks secret keys at runtime.

3. Run the development server:

   ```bash
   npm run dev
   ```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `npm run lint` | Run Oxlint across the codebase |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Database, Storage & Edge Functions

All PostgreSQL migrations, RLS policies, Storage bucket rules, admin onboarding steps, and Edge Function secret/deployment instructions are documented in [supabase/README.md](./supabase/README.md).

---

## Connect

- **GitHub:** [github.com/Ashi0411](https://github.com/Ashi0411)
- **LinkedIn:** [linkedin.com/in/savishka-ashinshana](https://www.linkedin.com/in/savishka-ashinshana)
- **Email:** [savishkaashinshana@gmail.com](mailto:savishkaashinshana@gmail.com)
