const colors = [
  "bar-moss",
  "bar-ochre",
  "bar-blue",
  "bar-rose",
  "bar-sage",
  "bar-slate",
];

export default function HabitatBars({ items }) {
  const maximum = Math.max(1, ...items.map((item) => item.entries));
  if (!items.length)
    return (
      <div className="chart-empty">
        Your habitat mix will appear as notes are added.
      </div>
    );

  return (
    <div
      className="habitat-bars"
      role="list"
      aria-label="Observation entries by habitat"
    >
      {items.map((item, index) => (
        <div className="habitat-row" role="listitem" key={item._id}>
          <div className="habitat-row-label">
            <span>{item._id}</span>
            <strong>{item.entries}</strong>
          </div>
          <div className="habitat-track">
            <i
              className={colors[index % colors.length]}
              style={{
                width: `${Math.max(4, (item.entries / maximum) * 100)}%`,
              }}
            />
          </div>
          <div className="habitat-subline">
            {Number(item.individuals).toLocaleString("en-IE")}{" "}
            {item.individuals === 1 ? "individual" : "individuals"} recorded
          </div>
        </div>
      ))}
    </div>
  );
}
