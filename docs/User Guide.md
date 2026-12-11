# Wildtrace user guide

Wildtrace is a personal journal for recording wildlife encounters and looking back at patterns in your own notes. It does not identify species automatically or estimate wildlife populations.

## Overview

The Overview page shows your total field notes, distinct common names and total individuals counted. It also shows the habitats represented in your journal and the latest notes. Use **New field note** to start a record.

## Add a field note

Open **Field log** and select **Add a field note**. Enter the required common name, habitat, place, observation date, number counted and your confidence rating. A scientific name and field notes are optional.

Confidence is your own judgement from 1 (**Guess**) to 5 (**Certain**); it is not a verified identification. Counts are the numbers you entered, not population estimates. Save the note to add it to your journal.

## Find and organise notes

- Use the search box to look through common names, scientific names, places and field notes.
- Choose a habitat and/or a date range to narrow the results.
- Sort by newest, oldest, number counted or species name.
- Use the page controls to move through larger result sets.
- Select **Clear filters** to return to the whole journal.
- Select **Export CSV** to download all results matching the current filters, not just the page currently visible.

## Edit or delete

Use the pencil button on a field-log card to change a note. Use the bin button to open a confirmation before deleting it. A deleted note cannot be restored from the app.

## Insights

The Insights page summarises saved notes:

- **Habitat balance** counts notes in each habitat.
- **Monthly rhythm** groups notes by observation date for the last six months.
- **Frequent encounters** ranks common names by the total individuals entered.
- The summary cards show total notes, distinct common names, total entered counts and average confidence.

These are summaries of the records in this journal only. Visits may be uneven, counts may be approximate, and identifications may be uncertain. Do not use these charts as scientific survey results.

## Troubleshooting

If a database connection message appears, the server needs a valid Atlas URI and network access. The person who set up the app should check `server/.env`, confirm the current computer's IP is allowed in Atlas, and restart the app. Do not put database credentials into a browser page, screenshot, GitHub issue or public repository.

If a note is rejected, check the highlighted fields. The count must be a whole number from 1 to 10,000, the confidence score must be from 1 to 5, and the note has a 600-character limit.
