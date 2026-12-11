# Submission and demonstration checklist

## Database and local run

- [ ] Create the MongoDB Atlas cluster and a restricted database user.
- [ ] Allow the computer running the app in Atlas Network Access.
- [ ] Put the URI in `server/.env`; verify `.env` is not staged or committed.
- [ ] Start both services with `npm run dev` and confirm `http://localhost:4000/api/health` reports `"database": "connected"`.
- [ ] Run `npm test` and `npm run build`.
- [ ] Create a note; refresh the page and confirm it persists.
- [ ] Edit the note and verify the change persists.
- [ ] Search for a species/place/note and combine search with a habitat or date filter.
- [ ] Try each sort option; if possible, add more than eight records to test pagination.
- [ ] Export a filtered CSV and open it to check its rows and headings.
- [ ] Delete a test note after confirming the deletion prompt works.
- [ ] Confirm the overview totals and Insights charts agree with the records you entered.
- [ ] Check the app at a narrow/mobile window width.

## GitHub repository

- [ ] Use the repository already linked or intended for Moodle; confirm its name and visibility before pushing.
- [ ] Review `git status` and confirm no `.env`, passwords, API keys or other secrets are included.
- [ ] Commit work honestly as it is actually reviewed or changed; do not invent past activity.
- [ ] Create GitHub Issues for concrete work/bugs and close them only when resolved. The brief says issue activity may be considered.
- [ ] Copy `docs/User Guide.md` into the repository Wiki's **Home** page.
- [ ] Check the README, source files and Wiki render correctly from GitHub.
- [ ] Submit the exact repository link on Moodle before the deadline and verify it is accessible to the instructor.

## Before the viva

- [ ] Read `docs/Viva Revision.md` and explain the data path without reading from a script.
- [ ] Demonstrate add, read, search/filter, edit, delete and a refreshed insight.
- [ ] Be ready to explain the aggregation, validation, data model, Atlas connection and project limitations.
- [ ] Clearly disclose AI assistance in line with course policy and explain which code you personally reviewed or changed.
- [ ] Make no code or documentation changes after the deadline, as the brief warns this may affect the grade.
