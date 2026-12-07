# COMP229 – SEMS Project Part 2

## Deliverables
- Source ZIP: generated from Git-tracked files after committing.
- GitHub: https://github.com/yonis2025/SEMS-Smart-Energy-Management-System
- Cloud site: verify the Vercel production URL and authentication.
- Backend: Render web service (root directory backend, build npm ci, start npm start).
- Database: MongoDB Atlas; set MONGODB_URI and JWT_SECRET privately on Render, NODE_ENV=production.
- Frontend: set SEMS_BACKEND_URL to the HTTPS Render origin in Vercel; redeploy.
- Submit EDD v3 PDF, final product backlog/task board PDF and genuine before/after CI/CD screenshots.
- Include a 5–10 minute walkthrough, locally and in cloud, with two slides, actual team photos, names, IDs and roles; video may be submitted with Part 3 per professor's announcement.
- Both students should make their own genuine commits.

## Functional coverage
Public home, signup and sign-in; authenticated navigation with active location; dashboard energy CRUD; analytics; recommendations; reports; users directory; My Profile read/update/deactivate; registration creates users. Deletes disable the account, preserving old readings and preventing sign-in.
Users see names and roles; their own email is visible; administrators can see emails.

## Evidence
Run npm --prefix backend test and capture the actual passing terminal output.
Start backend and frontend, then run npm run e2e from root (Cypress records video and screenshots).
Use the test account created automatically; do not expose real account credentials.
Capture production screenshots before and after a visible change merged via a new Git branch.
Run browser Lighthouse on production and save the measured report; don't claim a score without measuring.
Render the deployed pages and include their screenshots in the EDD alongside original wireframes.
