import { useEffect, useState } from "react";
import AddAssetForm from "./AddAssetForm";
import AssetDetail from "./AssetDetail";

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const levelOf = (p) => (p >= 60 ? "urgent" : p >= 40 ? "schedule" : "monitor");

const LEVELS = {
  urgent: {
    label: "Urgent",
    edge: "border-l-signal-red",
    text: "text-signal-red",
    dot: "bg-signal-red",
  },
  schedule: {
    label: "Schedule",
    edge: "border-l-signal-amber",
    text: "text-signal-amber",
    dot: "bg-signal-amber",
  },
  monitor: {
    label: "Monitor",
    edge: "border-l-signal-green",
    text: "text-signal-green",
    dot: "bg-signal-green",
  },
};

// Ye weights backend ke scoring.js ke RISK_WEIGHTS se match hone chahiye
const PARTS = [
  { key: "condition", label: "Condition", weight: 0.5, color: "bg-ink" },
  { key: "age", label: "Age", weight: 0.3, color: "bg-steel" },
  {
    key: "overdue",
    label: "Overdue maintenance",
    weight: 0.2,
    color: "bg-mist",
  },
];

function RiskBar({ b }) {
  return (
    <div className="flex h-2.5 w-full max-w-55 overflow-hidden rounded-sm bg-line">
      {PARTS.map((p) => {
        const v = p.weight * b[p.key];
        return (
          <div
            key={p.key}
            className={p.color}
            style={{ width: `${(v / 5) * 100}%` }}
            title={`${p.label}: ${v.toFixed(2)}`}
          />
        );
      })}
    </div>
  );
}

function Dots({ n }) {
  return (
    <div className="flex gap-1" aria-label={`Criticality ${n} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-full ${i <= n ? "bg-ink" : "bg-line"}`}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);

  const loadAssets = () => {
    fetch(`${API}/assets/ranked`)
      .then((res) => res.json())
      .then((data) => setAssets(data))
      .catch(() =>
        setError(
          "Can't reach the server. Start the backend with npm run dev in the backend folder.",
        ),
      )
      .finally(() => setLoading(false));
  };

  useEffect(loadAssets, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ranked = assets.map((a, i) => ({
    ...a,
    rank: i + 1,
    level: levelOf(a.priority),
  }));
  const counts = {
    all: ranked.length,
    urgent: ranked.filter((a) => a.level === "urgent").length,
    schedule: ranked.filter((a) => a.level === "schedule").length,
    monitor: ranked.filter((a) => a.level === "monitor").length,
  };
  const visible =
    filter === "all" ? ranked : ranked.filter((a) => a.level === filter);
  const selected = ranked.find((a) => a._id === selectedId);

  const tabs = [
    { key: "all", label: "All assets" },
    { key: "urgent", label: "Urgent" },
    { key: "schedule", label: "Schedule" },
    { key: "monitor", label: "Monitor" },
  ];

  return (
    <div className="min-h-screen">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6 fill-signal-amber"
              aria-hidden="true"
            >
              <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
            </svg>
            <div>
              <h1 className="text-base font-semibold leading-tight">
                Asset Planner
              </h1>
              <p className="text-xs text-white/60">
                Substation maintenance priority register
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="rounded-md bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-mist focus:outline-none focus-visible:ring-2 focus-visible:ring-signal-amber"
          >
            Add asset
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {loading && <p className="text-ink/60">Loading assets…</p>}
        {error && <p className="text-signal-red">{error}</p>}

        {!loading && !error && (
          <>
            {/* Fleet status: ek bar me poori fleet ki haalat */}
            <section className="mb-6">
              <div className="mb-3 flex h-2 overflow-hidden rounded-full bg-line">
                {["urgent", "schedule", "monitor"].map((k) => (
                  <div
                    key={k}
                    className={LEVELS[k].dot}
                    style={{
                      width: `${counts.all ? (counts[k] / counts.all) * 100 : 0}%`,
                    }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-8 gap-y-2 border-b border-line">
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setFilter(t.key)}
                    className={`-mb-px flex items-baseline gap-2 border-b-2 pb-3 text-sm transition-colors ${
                      filter === t.key
                        ? "border-ink font-semibold text-ink"
                        : "border-transparent text-ink/60 hover:text-ink"
                    }`}
                  >
                    <span className="text-2xl font-semibold tabular-nums">
                      {counts[t.key]}
                    </span>
                    {t.label}
                  </button>
                ))}
              </div>
            </section>

            <div className="overflow-x-auto rounded-lg border border-line bg-white">
              <table className="w-full min-w-205 text-left text-sm">
                <thead className="border-b border-line text-xs text-ink/60">
                  <tr>
                    <th className="w-12 px-4 py-3 font-medium">Rank</th>
                    <th className="px-4 py-3 font-medium">Asset</th>
                    <th className="px-4 py-3 font-medium">Age</th>
                    <th className="px-4 py-3 font-medium">Criticality</th>
                    <th className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-3">
                        Why it ranks here
                        <span className="flex items-center gap-2 font-normal">
                          {PARTS.map((p) => (
                            <span
                              key={p.key}
                              className="flex items-center gap-1"
                            >
                              <span
                                className={`h-2 w-2 rounded-sm ${p.color}`}
                              />
                              {p.label.split(" ")[0]}
                            </span>
                          ))}
                        </span>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Priority
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((a) => {
                    const L = LEVELS[a.level];
                    return (
                      <tr
                        key={a._id}
                        onClick={() => setSelectedId(a._id)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && setSelectedId(a._id)
                        }
                        tabIndex={0}
                        className={`cursor-pointer border-b border-l-4 border-b-line last:border-b-0 ${L.edge} hover:bg-paper/60 focus:bg-paper/60 focus:outline-none`}
                      >
                        <td className="px-4 py-3 tabular-nums text-ink/50">
                          {a.rank}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{a.tag}</p>
                          <p className="text-xs capitalize text-ink/60">
                            {a.type}, {a.substation?.name}
                          </p>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {Math.round(a.breakdown.ageYears)} yrs
                        </td>
                        <td className="px-4 py-3">
                          <Dots n={a.criticality} />
                        </td>
                        <td className="px-4 py-3">
                          <RiskBar b={a.breakdown} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <p
                            className={`text-xl font-semibold leading-none tabular-nums ${L.text}`}
                          >
                            {a.priority}
                          </p>
                          <p className="mt-1 text-xs text-ink/60">{a.action}</p>
                        </td>
                      </tr>
                    );
                  })}
                  {visible.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-ink/60"
                      >
                        No assets in this group.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {open && (
        <div
          className="fixed inset-0 z-20 flex items-start justify-center overflow-y-auto p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-ink/50"
            onClick={() => setOpen(false)}
          />
          <div className="slide-in relative my-auto w-full max-w-2xl rounded-xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-line px-8 py-5">
              <div>
                <h2 className="text-lg font-semibold">Register a new asset</h2>
                <p className="text-sm text-ink/60">
                  It is scored and ranked as soon as you save.
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-sm text-ink/60 hover:text-ink"
              >
                Close
              </button>
            </div>
            <AddAssetForm
              onAdded={() => {
                loadAssets();
                setOpen(false);
              }}
              onCancel={() => setOpen(false)}
            />
          </div>
        </div>
      )}

      {selected && (
        <AssetDetail
          asset={selected}
          onClose={() => setSelectedId(null)}
          onChanged={loadAssets}
        />
      )}
    </div>
  );
}
