import { useEffect, useState } from "react";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api, { getMessage } from "../api.js";
import ConnectionAlert from "../components/ConnectionAlert.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ObservationCard from "../components/ObservationCard.jsx";
import ObservationEditor from "../components/ObservationEditor.jsx";
import ScreenHeading from "../components/ScreenHeading.jsx";
import StatePanel from "../components/StatePanel.jsx";

const pageSize = 8;
const habitatOptions = [
  "Woodland",
  "Coast",
  "Grassland",
  "Wetland",
  "Urban",
  "Other",
];

function quoteCell(value) {
  const text = String(value ?? "");
  const safe = /^[=+@-]/.test(text.trimStart()) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export default function ObservationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [habitat, setHabitat] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("newest");
  const [loadedRequest, setLoadedRequest] = useState("");
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [editorOpen, setEditorOpen] = useState(
    () => searchParams.get("new") === "1",
  );
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (searchParams.get("new") === "1") setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setActiveSearch(search.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [search]);

  const requestKey = JSON.stringify([
    activeSearch,
    habitat,
    from,
    to,
    sort,
    page,
    refreshKey,
  ]);
  const loading = loadedRequest !== requestKey;

  useEffect(() => {
    let current = true;
    api
      .get("/observations", {
        params: {
          search: activeSearch,
          habitat,
          from,
          to,
          sort,
          page,
          limit: pageSize,
        },
      })
      .then((response) => {
        if (!current) return;
        setError("");
        setItems(response.data.items);
        setTotal(response.data.total);
        setPages(response.data.pages);
      })
      .catch((requestError) => {
        if (current) setError(getMessage(requestError));
      })
      .finally(() => {
        if (current) setLoadedRequest(requestKey);
      });
    return () => {
      current = false;
    };
  }, [activeSearch, habitat, from, to, sort, page, refreshKey, requestKey]);

  const hasFilters = Boolean(
    search || habitat || from || to || sort !== "newest",
  );

  function resetFilters() {
    setSearch("");
    setActiveSearch("");
    setHabitat("");
    setFrom("");
    setTo("");
    setSort("newest");
    setPage(1);
  }

  function startNew() {
    setEditing(null);
    setEditorOpen(true);
  }

  async function saveRecord(values) {
    setSaving(true);
    try {
      if (editing) await api.put(`/observations/${editing._id}`, values);
      else await api.post("/observations", values);
      setEditorOpen(false);
      setEditing(null);
      setError("");
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      const error = new Error(getMessage(requestError));
      error.fields = requestError.response?.data?.errors ?? {};
      throw error;
    } finally {
      setSaving(false);
    }
  }

  async function removeRecord() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/observations/${pendingDelete._id}`);
      setPendingDelete(null);
      setError("");
      if (items.length === 1 && page > 1) setPage((current) => current - 1);
      else setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(getMessage(requestError));
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const params = {
        search: activeSearch,
        habitat,
        from,
        to,
        sort,
        page: 1,
        limit: 100,
      };
      const first = await api.get("/observations", { params });
      const records = [...first.data.items];
      for (let nextPage = 2; nextPage <= first.data.pages; nextPage += 1) {
        const response = await api.get("/observations", {
          params: { ...params, page: nextPage },
        });
        records.push(...response.data.items);
      }
      const columns = [
        "Common name",
        "Scientific name",
        "Habitat",
        "Place",
        "Date observed",
        "Individuals counted",
        "Confidence (1-5)",
        "Field notes",
      ];
      const rows = records.map((item) => [
        item.commonName,
        item.scientificName,
        item.habitat,
        item.location,
        new Date(item.dateObserved).toISOString().slice(0, 10),
        item.count,
        item.confidence,
        item.notes,
      ]);
      const csv = [columns, ...rows]
        .map((row) => row.map(quoteCell).join(","))
        .join(String.fromCharCode(13, 10));
      const url = URL.createObjectURL(
        new Blob([String.fromCharCode(0xfeff), csv], {
          type: "text/csv;charset=utf-8",
        }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `wildtrace-field-notes-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(getMessage(requestError));
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <ScreenHeading
        eyebrow="YOUR FIELD JOURNAL"
        title="Field log."
        description="Search, sort, and revisit the small things you stopped to notice."
        action={
          <button
            className="button button-primary"
            type="button"
            onClick={startNew}
          >
            <Plus size={16} />
            Add a field note
          </button>
        }
      />
      <ConnectionAlert message={error} />
      <section className="filter-panel">
        <div className="filter-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search species, place or notes…"
            aria-label="Search field notes"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
        <div className="filter-controls">
          <label className="filter-control">
            <Filter size={14} />
            <span className="sr-only">Filter by habitat</span>
            <select
              value={habitat}
              onChange={(event) => {
                setHabitat(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All habitats</option>
              {habitatOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="filter-control date-control">
            <span className="sr-only">From date</span>
            <input
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
              aria-label="From date"
            />
          </label>
          <span className="date-separator">to</span>
          <label className="filter-control date-control">
            <span className="sr-only">To date</span>
            <input
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
              aria-label="To date"
            />
          </label>
          <label className="filter-control sort-control">
            <ArrowDownUp size={14} />
            <span className="sr-only">Sort field notes</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="most">Most individuals</option>
              <option value="name">Species A–Z</option>
            </select>
          </label>
        </div>
        <div className="filter-summary">
          <span>
            <SlidersHorizontal size={13} />
            {loading
              ? "Updating field log…"
              : `${total.toLocaleString("en-IE")} ${total === 1 ? "field note" : "field notes"}${hasFilters ? " match your view" : " in your journal"}`}
          </span>
          <div>
            {hasFilters && (
              <button
                className="filter-reset"
                type="button"
                onClick={resetFilters}
              >
                Clear filters <X size={13} />
              </button>
            )}
            <button
              className="export-button"
              type="button"
              onClick={exportCsv}
              disabled={exporting || total === 0}
            >
              {exporting ? (
                "Preparing…"
              ) : (
                <>
                  <Download size={14} />
                  Export CSV
                </>
              )}
            </button>
          </div>
        </div>
      </section>
      {loading ? (
        <div className="loading-lines log-loading">
          <i />
          <i />
          <i />
          <i />
        </div>
      ) : items.length ? (
        <>
          <section className="observation-list" aria-label="Field notes">
            {items.map((item) => (
              <ObservationCard
                item={item}
                key={item._id}
                onEdit={(record) => {
                  setEditing(record);
                  setEditorOpen(true);
                }}
                onDelete={setPendingDelete}
              />
            ))}
          </section>
          <div className="pagination">
            <span>
              Showing {(page - 1) * pageSize + 1}–
              {Math.min(page * pageSize, total)} of {total}
            </span>
            <div>
              <button
                className="icon-button"
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="page-number">
                {page} <i>/</i> {pages}
              </span>
              <button
                className="icon-button"
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(pages, current + 1))
                }
                disabled={page >= pages}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="content-card log-empty">
          <StatePanel
            title={
              hasFilters
                ? "Nothing in this patch of the log."
                : "Your field log is ready."
            }
            detail={
              hasFilters
                ? "Try a broader search or clear a filter to see more notes."
                : "Start with a detail you might otherwise have forgotten."
            }
          >
            {hasFilters ? (
              <button
                className="button button-secondary"
                type="button"
                onClick={resetFilters}
              >
                Clear filters <X size={14} />
              </button>
            ) : (
              <button
                className="button button-primary"
                type="button"
                onClick={startNew}
              >
                <Plus size={15} />
                Add your first note
              </button>
            )}
          </StatePanel>
        </div>
      )}
      {editorOpen && (
        <ObservationEditor
          key={editing?._id ?? "new"}
          record={editing}
          onSave={saveRecord}
          onClose={() => {
            setEditorOpen(false);
            setEditing(null);
          }}
          saving={saving}
        />
      )}
      {pendingDelete && (
        <ConfirmDialog
          item={pendingDelete}
          onConfirm={removeRecord}
          onCancel={() => setPendingDelete(null)}
          deleting={deleting}
        />
      )}
    </>
  );
}
