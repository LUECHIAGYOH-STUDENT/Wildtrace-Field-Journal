import { ArrowUpRight } from "lucide-react";

export default function MetricTile({
  label,
  value,
  detail,
  icon: Icon,
  tone = "moss",
}) {
  return (
    <article className={`metric-tile tone-${tone}`}>
      <div className="metric-topline">
        <span>{label}</span>
        <span className="metric-icon">
          <Icon size={18} strokeWidth={1.8} />
        </span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-detail">
        {detail}
        <ArrowUpRight size={14} />
      </div>
    </article>
  );
}
