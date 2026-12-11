import { Leaf } from "lucide-react";

export default function StatePanel({ title, detail, children }) {
  return (
    <div className="state-panel">
      <span className="state-mark">
        <Leaf size={20} />
      </span>
      <h2>{title}</h2>
      <p>{detail}</p>
      {children}
    </div>
  );
}
