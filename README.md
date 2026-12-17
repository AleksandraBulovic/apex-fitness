# APEX Fitness Website

Official website for APEX Fitness, Novi Beograd. Built with Next.js (App Router), React, TypeScript and Tailwind CSS. The site is in Serbian (Latin script).

- Requirements and scope: [PROJECT_SPECIFICATION.md](PROJECT_SPECIFICATION.md)
- Colors, fonts and tokens: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)

## Requirements

- Node.js 20.9 or newer (developed on Node.js 26 LTS)
- npm (comes with Node.js)

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
#    macOS / Linux:
cp .env.example .env.local
#    Windows PowerShell:
Copy-Item .env.example .env.local

# 3. Start the development server
npm run dev
```

Then open http://localhost:3000.

> The VS Code "Go Live" button (Live Server extension) does **not** work for this project: it only serves plain HTML files. Use `npm run dev` instead. Stop the server with `Ctrl + C` in the terminal.

## Scripts

| Command         | What it does                                   |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | Starts the development server with hot reload  |
| `npm run build` | Creates a production build                     |
| `npm start`     | Serves the production build (run `build` first) |
| `npm run lint`  | Checks the code with ESLint                    |

## Environment variables

Listed in [`.env.example`](.env.example). Copy it to `.env.local` and fill in values. `.env.local` is git-ignored and must never be committed.

Variables starting with `NEXT_PUBLIC_` are visible in the browser. Never use that prefix for secrets.

## Project structure

```
src/
  app/                 Routes, root layout, global styles and design tokens
  components/
    ui/                Reusable building blocks
    layout/            Header, footer, navigation
    sections/          Page sections
  config/site.ts       Site name, description, locale, URL
  lib/                 Helpers (and later, data access)
  types/               Shared TypeScript types
public/images/         Static images
```

See [PROJECT_SPECIFICATION.md](PROJECT_SPECIFICATION.md#7-project-structure) for the rules on where code goes.

## Notes for contributors

- This project uses **Next.js 16**, which differs from older versions. Its documentation is bundled in `node_modules/next/dist/docs/`; check it before using an API you are unsure about (see `AGENTS.md`).
- Styling: use the Tailwind utilities generated from the tokens (`bg-background`, `text-accent`, `font-heading`). Do not write raw hex values in components.
- Import with the `@/` alias, for example `import { siteConfig } from "@/config/site"`.
