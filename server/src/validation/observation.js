import { habitats } from "../models/Observation.js";

function isCalendarDate(value) {
  if (
    typeof value !== "string" ||
    value.length !== 10 ||
    value[4] !== "-" ||
    value[7] !== "-"
  )
    return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function validateObservation(input) {
  const source =
    input && typeof input === "object" && !Array.isArray(input) ? input : {};
  const errors = {};
  const commonName =
    typeof source.commonName === "string" ? source.commonName.trim() : "";
  const scientificName =
    typeof source.scientificName === "string"
      ? source.scientificName.trim()
      : "";
  const habitat = typeof source.habitat === "string" ? source.habitat : "";
  const location =
    typeof source.location === "string" ? source.location.trim() : "";
  const dateObserved =
    typeof source.dateObserved === "string" ? source.dateObserved : "";
  const count = Number(source.count);
  const confidence = Number(source.confidence);
  const notes = typeof source.notes === "string" ? source.notes.trim() : "";

  if (!commonName) errors.commonName = "Add the species name.";
  else if (commonName.length > 80)
    errors.commonName = "Keep the name under 80 characters.";
  if (scientificName.length > 100)
    errors.scientificName = "Keep the scientific name under 100 characters.";
  if (!habitats.includes(habitat))
    errors.habitat = "Choose one of the listed habitats.";
  if (!location) errors.location = "Add a place or landmark.";
  else if (location.length > 100)
    errors.location = "Keep the place under 100 characters.";
  if (!isCalendarDate(dateObserved))
    errors.dateObserved = "Choose a valid observation date.";
  if (!Number.isInteger(count) || count < 1 || count > 10000)
    errors.count = "Enter a whole number from 1 to 10,000.";
  if (!Number.isInteger(confidence) || confidence < 1 || confidence > 5)
    errors.confidence = "Choose a confidence level from 1 to 5.";
  if (notes.length > 600) errors.notes = "Keep notes under 600 characters.";

  return {
    errors,
    value: {
      commonName,
      scientificName,
      habitat,
      location,
      dateObserved: new Date(`${dateObserved}T00:00:00.000Z`),
      count,
      confidence,
      notes,
    },
  };
}
