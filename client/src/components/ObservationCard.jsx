import { CalendarDays, MapPin, Pencil, Trash2 } from "lucide-react";

function dateLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not recorded";
  return date.toLocaleDateString("en-IE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ObservationCard({
  item,
  onEdit,
  onDelete,
  compact = false,
}) {
  const confidence = Number(item.confidence) || 0;

  return (
    <article
      className={`observation-card${compact ? " observation-card-compact" : ""}`}
    >
      <div className="observation-marker">
        <span />
      </div>
      <div className="observation-main">
        <div className="observation-overline">
          <span className="habitat-pill">{item.habitat}</span>
          <span className="observation-date">
            <CalendarDays size={13} />
            {dateLabel(item.dateObserved)}
          </span>
        </div>
        <h3>
          {item.commonName}
          <span className="observation-count">
            × {Number(item.count).toLocaleString("en-IE")}
          </span>
        </h3>
        <div className="observation-science">
          {item.scientificName || "Scientific name not recorded"}
        </div>
        <div className="observation-meta">
          <span>
            <MapPin size={13} />
            {item.location}
          </span>
          <span
            className="confidence"
            aria-label={`Confidence ${confidence} out of 5`}
          >
            <span>CONFIDENCE</span>
            <i>
              {[1, 2, 3, 4, 5].map((level) => (
                <b
                  key={level}
                  className={level <= confidence ? "filled" : ""}
                />
              ))}
            </i>
          </span>
        </div>
        {item.notes && <p className="observation-notes">{item.notes}</p>}
      </div>
      {!compact && (
        <div className="observation-actions">
          <button
            className="icon-button"
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.commonName}`}
            title="Edit note"
          >
            <Pencil size={15} />
          </button>
          <button
            className="icon-button icon-button-danger"
            type="button"
            onClick={() => onDelete(item)}
            aria-label={`Delete ${item.commonName}`}
            title="Delete note"
          >
            <Trash2 size={15} />
          </button>
        </div>
      )}
    </article>
  );
}
