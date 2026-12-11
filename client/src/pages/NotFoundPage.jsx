import { Link } from "react-router-dom";
import { ArrowLeft, Leaf } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section className="not-found">
      <span className="not-found-mark">
        <Leaf size={21} />
      </span>
      <span className="eyebrow">A QUIET DETOUR</span>
      <h1>This page isn't in the field log.</h1>
      <p>The path might have changed. Your observations are still here.</p>
      <Link to="/" className="button button-primary">
        <ArrowLeft size={15} />
        Back to overview
      </Link>
    </section>
  );
}
