import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const empty = {
  tag: "",
  type: "transformer",
  substation: "",
  installDate: "",
  loadingLevel: "normal",
  dgaScore: 3,
  oilScore: 3,
  testScore: 3,
  criticality: 3,
  lastMaintenanceDate: "",
};

const input =
  "w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink";

const SCALE = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }));

const TYPES = [
  { value: "transformer", label: "Transformer" },
  { value: "breaker", label: "Breaker" },
  { value: "switchgear", label: "Switchgear" },
  { value: "generator", label: "Generator" },
];

const LOADING = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
];

function Section({ title, children }) {
  return (
    <section className="border-b border-line px-8 py-6">
      <h3 className="mb-4 text-sm font-semibold">{title}</h3>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Field({ title, hint, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{title}</span>
        {hint && <span className="text-xs text-ink/60">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function Segmented({ name, value, options, onPick, label, grid }) {
  // grid prop na ho to saare options ek hi line me barabar baant do
  const layout = grid
    ? { className: `grid gap-2 ${grid}` }
    : {
        className: "grid gap-2",
        style: {
          gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
        },
      };

  return (
    <div role="radiogroup" aria-label={label} {...layout}>
      {options.map((o) => {
        const active = String(value) === String(o.value);
        return (
          <button
            type="button"
            key={o.value}
            role="radio"
            aria-checked={active}
            onClick={() => onPick(name, o.value)}
            className={`rounded-md border px-3 py-2 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1 ${
              active
                ? "border-ink bg-ink font-medium text-white"
                : "border-line bg-white text-ink hover:bg-paper"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Rating({
  title,
  hint,
  name,
  value,
  onPick,
  low = "Good",
  high = "Poor",
}) {
  return (
    <Field title={title} hint={hint}>
      <Segmented
        name={name}
        value={value}
        options={SCALE}
        onPick={onPick}
        label={title}
      />
      <div className="mt-1 flex justify-between text-xs text-ink/50">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </Field>
  );
}

export default function AddAssetForm({ onAdded, onCancel }) {
  const [substations, setSubstations] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API}/substations`)
      .then((r) => r.json())
      .then(setSubstations)
      .catch(() => setError("Can't load substations. Is the backend running?"));
  }, []);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const change = (e) => setField(e.target.name, e.target.value);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const body = { ...form };
    if (!body.lastMaintenanceDate) delete body.lastMaintenanceDate;

    try {
      const res = await fetch(`${API}/assets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Could not save the asset.");
        return;
      }

      setForm(empty);
      onAdded();
    } catch {
      setError("Can't reach the server. Is the backend running?");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <Section title="Identity">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field title="Asset tag" hint="For example TR-H-04">
            <input
              name="tag"
              value={form.tag}
              onChange={change}
              required
              className={input}
            />
          </Field>
          <Field title="Substation">
            <select
              name="substation"
              value={form.substation}
              onChange={change}
              required
              className={input}
            >
              <option value="">Select a substation</option>
              {substations.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field title="Type">
          <Segmented
            name="type"
            value={form.type}
            options={TYPES}
            onPick={setField}
            label="Type"
            grid="grid-cols-2 sm:grid-cols-4"
          />
        </Field>

        <Field title="Install date">
          <input
            type="date"
            name="installDate"
            value={form.installDate}
            onChange={change}
            required
            className={input}
          />
        </Field>
      </Section>

      <Section title="Health checks">
        <Rating
          title="Dissolved gas (DGA)"
          hint="Gases dissolved in the oil"
          name="dgaScore"
          value={form.dgaScore}
          onPick={setField}
        />
        <Rating
          title="Oil quality"
          hint="Moisture, acidity, breakdown voltage"
          name="oilScore"
          value={form.oilScore}
          onPick={setField}
        />
        <Rating
          title="Electrical tests"
          hint="Offline tests and inspections"
          name="testScore"
          value={form.testScore}
          onPick={setField}
        />
        <Field title="Loading" hint="High loading shortens expected life">
          <Segmented
            name="loadingLevel"
            value={form.loadingLevel}
            options={LOADING}
            onPick={setField}
            label="Loading"
          />
        </Field>
      </Section>

      <Section title="Importance and upkeep">
        <Rating
          title="Criticality"
          hint="How bad is an outage of this asset"
          name="criticality"
          value={form.criticality}
          onPick={setField}
          low="Low impact"
          high="High impact"
        />
        <Field title="Last maintenance" hint="Leave empty if never maintained">
          <input
            type="date"
            name="lastMaintenanceDate"
            value={form.lastMaintenanceDate}
            onChange={change}
            className={input}
          />
        </Field>
      </Section>

      <div className="px-8 py-5">
        {error && <p className="mb-4 text-sm text-signal-red">{error}</p>}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-line px-5 py-2.5 text-sm font-medium hover:bg-paper"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-ink px-6 py-2.5 text-sm font-medium text-white hover:bg-ink/90 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save asset"}
          </button>
        </div>
      </div>
    </form>
  );
}
