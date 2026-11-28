# Asset Inventory Planner

A web app that keeps an inventory of substation assets (transformers, breakers, switchgear, generators), scores each one on how urgently it needs attention, and shows **why** it ranks where it does.

Built as the take-home for Rugged Monitoring, Software (CS and AI) track, option 2: Asset Inventory Planner.

- **Live app:** https://asset-inventory-planner-navy.vercel.app
- **API:** `https://asset-inventory-planner.onrender.com/api`
- **Research note:** [RESEARCH_NOTE.md](./RESEARCH_NOTE.md)
- **AI use note:** [AI_NOTE.md](./AI_NOTE.md)

> The API runs on a free hosting plan and sleeps when idle. The first load after a quiet period can take up to a minute. Please wait and refresh once.

---

## What it does

| Requirement from the brief | Where it lives in the app |
|---|---|
| Inventory of substation assets with condition, age and maintenance history | Asset register on the home page, **Add asset** form, and a detail view per asset |
| Prioritized replacement / maintenance plan | Assets are ranked by a 0 to 100 priority score, each with a recommended action (Monitor, Schedule maintenance, Replace / urgent maintenance) |
| Reasoning behind the ranking | A stacked bar on every row splits the score into condition, age and overdue maintenance. The detail view shows the exact sub-scores. |
| History you can look back through | Detail view has a condition-over-time chart and a log of past inspections, tests and repairs. New records can be added there. |

Other things worth knowing:

- Filter the register by Urgent, Schedule or Monitor. The bar above the filters shows the split across the whole fleet.
- Adding a maintenance record updates the asset's last maintenance date, so its ranking changes immediately.
- Invalid input (a duplicate tag, a score outside 1 to 5, a missing date) is rejected by the API with a readable message.
- The layout works on phones. Wide tables scroll sideways instead of breaking the page.

---

## How the priority score works

Every asset gets a **health risk** (1 to 5) and a **criticality** (1 to 5). The priority is the two combined.

### 1. Condition (1 good, 5 poor)

Built from three sub-scores, following the key elements of a transformer health index (see research note):

```
condition = 0.40 x DGA + 0.25 x oil quality + 0.35 x electrical tests
```

- **DGA**: dissolved gases in the insulating oil
- **Oil quality**: moisture, acidity, breakdown voltage and similar tests
- **Electrical tests**: offline tests and inspections

### 2. Age (1 to 5)

```
age ratio     = age in years / (rated life x loading factor)
age score     = 1 + 4 x min(age ratio, 1)
```

Rated life defaults to 40 years. The loading factor shortens or extends it:

| Loading | Factor | Effective life at 40 years rated |
|---|---|---|
| High | 0.75 | 30 years |
| Normal | 1.00 | 40 years |
| Low | 1.25 | 50 years |

### 3. Overdue maintenance (1 to 5)

Scales linearly from 1 (just maintained) to 5 (72 months since last maintenance, which is twice the 36-month interval). An asset with no maintenance record gets 5.

### 4. Combine

```
health risk = 0.50 x condition + 0.30 x age + 0.20 x overdue
priority    = round( health risk x criticality / 25 x 100 )
```

Criticality is multiplied in rather than averaged. Two assets in the same condition are not equally urgent if one failing causes a bigger outage.

| Priority | Recommended action |
|---|---|
| 60 and above | Replace / urgent maintenance |
| 40 to 59 | Schedule maintenance |
| Below 40 | Monitor |

All weights and thresholds live in one file: [`backend/services/scoring.js`](./backend/services/scoring.js).

### Why not rank by age alone?

The seed data includes cases that an age-only ranking would get wrong. Scores depend on today's date, so these were taken on 28 November 2026:

| Asset | Age | Priority | Why |
|---|---|---|---|
| TR-K-01 | 14 years | 65, rank 4 | Young, but poor condition after heavy summer loading and a critical location |
| SG-K-01 | 41 years | 26, rank 9 | The oldest asset in the set, but in good condition and low criticality |

---

## Assumptions

The brief leaves many things open, so these are my own assumptions. None of the numbers below come from a utility standard.

