import { useEffect, useState } from "react";
import {
  ArrowRight,
  Binoculars,
  Bird,
  CirclePlus,
  Footprints,
  Leaf,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import api, { getMessage } from "../api.js";
import ConnectionAlert from "../components/ConnectionAlert.jsx";
import HabitatBars from "../components/HabitatBars.jsx";
import MetricTile from "../components/MetricTile.jsx";
import ObservationCard from "../components/ObservationCard.jsx";
import ScreenHeading from "../components/ScreenHeading.jsx";
import StatePanel from "../components/StatePanel.jsx";

export default function DashboardPage() {
  const [insights, setInsights] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    Promise.all([
      api.get("/insights"),
      api.get("/observations", {
        params: { page: 1, limit: 4, sort: "newest" },
      }),
    ])
      .then(([insightResponse, recordResponse]) => {
        if (!current) return;
        setInsights(insightResponse.data);
        setRecent(recordResponse.data.items);
      })
      .catch((requestError) => {
        if (current) setError(getMessage(requestError));
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, []);

  const summary = insights?.summary ?? {
    entries: 0,
    individuals: 0,
    species: 0,
  };

  return (
    <>
      <ScreenHeading
        eyebrow="A JOURNAL FOR YOUR LOCAL PATCH"
        title="Notice what's here."
        description="A small record of the living world, one ordinary encounter at a time."
        action={
          <Link className="button button-primary" to="/observations?new=1">
            <CirclePlus size={16} />
            New field note
          </Link>
        }
      />
      <ConnectionAlert message={error} />
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="welcome-kicker">
            <Sparkles size={14} /> THE VALUE IS IN THE NOTICING
          </span>
          <h2>
            Every sighting
            <br />
            adds a little context.
          </h2>
          <p>
            Keep a field log, then let the patterns in your own notes come into
            view.
          </p>
          <Link className="welcome-link" to="/insights">
            Explore your field patterns <ArrowRight size={15} />
          </Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="sun-disc" />
          <div className="hill hill-back" />
          <div className="hill hill-front" />
          <div className="art-stem">
            <i />
            <i />
            <i />
          </div>
          <div className="art-caption">
            FIELD NOTE
            <br />
            <b>NO. 001</b>
          </div>
        </div>
      </section>
      <section className="metric-grid" aria-label="Field journal summary">
        <MetricTile
          label="FIELD NOTES"
          value={
            loading ? "—" : Number(summary.entries).toLocaleString("en-IE")
          }
          detail="Your encounters recorded"
          icon={Footprints}
          tone="moss"
        />
        <MetricTile
          label="SPECIES NOTED"
          value={
            loading ? "—" : Number(summary.species).toLocaleString("en-IE")
          }
          detail="Distinct common names"
          icon={Bird}
          tone="ochre"
        />
        <MetricTile
          label="INDIVIDUALS COUNTED"
          value={
            loading ? "—" : Number(summary.individuals).toLocaleString("en-IE")
          }
          detail="Across all field notes"
          icon={Binoculars}
          tone="blue"
        />
      </section>
      <div className="dashboard-lower">
        <section className="content-card habitat-card">
          <div className="section-title-row">
            <div>
              <span className="eyebrow">WHERE YOUR NOTES GATHER</span>
              <h2>Habitats in your log</h2>
            </div>
            <Link to="/insights" className="text-link">
              All insights <ArrowRight size={14} />
            </Link>
          </div>
          <p className="card-intro">
            A count of field notes by habitat, not a measure of wildlife
            population.
          </p>
          {loading ? (
            <div className="loading-lines">
              <i />
              <i />
              <i />
            </div>
          ) : (
            <HabitatBars items={insights?.habitats ?? []} />
          )}
        </section>
        <section className="content-card recent-card">
          <div className="section-title-row">
            <div>
              <span className="eyebrow">THE LATEST ENCOUNTERS</span>
              <h2>Recently in the field</h2>
            </div>
            <Link to="/observations" className="text-link">
              Open field log <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="loading-lines">
              <i />
              <i />
              <i />
            </div>
          ) : recent.length ? (
            <div className="recent-list">
              {recent.map((item) => (
                <ObservationCard item={item} compact key={item._id} />
              ))}
            </div>
          ) : (
            <StatePanel
              title="Start with one small thing."
              detail="A bird on the fence, a wildflower by the path — it all counts."
            >
              <Link
                to="/observations?new=1"
                className="button button-secondary"
              >
                Add your first note <ArrowRight size={14} />
              </Link>
            </StatePanel>
          )}
        </section>
      </div>
      <section className="fieldnote-callout">
        <span className="callout-icon">
          <LeafIcon />
        </span>
        <div>
          <strong>Counts are notes, not a census.</strong>
          <p>
            This journal helps you notice your own patch over time. It doesn't
            estimate wildlife populations.
          </p>
        </div>
      </section>
    </>
  );
}

function LeafIcon() {
  return <Leaf size={17} strokeWidth={1.8} />;
}
