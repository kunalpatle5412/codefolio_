# "CodeFolio" - A Portfolio Builder for Developers

## Included
Three fictional showcase profiles, two theme design briefs, URL-validation/theme-selection starter and public-routing/contact-form test plan. No copyrighted screenshots, resume files or email provider required for offline tests.

## Start
Use Node.js22+ (or a supported version with node:test). Run `node --test test.cjs` in the extracted folder. Tests use built-in modules and do not open a server, connect to a database, send mail or spend money. `node validate-seed.cjs` checks basic seed IDs and reports counts without writing to a DB.

Read BUILD_GUIDE.md and API_AND_SECURITY.md. Create your own frontend/backend and install the dependencies you choose; package.json contains only offline starter scripts, not a finished MERN app. core.cjs isolates one small piece of domain logic; completing the full application, auth, persistence, UI, media uploads and deployment remains the assignment. No generated final answers, instructor materials, image files, secrets or deployed services are included.

Seed data is original fictional classroom content, with no real accounts or sendable contacts. Dates are fixed examples, not current listings. Adjust demo as-of/time windows explicitly, rather than silently showing past data as upcoming. Any import must target your own dedicated lab DB and be repeatable without duplicating IDs. validate-seed.cjs is NOT a DB importer; write the actual seed script for your schema and map demo string IDs as needed. Never run reset/delete commands against shared or production databases.

Original code, seed text and templates are CC0 1.0. Media arrays are empty/null so students can use accessible placeholders and add their own permitted assets. Third-party services/libraries retain their terms.
