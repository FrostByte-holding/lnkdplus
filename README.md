# LnkdPlus - LinkedIn URL Shortener

[![LnkdPlus](https://img.shields.io/badge/LnkdPlus-Shorten%20LinkedIn%20URLs-blue?style=flat&logo=linkedin)](https://lnkd.plus)

Clean, professional short links for LinkedIn profiles, posts, articles, and jobs: `lnkd.plus/abc123`

## 🚀 Features

- **Instant Shortening**: Paste any LinkedIn URL → get `lnkd.plus/{6-char}` in seconds
- **Server-Side OG Metadata**: Auto-extracts title, description, image from LinkedIn (no CORS issues)
- **Supabase Backend**: Secure Postgres storage for URLs (`urls` table: short_code, original_url, og_title, etc.)
- **Beautiful UI**: Responsive shadcn/ui + Tailwind CSS with gradients, animations, copy-to-clipboard
- **Validation**: Ensures valid LinkedIn URLs only
- **Professional Branding**: "LinkedIn Dedicated Shortener", stats cards, branded domain-ready
- **Fast & Free**: Client-side generation, no accounts needed

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, TypeScript, shadcn/ui, Tailwind CSS
- **Backend**: Node.js/Express (`redirect-server.js` for `/api/fetch-metadata`)
- **Database**: Supabase (Postgres + client)
- **Other**: React Query, React Hook Form, Zod, Sonner (toasts), Lucide icons
- **Build**: Bun (lockfile), Vite for dev/prod

## ⚡ Quick Start (Local Development)

Requires [Bun](https://bun.sh) (npm alternative, fast).

```bash
# Clone & Install
git clone https://github.com/AiReferat/lnkdplus.git
cd lnkdplus
bun install

# Terminal 1: Frontend (http://localhost:5173)
bun dev

# Terminal 2: Metadata Server (http://localhost:3001)
bun run redirect-server
```

Test: Paste `https://www.linkedin.com/in/example` → get short link with OG preview.

## 🚀 Deployment

### Frontend (Static Hosting)
```bash
bun run build  # Outputs to dist/
```
Host `dist/` on Vercel/Netlify/VPS/custom domain (e.g., `lnkd.plus`).

### Backend (Metadata Fetcher)
Deploy `redirect-server.js`:
- Vercel Serverless Functions
- Render/DigitalOcean App Platform
- VPS with PM2/Node

### Full Stack (Monorepo)
- Vercel: Frontend + API routes (rewrite redirect-server.js)
- Custom domain: Point A/CNAME to host, `/Redirect.tsx` handles `/{code}` redirects via Supabase fetch.

**Note**: Update Supabase keys in `src/integrations/supabase/client.ts` (use env vars).

## 🗄️ Supabase Setup

1. Create project at [supabase.com](https://supabase.com)
2. Update `src/integrations/supabase/client.ts`:
   ```ts
   const supabaseUrl = 'YOUR_SUPABASE_URL'
   const supabaseAnonKey = 'YOUR_ANON_KEY'
   ```
3. Apply migration:
   ```bash
   # In supabase/ dir
   supabase db push  # Or manual SQL from migrations/
   ```
   Table: `urls` (short_code PK, original_url, og_title, og_description, og_image)

4. Gitignore `supabase/config.toml`

## 📁 Project Structure

```
lnkdplus/
├── src/
│   ├── pages/Index.tsx          # Shortener UI
│   ├── pages/Redirect.tsx       # /{code} → redirect
│   └── integrations/supabase/   # Client & types
├── redirect-server.js           # Node metadata fetcher
├── supabase/migrations/         # DB schema
├── package.json                 # Bun/Vite deps
└── tailwind.config.ts          # Theming
```

## 🤝 Contributing

Fork → changes → PR. Tests/lint:
```bash
bun lint
bun run build
```

## 📄 License

MIT © FrostByte 2025

---

Made with ❤️ for LinkedIn power users. Deploy your own at [lnkd.plus](https://lnkd.plus)!
