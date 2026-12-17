# Satyam Chaturvedi · AI portfolio

Use Node 22.12+ or Node 24 with npm. Run these commands from the folder containing package.json.

1. Run `npm install`.
2. On a fresh checkout, copy .env.example to .env with `Copy-Item .env.example .env` (macOS/Linux: `cp .env.example .env`). Keep DATABASE_URL="file:./portfolio.db". Set ADMIN_EMAIL and a unique random ADMIN_PASSWORD of at least 14 characters. Keep .env private. The prepared local workspace already has a generated .env.
3. Run `npx prisma db push`. If SQLite reports a blank schema engine error, create an empty prisma/portfolio.db first if missing, then retry.
4. Run `npx prisma db seed`. This creates initial content only if there is no profile. Repeating it resets the admin credentials from .env and invalidates the session.
5. Run `npm run dev` and open http://localhost:3000. Visit /admin to sign in. Make edits and select Publish changes. Refresh the public page to see them. The editor saves the entire portfolio at once. Use one editor tab at a time.

## Before publishing

Replace example statistics, biography, project descriptions, tags and statuses with verified details. Enter project URLs and contact details. Email and WhatsApp generate links from the value when URL is empty. Use international digits for WhatsApp. Other platforms require URLs. Empty entries show a pending label. Upload your PDF to public/resume.pdf and enter /resume.pdf in Profile. Without a PDF the site exports a plain text profile.

Stats use value|caption. Skill icon names include BrainCircuit, Network, Languages, Files, Sparkles, Database, ChartColumn and CodeXml.

## Videos

The three supplied clips are included. Put replacements inside public/assets/ and use the paths below in Profile → animation paths.

- Home — /assets/hero-chair-seated.mp4
- Skills — /assets/skills-falling.mp4
- Projects — /assets/projects-vr.mp4
- Contact reuses Home. To switch, add public/assets/contact-chair.mp4 and change Contact to /assets/contact-chair.mp4.

Use white-background 16:9 MP4 or WebM. Adjust video widths in app/sky.css for other framing.

## Structure and deployment

- app/page.tsx and app/portfolio.tsx serve the data and interactive sections.
- app/admin/page.tsx and app/api/content/route.ts handle login and editing. Admin sessions last eight hours.
- app/api/chat/route.ts uses keyword responses from saved data. Replace the handler or configure a public HTTPS endpoint accepting POST JSON {"message":"..."} and returning {"reply":"..."}. External endpoints must permit your site's origin. Keep provider credentials on the server.
- prisma/schema.prisma and prisma/seed.cjs define storage and initial content.

Run `npm run build` then `npm start` on a single Node server with persistent writable storage. Use an absolute file: URL for the production database, back it up, and repeat database setup on the host. Terminate HTTPS at a trusted reverse proxy preserving Host and Origin, apply request size and rate limits, and keep the database outside public/. Do not deploy SQLite to ephemeral functions. For PostgreSQL, change the Prisma provider and connection string, regenerate the client, and migrate data separately.
