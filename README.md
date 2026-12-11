# Wildtrace — Field Journal

Wildtrace is a responsive MERN application for keeping a personal log of wildlife encounters. Each note records a species, habitat, place, date, count, identification confidence and optional field notes. Search, filters, sorting, pagination and CSV export help users revisit their data; MongoDB aggregation turns those records into habitat and monthly summaries.

The summaries describe only the user's saved notes. They are not verified identifications, population estimates or scientific survey results.

## Project highlights

- Original wildlife-journal concept and interface rather than a generic task list.
- Full create, read, update and delete operations, with server-side validation and a confirmation before deletion.
- Combined species/place/notes search, habitat and date filters, four sort choices and server-side pagination.
- CSV export of every result matching the active filters, not only the visible page.
- Confidence rating for each observation and aggregated views by habitat, species and month.
- Responsive layout, empty/loading/error states, query limits, MongoDB indexes and automated validation tests.

## Technology and required criteria

| Requirement                   | Implementation                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| MERN stack                    | MongoDB Atlas, Express, React and Node.js                                                                                      |
| Vite client                   | `client/` is a Vite React application                                                                                          |
| Client-side navigation        | React Router routes for Overview, Field log and Insights                                                                       |
| Four or more React components | `AppFrame`, `ScreenHeading`, `ObservationCard`, `ObservationEditor`, `MetricTile`, `HabitatBars` and other reusable components |
| API on port 4000              | `server/src/index.js`; `PORT` can be overridden for local development                                                          |
| Cloud MongoDB and Mongoose    | Atlas URI is read by the server; `Observation` schema and indexes are in `server/src/models/Observation.js`                    |
| Axios for browser API calls   | Shared Axios instance in `client/src/api.js`; Vite proxies `/api` to port 4000                                                 |
| Read, write and delete        | `GET`, `POST`, `PUT` and `DELETE /api/observations` routes                                                                     |
| No code comments              | Source code is deliberately written without comments, as required by the brief                                                 |

## Run locally

### 1. Install dependencies

From this project folder, install the root, client and server dependencies:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

### 2. Configure MongoDB Atlas

1. Create a MongoDB Atlas project and a cloud cluster. Create a database user with a strong password.
2. In Atlas Network Access, allow the public IP address of the computer that will run the server. Avoid `0.0.0.0/0` except as a brief, deliberate test setting.
3. Copy `server/.env.example` to `server/.env`.
4. Replace the `MONGODB_URI` placeholders with the connection string from Atlas. Keep the database name `wildtrace`, or use another name consistently. If the password contains reserved URL characters, URL-encode it or use Atlas's generated connection string carefully.
5. Leave `PORT=4000` and `CLIENT_ORIGIN=http://localhost:5173` for the default local setup.

Never commit `server/.env`, paste its contents into GitHub, or include it in screenshots. `.gitignore` excludes it; check `git status` before pushing.

### 3. Start the application

Run both services from the project root:

```bash
npm run dev
```

Open `http://localhost:5173`. The API runs on port `4000`. Check `http://localhost:4000/api/health`; a ready database reports `{"ok":true,"database":"connected"}`. The API process can start before Atlas connects, but database-backed requests return a clear `503` response until the Atlas URI and network access are correct. Restart the development process after changing `server/.env`.

### 4. Verify the project

```bash
npm test
npm run lint
npm run build
```

The automated tests cover input validation. They do not replace a live Atlas check: manually add a note, refresh to confirm it persists, edit it, search/filter it, export a CSV, inspect Insights, and delete a test note.

## Project map

```text
client/
  src/
    components/        Reusable layout, card, form, chart and dialog components
    pages/             Overview, Field log and Insights screens
    api.js             Shared Axios client
    App.jsx             React Router configuration
  vite.config.js        Vite server and API proxy
server/
  src/
    models/             Mongoose observation schema and indexes
    routes/             Health, observation CRUD and aggregate insights
    validation/         Request validation
    index.js            Express server and Atlas connection
  test/                 Node test-runner validation tests
docs/
  User Guide.md         Copy this into the GitHub Wiki Home page
  Viva Revision.md      Concepts and questions to practise
  Submission Checklist.md
```

## API overview

| Method   | Route                   | Purpose                                                               |
| -------- | ----------------------- | --------------------------------------------------------------------- |
| `GET`    | `/api/health`           | Report API and database connection status                             |
| `GET`    | `/api/observations`     | Search, filter, sort and paginate field notes                         |
| `POST`   | `/api/observations`     | Validate and create a field note                                      |
| `PUT`    | `/api/observations/:id` | Validate and update a field note                                      |
| `DELETE` | `/api/observations/:id` | Delete a field note                                                   |
| `GET`    | `/api/insights`         | Aggregate totals, habitat groups, frequent species and monthly counts |

## GitHub and submission

The assignment brief says the GitHub repository linked on Moodle is the only material graded. Use the intended repository, commit work honestly as you review it, add genuine GitHub Issues for any remaining tasks, and copy `docs/User Guide.md` into the repository Wiki's **Home** page. Submit the exact repository URL on Moodle and make sure the instructor can access it. Do not change project files after the deadline if the brief prohibits it.

## Academic integrity and AI assistance

An AI assistant helped create the initial scaffold, application code and documentation. Review the module's AI-use and plagiarism rules, make sure you understand every part you present, personalise and test the work yourself, and disclose or reference this assistance as required. Do not claim code you cannot explain as entirely your own.
