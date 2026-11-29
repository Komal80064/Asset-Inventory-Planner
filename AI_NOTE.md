# AI use note

**Project:** Asset Inventory Planner, Rugged Monitoring take-home (Software track)
**Author:** `Komal`

## Summary

I used **Claude** (claude.ai chat) throughout this project. AI wrote the first drafts of most of the code and of the written documents. I chose the direction, ran every piece, tested it, rejected designs I did not like, debugged the deployment, and shipped it. The sections below say which is which, how I checked the output, and where I changed what the AI gave me.

## How I worked with it

I built the project one topic at a time, in this order: data model, seed data, scoring, API routes, ranked dashboard, add-asset form, asset detail with history chart, deployment, then the documents. After each step I ran the result, and when something broke or looked wrong I pasted the error or a screenshot back and asked for a fix.

## What AI produced and what I did

| Area | AI | Me |
|---|---|---|
| Choosing the build | Compared the three options against the time budget and recommended the Asset Inventory Planner | Decided to go with it |
| Research | Suggested search terms, found candidate sources, explained them in plain language | Read the T&D World article on transformer health indexes and decided which ideas went into the design |
| Data model and seed data | Wrote the Mongoose models and a seed script with deliberately varied assets | Set up the project, ran the seed, checked the data |
| Scoring model | Wrote `scoring.js` and proposed the weights and thresholds | Ran it on the seed data and compared the ranking with what the data was designed to show |
| Backend routes | Wrote the Express routes for assets, maintenance and substations | Ran and tested them locally and after deployment |
| Frontend | Wrote the React components and Tailwind styling | Reviewed in the browser, rejected designs, tested on a phone |
| Deployment | Gave the steps for Atlas, Render and Vercel | Did each step myself and fixed the errors that came up |
| README, research note, this note | Drafted them from the project and our conversation | Submitting them as my documentation |

## How I checked the AI's work

- **Ran everything.** Backend, seed and frontend locally, then again after deployment.
- **Compared the ranking with the seed design.** The seed includes a young asset in poor condition (TR-K-01) and an old asset in good condition (SG-K-01). The ranking placed them at 4 and 9 instead of sorting by age, and the top asset scored 88, matching the order the data was built to produce.
- **Tested input handling.** I added assets through the form, including a duplicate tag, and confirmed the API returns a readable error.
- **Tested on a phone.** This found a layout bug the AI had not caught.
- **Checked an assumption against a source.** The AI's first draft used a 35-year default asset life, which was a guess. After reading the T&D World article, which gives about 40 years as the usual manufacturer figure and a much wider real range, the default became 40.

## Where I overruled or changed the AI

1. **Module syntax.** The backend was first written with `require`. I asked for `import` and `export`, so it now uses ES modules.
2. **Styling.** The first frontend used plain CSS. I asked for Tailwind CSS and it was rewritten with it.
3. **Visual design.** The first dashboard looked like a beginner project to me. After my feedback it was redesigned around a ranked register with a bar showing why each asset ranks where it does.
4. **The add-asset form.** The first version was a side panel full of dropdowns. When I saw it running I changed my mind: the 1 to 5 dropdowns were hard to read at a glance. It became a centered dialog with grouped sections and one-tap rating buttons.
5. **Phone layout.** The four asset-type buttons did not fit on my phone. I asked for them to wrap two by two, and the buttons were reworked.
6. **Deployment errors.** The Render service crashed because the database connection string was not set in its environment. Later the live site could not reach the API because the API address was missing from the frontend build. I traced both from the error messages and fixed them in the hosting settings.
7. **Order of work.** I chose to finish deployment before adding more features, so there would be a working link whatever else happened.

## Where I do not fully trust the output

- **Weights and thresholds are assumptions.** The AI proposed them and I kept them. The sources I read explain what goes into a health index but not how to weight it. The README and research note say so.
- **One model for all asset types.** Gas-in-oil analysis applies to transformers, not to every asset type. I kept the same condition fields for all types for simplicity. This is a known limitation.
- **No automated tests.** My checks were manual.
- **AI can state wrong facts.** Where a number or standard matters, I treated it as something to verify in a source. That is why the app takes 1 to 5 ratings instead of using gas limits I could not confirm.