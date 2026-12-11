import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Bird,
  Footprints,
  Gauge,
  Leaf,
  TrendingUp,
} from "lucide-react";
import api, { getMessage } from "../api.js";
import ConnectionAlert from "../components/ConnectionAlert.jsx";
import HabitatBars from "../components/HabitatBars.jsx";
import MetricTile from "../components/MetricTile.jsx";
import ScreenHeading from "../components/ScreenHeading.jsx";
import StatePanel from "../components/StatePanel.jsx";

function recentMonths() {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setHours(12, 0, 0, 0);
    date.setMonth(date.getMonth() - 5 + index);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: date.toLocaleDateString("en-IE", { month: "short" }),
    };
  });
}

export default function InsightsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const months = useMemo(() => recentMonths(), []);

  useEffect(() => {
    let current = true;
    api
      .get("/insights")
      .then((response) => {
        if (current) setData(response.data);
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

  const summary = data?.summary ?? {
    entries: 0,
    individuals: 0,
    species: 0,
    confidence: 0,
  };
  const monthValues = months.map((month) => ({
    ...month,
    entries:
      data?.monthly?.find((item) => item._id === month.key)?.entries ?? 0,
  }));
  const maxMonth = Math.max(1, ...monthValues.map((month) => month.entries));

  return (
    <>
      <ScreenHeading
        eyebrow="PATTERNS IN YOUR OWN NOTES"
        title="Look a little closer."
        description="A few gentle summaries of what you've recorded so far."
      />
      <ConnectionAlert message={error} />
      <section className="metric-grid insight-metrics">
        <MetricTile
          label="FIELD NOTES"
          value={
            loading ? "—" : Number(summary.entries).toLocaleString("en-IE")
          }
          detail="Individual records saved"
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
          detail="As entered in each note"
          icon={Leaf}
          tone="blue"
        />
        <MetricTile
          label="AVERAGE CONFIDENCE"
          value={loading ? "—" : `${Number(summary.confidence).toFixed(1)} / 5`}
          detail="Your own identification rating"
          icon={Gauge}
          tone="rose"
        />
      </section>
      <div className="insight-grid">
        <section className="content-card chart-card">
          <div className="section-title-row">
            <div>
              <span className="eyebrow">WHERE YOU'VE BEEN LOOKING</span>
              <h2>Habitat balance</h2>
            </div>
            <span className="chart-icon">
              <BarChart3 size={17} />
            </span>
          </div>
          <p className="card-intro">
            Each bar is the number of saved notes in a habitat.
          </p>
          {loading ? (
            <div className="loading-lines">
              <i />
              <i />
              <i />
            </div>
          ) : (
            <HabitatBars items={data?.habitats ?? []} />
          )}
        </section>
        <section className="content-card trend-card">
          <div className="section-title-row">
            <div>
              <span className="eyebrow">A LITTLE OVER TIME</span>
              <h2>Monthly rhythm</h2>
            </div>
            <span className="chart-icon">
              <TrendingUp size={17} />
            </span>
          </div>
          <p className="card-intro">
            Notes by observation date, over the last six months.
          </p>
          {!loading && summary.entries === 0 ? (
            <StatePanel
              title="Your timeline starts here."
              detail="Add a few notes and the months will begin to tell their story."
            />
          ) : (
            <div
              className="month-chart"
              role="img"
              aria-label="Monthly field note counts for the last six months"
            >
              {monthValues.map((month) => (
                <div className="month-column" key={month.key}>
                  <span className="month-count">{month.entries || ""}</span>
                  <div className="month-track">
                    <i
                      style={{
                        height: `${Math.max(month.entries ? 8 : 0, (month.entries / maxMonth) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="month-label">{month.label}</span>
                </div>
              ))}
            </div>
          )}
          <div className="chart-footnote">
            Counts are based on saved notes; months with no notes remain
            visible.
          </div>
        </section>
      </div>
      <section className="content-card species-card">
        <div className="section-title-row">
          <div>
            <span className="eyebrow">MOST OFTEN IN YOUR NOTES</span>
            <h2>Frequent encounters</h2>
          </div>
          <span className="chart-icon">
            <Bird size={17} />
          </span>
        </div>
        <p className="card-intro">
          Ranked by the individual counts entered in your notes — not by
          ecological rarity.
        </p>
        {loading ? (
          <div className="loading-lines">
            <i />
            <i />
            <i />
          </div>
        ) : data?.frequentSpecies?.length ? (
          <div className="species-table">
            <div className="species-table-heading">
              <span>SPECIES</span>
              <span>FIELD NOTES</span>
              <span>INDIVIDUALS</span>
            </div>
            {data.frequentSpecies.map((item, index) => (
              <div
                className="species-row"
                key={`${item.commonName}-${item.scientificName}`}
              >
                <span className="species-name">
                  <i>{String(index + 1).padStart(2, "0")}</i>
                  <span>
                    <strong>{item.commonName}</strong>
                    <small>
                      {item.scientificName || "Scientific name not recorded"}
                    </small>
                  </span>
                </span>
                <span>{item.entries}</span>
                <span>
                  <strong>
                    {Number(item.individuals).toLocaleString("en-IE")}
                  </strong>
                </span>
              </div>
            ))}
          </div>
        ) : (
          <StatePanel
            title="No species to compare yet."
            detail="The most frequently recorded species will show here after your first note."
          />
        )}
      </section>
      <section className="fieldnote-callout">
        <span className="callout-icon">
          <TrendingUp size={17} />
        </span>
        <div>
          <strong>Small sample, honest story.</strong>
          <p>
            These summaries describe only the notes you've entered.
            Identification confidence and counts are personal observations, not
            verified surveys.
          </p>
        </div>
      </section>
    </>
  );
}
