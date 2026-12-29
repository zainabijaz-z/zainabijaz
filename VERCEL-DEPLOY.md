# Deploy this portfolio on Vercel

This project keeps the existing HTML/CSS/JS site and admin UI. The three API routes are exposed as Vercel Functions:
- `/api/login`
- `/api/logout`
- `/api/gh`

## Before deploying

1. Push the contents of this `portfolio-site` folder to the root of your GitHub repository (the `index.html`, `admin/`, `api/`, `vercel.json`, `data/`, and `assets/` items should be at repository root).
2. Import that GitHub repository into Vercel. Set the project root to the folder containing `index.html` (usually `./`), with no build command and output directory `.` / default static output.
3. In Vercel Project Settings → Environment Variables, add these for Production (and Preview only if needed):
   - `ADMIN_PASSWORD_HASH`
   - `ADMIN_TOTP_SECRET`
   - `SESSION_SECRET`
   - `GITHUB_TOKEN`
   - `GITHUB_OWNER` = `zainabijaz02`
   - `GITHUB_REPO` = your exact repository name
   - `GITHUB_BRANCH` = `main` (if your default branch is different, use that)
4. Generate the password hash and secrets locally with `node tools/setup.js "YOUR-STRONG-ADMIN-PASSWORD"`. Do not put the plain password, TOTP secret, session secret, or GitHub token in source files or commit them to GitHub. Add the generated values only to Vercel Environment Variables.
5. Create a GitHub fine-grained personal access token limited to this repository, with Contents: Read and write. Store it only as `GITHUB_TOKEN` in Vercel.
6. Redeploy after adding environment variables.
7. Test `https://YOUR-VERCEL-DOMAIN/admin/` first. Verify login, TOTP, reading content, editing content, and image upload before connecting the custom domain.

## Custom domain

After the Vercel deployment works, add `zainabijaz.online` in Vercel → Project → Settings → Domains and follow the DNS records Vercel displays. Do not keep GitHub Pages A records for the apex domain if Vercel asks you to replace them. Preserve unrelated MX/TXT email records. Remove the old Netlify domain association only after Vercel works.

## Important

This app's admin editor writes `data/content.json` and `assets/uploads/*` to GitHub using the server-side token. The repository must be the one deployed by Vercel so each successful GitHub commit triggers a fresh deployment. Never expose the GitHub token in browser JavaScript.
