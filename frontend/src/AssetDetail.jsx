import { useCallback, useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Segmented, Field } from "./AddAssetForm";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const KINDS = [
  { value: "inspection", label: "Inspection" },
  { value: "test", label: "Test" },
  { value: "repair", label: "Repair" },
  { value: "replacement", label: "Replacement" },
];
const SCALE = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }));

const input =
  "w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink";

const fmt = (d) =>
  new Date(d).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
const fmtFull = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const levelText = (p) =>
  p >= 60
    ? "text-signal-red"
    : p >= 40
      ? "text-signal-amber"
      : "text-signal-green";

const emptyRecord = {
  date: "",
  kind: "inspection",
  conditionAfter: 3,
  notes: "",
};

export default function AssetDetail({ asset, onClose, onChanged }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyRecord);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadRecords = useCallback(() => {
    fetch(`${API}/maintenance/${asset._id}`)
      .then((r) => r.json())
      .then(setRecords)
      .finally(() => setLoading(false));
  }, [asset._id]);

  useEffect(loadRecords, [loadRecords]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`${API}/maintenance/${asset._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Could not save the record.");
        return;
      }
      setForm(emptyRecord);
      loadRecords();
      onChanged(); // ranking dobara load hogi, kyunki last maintenance date badal sakti hai
    } catch {
      setError("Can't reach the server. Is the backend running?");
    } finally {
      setSaving(false);
    }
  };

  const b = asset.breakdown;
  const chartData = records
    .filter((r) => r.conditionAfter)
    .map((r) => ({
      label: fmt(r.date),
      condition: r.conditionAfter,
      kind: r.kind,
    }));

  const facts = [
    { label: "Condition score", value: `${b.condition} / 5` },
    { label: "Age score", value: `${b.age} / 5` },
    { label: "Overdue score", value: `${b.overdue} / 5` },
    { label: "Criticality", value: `${asset.criticality} / 5` },
    {
      label: "Since last maintenance",
      value: `${b.monthsSinceMaintenance} months`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-20 flex items-start justify-center overflow-y-auto p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
    >
      <div className="fixed inset-0 bg-ink/50" onClick={onClose} />
      <div className="slide-in relative my-auto w-full max-w-3xl rounded-xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-line px-8 py-5">
          <div>
            <h2 className="text-xl font-semibold">{asset.tag}</h2>
            <p className="text-sm capitalize text-ink/60">
              {asset.type}, {asset.substation?.name}, installed{" "}
              {fmtFull(asset.installDate)}
            </p>
          </div>
          <div className="flex items-start gap-6">
            <div className="text-right">
              <p
                className={`text-3xl font-semibold leading-none tabular-nums ${levelText(asset.priority)}`}
              >
                {asset.priority}
              </p>
              <p className="mt-1 text-xs text-ink/60">{asset.action}</p>
            </div>
            <button
              onClick={onClose}
              className="text-sm text-ink/60 hover:text-ink"
            >
              Close
            </button>
          </div>
        </div>

        {/* Score breakdown */}
        <dl className="grid grid-cols-2 border-b border-line sm:grid-cols-5">
          {facts.map((f) => (
            <div
              key={f.label}
              className="border-r border-line px-6 py-4 last:border-r-0"
            >
              <dt className="text-xs text-ink/60">{f.label}</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Chart */}
        <section className="border-b border-line px-8 py-6">
          <h3 className="text-sm font-semibold">Condition over time</h3>
          <p className="mb-4 text-xs text-ink/60">
            Higher on the chart means better condition. A falling line means the
            asset is degrading.
          </p>

          {loading ? (
            <p className="text-sm text-ink/60">Loading history…</p>
          ) : chartData.length < 2 ? (
            <p className="rounded-md bg-paper px-4 py-6 text-center text-sm text-ink/60">
              Add at least two records with a condition rating to see the trend.
            </p>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 8, right: 16, bottom: 0, left: -16 }}
                >
                  <CartesianGrid stroke="#d5dce5" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#14213d" }}
                  />
                  <YAxis
                    reversed
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fontSize: 12, fill: "#14213d" }}
                  />
                  <Tooltip
                    formatter={(v) => [`${v} (1 good, 5 poor)`, "Condition"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="condition"
                    stroke="#14213d"
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#c8372d", stroke: "#c8372d" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Records list */}
        <section className="border-b border-line px-8 py-6">
          <h3 className="mb-3 text-sm font-semibold">Maintenance history</h3>
          {records.length === 0 && !loading ? (
            <p className="text-sm text-ink/60">
              No records yet. Add the first one below.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {[...records].reverse().map((r) => (
                <li
                  key={r._id}
                  className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-medium capitalize">{r.kind}</span>
                    {r.notes && (
                      <span className="text-ink/60">, {r.notes}</span>
                    )}
                  </div>
                  <div className="shrink-0 text-right text-xs text-ink/60">
                    {fmtFull(r.date)}
                    {r.conditionAfter && (
                      <span className="ml-3 font-medium text-ink">
                        Condition {r.conditionAfter}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Add record */}
        <form onSubmit={submit} className="px-8 py-6">
          <h3 className="mb-4 text-sm font-semibold">Log maintenance</h3>
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field title="Date">
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setField("date", e.target.value)}
                  required
                  className={input}
                />
              </Field>
              <Field title="Type of work">
                <Segmented
                  name="kind"
                  value={form.kind}
                  options={KINDS}
                  onPick={setField}
                  label="Type of work"
                  grid="grid-cols-2 sm:grid-cols-4"
                />
              </Field>
            </div>

            <Field title="Condition after this work" hint="1 good, 5 poor">
              <Segmented
                name="conditionAfter"
                value={form.conditionAfter}
                options={SCALE}
                onPick={setField}
                label="Condition after"
              />
            </Field>

            <Field title="Notes" hint="Optional">
              <input
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
                className={input}
              />
            </Field>
          </div>

          {error && <p className="mt-4 text-sm text-signal-red">{error}</p>}

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-ink px-6 py-2.5 text-sm font-medium text-white hover:bg-ink/90 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
