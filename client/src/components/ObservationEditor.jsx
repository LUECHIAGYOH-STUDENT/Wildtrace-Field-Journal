import { useEffect, useState } from "react";
import { CalendarDays, LoaderCircle, X } from "lucide-react";

const habitatOptions = [
  "Woodland",
  "Coast",
  "Grassland",
  "Wetland",
  "Urban",
  "Other",
];

function dateInputValue(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export default function ObservationEditor({ record, onSave, onClose, saving }) {
  const [values, setValues] = useState(() => ({
    commonName: record?.commonName ?? "",
    scientificName: record?.scientificName ?? "",
    habitat: record?.habitat ?? "Woodland",
    location: record?.location ?? "",
    dateObserved: dateInputValue(record?.dateObserved),
    count: record?.count ?? 1,
    confidence: record?.confidence ?? 3,
    notes: record?.notes ?? "",
  }));
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape" && !saving) onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, saving]);

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    setSaveError("");
  }

  async function submit(event) {
    event.preventDefault();
    setErrors({});
    setSaveError("");
    try {
      await onSave({
        ...values,
        count: Number(values.count),
        confidence: Number(values.confidence),
      });
    } catch (error) {
      setErrors(error.fields ?? {});
      setSaveError(error.message || "The field note could not be saved.");
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="editor-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
      >
        <header className="editor-header">
          <div>
            <span className="eyebrow">
              {record ? "ADD TO THE STORY" : "A MOMENT NOTICED"}
            </span>
            <h2 id="editor-title">
              {record ? "Edit field note" : "New field note"}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={17} />
          </button>
        </header>
        <form onSubmit={submit} noValidate>
          <div className="editor-fields">
            <label
              className={`field-block${errors.commonName ? " field-invalid" : ""}`}
            >
              <span>
                COMMON NAME <b>*</b>
              </span>
              <input
                autoFocus
                maxLength="70"
                value={values.commonName}
                onChange={(event) => update("commonName", event.target.value)}
                placeholder="e.g. European robin"
                aria-describedby={
                  errors.commonName ? "common-name-error" : undefined
                }
              />
              {errors.commonName && (
                <small id="common-name-error">{errors.commonName}</small>
              )}
            </label>
            <label
              className={`field-block${errors.scientificName ? " field-invalid" : ""}`}
            >
              <span>SCIENTIFIC NAME</span>
              <input
                maxLength="100"
                value={values.scientificName}
                onChange={(event) =>
                  update("scientificName", event.target.value)
                }
                placeholder="e.g. Erithacus rubecula"
              />
              {errors.scientificName && <small>{errors.scientificName}</small>}
            </label>
            <label
              className={`field-block${errors.habitat ? " field-invalid" : ""}`}
            >
              <span>
                HABITAT <b>*</b>
              </span>
              <select
                value={values.habitat}
                onChange={(event) => update("habitat", event.target.value)}
              >
                {habitatOptions.map((habitat) => (
                  <option key={habitat}>{habitat}</option>
                ))}
              </select>
              {errors.habitat && <small>{errors.habitat}</small>}
            </label>
            <label
              className={`field-block${errors.location ? " field-invalid" : ""}`}
            >
              <span>
                PLACE <b>*</b>
              </span>
              <input
                maxLength="100"
                value={values.location}
                onChange={(event) => update("location", event.target.value)}
                placeholder="e.g. garden wall, Clontarf"
              />
              {errors.location && <small>{errors.location}</small>}
            </label>
            <label
              className={`field-block${errors.dateObserved ? " field-invalid" : ""}`}
            >
              <span>
                DATE OBSERVED <b>*</b>
              </span>
              <span className="input-with-icon">
                <CalendarDays size={15} />
                <input
                  type="date"
                  value={values.dateObserved}
                  onChange={(event) =>
                    update("dateObserved", event.target.value)
                  }
                />
              </span>
              {errors.dateObserved && <small>{errors.dateObserved}</small>}
            </label>
            <label
              className={`field-block${errors.count ? " field-invalid" : ""}`}
            >
              <span>
                INDIVIDUALS COUNTED <b>*</b>
              </span>
              <input
                type="number"
                min="1"
                max="10000"
                step="1"
                value={values.count}
                onChange={(event) => update("count", event.target.value)}
              />
              {errors.count && <small>{errors.count}</small>}
            </label>
            <fieldset
              className={`field-block confidence-field${errors.confidence ? " field-invalid" : ""}`}
            >
              <legend>
                HOW CERTAIN ARE YOU? <b>*</b>
              </legend>
              <div className="confidence-options">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    type="button"
                    key={score}
                    className={
                      Number(values.confidence) === score
                        ? "confidence-choice selected"
                        : "confidence-choice"
                    }
                    onClick={() => update("confidence", score)}
                    aria-pressed={Number(values.confidence) === score}
                  >
                    <span>{score}</span>
                    <small>
                      {
                        [
                          "Guess",
                          "Likely",
                          "Fairly sure",
                          "Very sure",
                          "Certain",
                        ][score - 1]
                      }
                    </small>
                  </button>
                ))}
              </div>
              {errors.confidence && <small>{errors.confidence}</small>}
            </fieldset>
            <label
              className={`field-block field-wide${errors.notes ? " field-invalid" : ""}`}
            >
              <span>
                FIELD NOTES <em>OPTIONAL</em>
              </span>
              <textarea
                rows="3"
                maxLength="600"
                value={values.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="What did you notice? Weather, behaviour, colour, sound…"
              />
              <small className="character-count">
                {values.notes.length} / 600
              </small>
              {errors.notes && <small>{errors.notes}</small>}
            </label>
          </div>
          {saveError && (
            <div className="form-error" role="alert">
              {saveError}
            </div>
          )}
          <footer className="editor-footer">
            <span>
              <b>*</b> Required. Your confidence rating is your own best
              judgement.
            </span>
            <div>
              <button
                className="button button-secondary"
                type="button"
                onClick={onClose}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="button button-primary"
                type="submit"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <LoaderCircle className="spin" size={15} />
                    Saving…
                  </>
                ) : record ? (
                  "Save changes"
                ) : (
                  "Save field note"
                )}
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