- **Weights** (50/30/20 for risk, 40/25/35 for condition): the sources I read describe what goes into a health index but do not give weights. Real utilities set these from engineering judgement and fleet data.
- **Rated life of 40 years**: the source I used notes that manufacturers often quote about 40 years, while real end of life varies widely with loading and maintenance. 40 is a configurable default per asset.
- **Loading factors** (0.75, 1.0, 1.25): the source gives the direction (overloaded units age faster) but not numbers.
- **36-month maintenance interval**: the middle of the 18 to 72 month range of offline test intervals mentioned in the source.
- **Action thresholds** (60 and 40): simple cut-offs chosen to separate the groups.
- **Sub-scores are entered by hand** on a 1 to 5 scale (1 is good). In practice these would come from lab and field data.
- **Seed data is synthetic.** The three substations and twelve assets are made up for the demo.

## Design decisions and trade-offs

- **Maintenance history is its own collection**, not an array inside the asset. It can grow without limit and is queried on its own for the chart.
- **Scoring is computed on read**, not stored. Age and overdue time change every day, so a stored score would go stale. The cost is recomputing for every asset on each request, which is fine at this size.
- **One scoring module** with all constants at the top, so the model is easy to inspect and change.
- **Explainability over sophistication.** A weighted sum is simple, but anyone can see why an asset ranks where it does. A black-box model would not meet the brief's request for reasoning.
- **Tailwind CSS and Recharts** for fast, consistent UI work with no custom design system.

## Known limitations

- Sub-scores are manual 1 to 5 inputs. The next step would be to enter raw gas readings (ppm) and derive the score from published limits.
- Logging a maintenance record updates the last maintenance date but does not change the DGA, oil or test scores. In real life an inspection would also update those.
- No login or user roles.
- No automated tests yet.
- Edit and delete exist in the API but not in the UI.
- CORS currently allows all origins.
- The score model is a transparent heuristic, not a validated reliability model.

---

## Tech stack

- **Frontend:** React (Vite), Tailwind CSS, Recharts
- **Backend:** Node.js, Express, Mongoose (ES modules)
- **Database:** MongoDB (Atlas in production)
- **Hosting:** Vercel (frontend), Render (backend)

## Project structure

```
asset-planner/
├── README.md
├── RESEARCH_NOTE.md
├── AI_NOTE.md
├── backend/
│   ├── models/          Asset, Substation, MaintenanceRecord
│   ├── routes/          assets, maintenance, substations
│   ├── services/        scoring.js (the priority model)
│   ├── seed.js          demo data
│   └── server.js
└── frontend/
    └── src/             App, AddAssetForm, AssetDetail
```

## Run it locally

You need Node.js 20 or newer and a MongoDB connection string (a free Atlas cluster works, or a local MongoDB).

```bash
# 1. Backend
cd backend
npm install
```

Create `backend/.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/asset-planner
```

```bash
npm run seed     # loads 3 substations, 12 assets and sample history
npm run dev      # API on http://localhost:5000
```

```bash
# 2. Frontend (in a second terminal)
cd frontend
npm install
npm run dev      # app on http://localhost:5173
```

The frontend calls `http://localhost:5000/api` by default. To point it somewhere else, create `frontend/.env`:

```
VITE_API_URL=https://your-api-host/api
```

`npm run seed` wipes and recreates the demo data each time it runs.

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/assets/ranked` | All assets with priority, action and score breakdown, highest first |
| POST | `/api/assets` | Add an asset |
| PUT | `/api/assets/:id` | Edit an asset |
| DELETE | `/api/assets/:id` | Delete an asset and its history |
| GET | `/api/maintenance/:assetId` | History for one asset |
| POST | `/api/maintenance/:assetId` | Log a maintenance record |
| GET, POST | `/api/substations` | List or add substations |

## Deployment

- **Database:** MongoDB Atlas free cluster, seeded with `npm run seed`.
- **Backend:** Render web service, root directory `backend`, start command `npm start`, environment variable `MONGO_URI`.
- **Frontend:** Vercel project, root directory `frontend`, environment variable `VITE_API_URL` set to the Render API URL.

## Research and AI use

What I read, why I chose this design, and what I am unsure about is in [RESEARCH_NOTE.md](./RESEARCH_NOTE.md). Which parts were produced with AI help, how I checked them, and where I changed course is in [AI_NOTE.md](./AI_NOTE.md).