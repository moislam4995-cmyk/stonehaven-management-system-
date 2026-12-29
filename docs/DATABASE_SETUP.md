# Stonehaven database setup

The database schema is designed for Cloudflare D1 (SQLite). The migration creates the initial organisation, account-linking, permissions, department, session, executive-approval, hosting-entitlement, application, moderation, notification and audit tables.

## 1. Create the D1 database

In Cloudflare Dashboard, open **Workers & Pages → D1 SQL Database → Create** and name it:

\`stonehaven-management\`

Copy its database ID into \`wrangler.toml\`, replacing:

\`REPLACE_WITH_CLOUDFLARE_D1_DATABASE_ID\`

## 2. Install Wrangler and apply the migration

From the repository root:

\`\`\`bash
npm install
npx wrangler login
npx wrangler d1 migrations apply stonehaven-management --remote
\`\`\`

If Wrangler cannot find the database, check that \`database_name\` and \`database_id\` in \`wrangler.toml\` match the D1 database you created.

## 3. Deploy the API worker

\`\`\`bash
npx wrangler deploy
\`\`\`

Set \`APP_ORIGIN\` in \`wrangler.toml\` to the exact website origin before deployment. Do not use a wildcard for production.

## 4. Check the API

Open:

- \`https://YOUR-WORKER.workers.dev/health\`
- \`https://YOUR-WORKER.workers.dev/api/status\`

The first endpoint reports whether the D1 binding responds. The second lists installed tables.

## Security status

This initial API intentionally exposes only health and schema-status reads. It does not yet expose staff records, session writes, account linking, admin actions or private data. Those routes must be added behind verified Roblox/Discord OAuth, secure server-side sessions, CSRF protection, permission checks and audit logging. Do not put OAuth secrets or API tokens in frontend code or commit them to Git.
