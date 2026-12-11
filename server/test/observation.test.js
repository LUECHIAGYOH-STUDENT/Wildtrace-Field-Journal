import test from "node:test";
import assert from "node:assert/strict";
import { validateObservation } from "../src/validation/observation.js";

const validNote = {
  commonName: "European robin",
  scientificName: "Erithacus rubecula",
  habitat: "Urban",
  location: "Back garden",
  dateObserved: "2026-11-25",
  count: 1,
  confidence: 4,
  notes: "Seen on the fence.",
};

test("accepts a complete field note and normalises its values", () => {
  const result = validateObservation({
    ...validNote,
    commonName: "  European robin  ",
    count: "2",
    confidence: "5",
  });
  assert.deepEqual(result.errors, {});
  assert.equal(result.value.commonName, "European robin");
  assert.equal(result.value.count, 2);
  assert.equal(result.value.confidence, 5);
  assert.equal(
    result.value.dateObserved.toISOString(),
    "2026-11-25T00:00:00.000Z",
  );
});

test("rejects missing names, invalid habitats, dates and counts", () => {
  const result = validateObservation({
    ...validNote,
    commonName: " ",
    habitat: "Mountain",
    dateObserved: "2026-02-29",
    count: 1.5,
  });
  assert.ok(result.errors.commonName);
  assert.ok(result.errors.habitat);
  assert.ok(result.errors.dateObserved);
  assert.ok(result.errors.count);
});

test("rejects confidence values outside the five-point scale", () => {
  const result = validateObservation({ ...validNote, confidence: 6 });
  assert.ok(result.errors.confidence);
});

test("rejects oversized notes and non-object request bodies", () => {
  const longNote = validateObservation({
    ...validNote,
    notes: "x".repeat(601),
  });
  const wrongBody = validateObservation("not an object");
  assert.ok(longNote.errors.notes);
  assert.ok(wrongBody.errors.commonName);
  assert.ok(wrongBody.errors.habitat);
});
