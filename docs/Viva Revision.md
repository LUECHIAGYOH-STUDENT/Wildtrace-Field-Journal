# Viva revision notes

Use these notes to check understanding, not as a script to memorise. Be honest about which parts you personally changed and what AI assistance was used; follow the course's policy.

## One-minute project explanation

Wildtrace is a MERN field journal for local wildlife observations. A React/Vite client records sightings through an Express API; Mongoose validates and stores them in MongoDB Atlas. Users can search and filter their notes, edit or delete them, export the matching results, and view summaries. The charts describe a user's own records, not verified population or biodiversity measurements.

## Be ready to explain the data path

### Creating a note

1. `ObservationEditor.jsx` holds form values and sends them through the shared Axios client in `api.js`.
2. In development, Vite forwards `/api` requests to the Express server on port 4000.
3. `server/src/routes/observations.js` checks the request with `validateObservation` before writing.
4. Mongoose applies the schema in `server/src/models/Observation.js`, including required fields, limits, enumerations and timestamps.
5. MongoDB Atlas stores the document; the client reloads the list after a successful response.

### Reading and filtering

The Field log sends search text, habitat, date range, sort order, page and page size as query parameters. The server combines applicable conditions into a MongoDB filter, chooses a sort from an allow-list, and uses `skip`/`limit` for pagination. The page size is capped on the server rather than trusted from the browser.

### Insights

`server/src/routes/insights.js` uses one MongoDB aggregation with `$facet`. Its sub-pipelines calculate summary totals, group by habitat, rank species by entered individual counts, and group dates by month. The results are derived from stored records rather than hard-coded chart values.

## Questions to practise

**Why use MongoDB and Mongoose?**
MongoDB stores each field note as a document, which maps naturally to the JSON-shaped form/API data. Mongoose gives the server a schema, validation, timestamps and indexes while keeping database access separate from the React client.

**What is the difference between a route, a component and a model?**
A route handles an HTTP request and response on the server. A component renders and manages part of the React interface. A model describes and operates on a MongoDB document through Mongoose.

**What does CRUD mean here?**
Create is `POST /api/observations`; read is `GET /api/observations` (plus `GET /api/insights`); update is `PUT /api/observations/:id`; delete is `DELETE /api/observations/:id`.

**How is data validated?**
The server checks required text, allowed habitat values, real calendar dates, integer count and confidence ranges, and text length before Mongoose writes. Client-side checks improve the form experience, but the server remains authoritative because a request can bypass the interface.

**Why does the project store both `dateObserved` and timestamps?**
`dateObserved` says when the wildlife was seen. Mongoose's `createdAt` and `updatedAt` say when the record was created or last changed. Those answer different questions.

**How does the search work?**
The client sends the search term. The server safely escapes regular-expression metacharacters, then searches common name, scientific name, place and notes. It combines that condition with any active habitat/date conditions.

**What does `$facet` achieve?**
It lets multiple aggregation pipelines process the same collection in one request. Wildtrace uses separate branches for totals, habitat groups, frequent species and monthly records.

**What is innovative about this project?**
The application goes beyond basic create/read/delete by combining queryable filters, pagination, editing, CSV export, confidence tracking and aggregate-based insight views. It also labels the interpretation limits of self-reported observations instead of presenting them as scientific population measurements.

**What are the limitations?**
There is no account/login system, photo evidence, automatic identification, geospatial map or expert verification. Do not deploy it publicly with real personal data as-is. The summaries can be biased by where and when a person chooses to record sightings.

**How would you improve it?**
Possible next steps include authentication and ownership rules, evidence/photo attachments with privacy controls, richer date comparisons, validated species references, and tests against a temporary or dedicated database. Explain which one you would prioritise and why.

## Code to review before the viva

- `client/src/App.jsx` and `client/src/components/AppFrame.jsx`: routed pages and navigation.
- `client/src/pages/ObservationsPage.jsx` and `client/src/components/ObservationEditor.jsx`: list state, filters and form interactions.
- `client/src/api.js`: shared Axios configuration.
- `server/src/index.js`: Express setup, CORS, routes and Atlas connection.
- `server/src/models/Observation.js`: schema and indexes.
- `server/src/validation/observation.js`: input rules.
- `server/src/routes/observations.js`: CRUD and query construction.
- `server/src/routes/insights.js`: aggregation pipeline.

Run `npm test` and `npm run build`, then manually demonstrate an add, filter, edit, delete and insight refresh using your own Atlas database. The automated tests cover validation; they do not replace a live database demonstration.
