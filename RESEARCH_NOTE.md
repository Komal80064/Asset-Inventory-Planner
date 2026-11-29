# Research note: how utilities rank assets for maintenance

**Project:** Asset Inventory Planner, Rugged Monitoring take-home (Software track)
**Author:** `Komal`

## 1. The question I set out to answer

The brief asked me to find out how utilities actually do this, so I focused on three questions:

1. How do utilities measure the health of an asset?
2. How do they decide which asset gets maintenance or replacement first?
3. Which inputs does that decision use?

I started with power transformers because they are the most documented asset type and one of the most expensive to lose.

## 2. What I read

| # | Source | What I used it for |
|---|---|---|
| 1 | Mark Goff (retired TVA engineering manager), *Building a Transformer Health Index*, T&D World, part 1 of 3. https://www.tdworld.com/test-and-measurement/building-transformer-health-index | Main source. Read in full. It shaped the data model and the scoring. |
| 2 | *Review of transformer health index approaches*, MDPI Electronics, 2023, vol. 12, issue 11. https://www.mdpi.com/2079-9292/12/11/2407 | Read the abstract and introduction. Used to confirm that weighted scoring is a common approach, next to more advanced methods. |
| 3 | *Exploitation Perspective Index as a Support of the Management of the Transformer Fleet*, PMC. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10647818/ | Skimmed. Used for the idea of treating health and criticality as separate things when prioritizing. |

## 3. What I learned

**A health index turns many measurements into one number per asset.**
Goff describes a transformer health index (THI) built from key elements that are obtainable, meaningful and routinely collected for every transformer. Each element is scored against industry guidelines, the element scores are combined into one index, and then the whole fleet is ranked. Crews and engineers look first at the lowest scores.

**He names four key elements:**

1. **Dissolved gas analysis (DGA).** Electrical or thermal stress breaks down the insulating oil and paper and releases gases that dissolve in the oil. Which gases appear, and how much, points to the kind of fault. A sample can be taken while the transformer stays in service. Sampling is annual on much of the transmission grid and more frequent for heavily loaded plant transformers.
2. **Oil quality.** Routine tests such as moisture, breakdown voltage, acidity and power factor, usually checked yearly.
3. **Age.** Treated as a degradation curve for the insulation, mainly the paper around the windings.
4. **Electrical tests and inspections.** Offline tests during outages, at intervals he gives as roughly 18 to 72 months, plus online inspections from walk-arounds to infrared surveys.

**Age is not a fixed number.**
Manufacturers often quote about 40 years, but he notes that real end of life ranges from about 15 to 100 years depending on the utility. Heat, moisture and oxygen drive paper aging. A transformer that is often overloaded will not reach 40 years, while one that usually runs at half load or less can last past 80. So age needs to be read together with loading.

**The index exists to support decisions, not just to describe condition.**
Once assets are ranked, engineers can scope work on the worst sub-components, and asset managers can put a comparable forecast into a three to ten year budget plan. The index is a common language between technical staff and management.

**Utilities also separate "how bad is it" from "how much does it matter".**
This is the idea I took from source 3. An asset in poor shape that feeds little load is not the same priority as one in the same shape that feeds a lot.

## 4. How the research shaped the design

| What I learned | What I built |
|---|---|
| A health index combines condition elements and ranks the fleet | One priority score per asset, and a register ranked highest first |
| DGA, oil quality and electrical tests are separate elements | Three separate condition sub-scores, combined by weight |
| Age depends on loading, and 40 years is only a typical figure | Rated life defaults to 40 years and is adjusted by a loading factor (high, normal, low) |
| Tests happen on a schedule of roughly 18 to 72 months | An "overdue maintenance" component, based on a 36-month interval |
| Management needs to understand the ranking | A bar on every row that splits the score into condition, age and overdue, plus a detail view |
| Maintenance history matters for judging trend | A separate maintenance record collection, with a condition-over-time chart |
| Health and consequence are different questions | Criticality is multiplied into the score instead of averaged into it |

## 5. What I could not find, and what I assumed

- **Weights.** Part 1 of Goff's series explains the elements but not how to weight them. Parts 2 and 3 cover collecting sub-components and presenting the index, and I have not read them. My weights (50% condition, 30% age, 20% overdue, and 40/25/35 inside condition) are my own judgement. I chose condition as the largest share because it reflects the asset's actual state, while age is only a proxy.
- **Loading factors.** The article gives the direction (overload shortens life, light load extends it) but no formula. The factors 0.75, 1.0 and 1.25 are mine.
- **Scoring from raw data.** Real DGA scoring uses gas concentrations in ppm against published limits. I did not have a verified source for those limits and chose not to guess numbers, so sub-scores in my app are entered as 1 to 5 ratings.
- **Other asset types.** The article is about transformers. I reused the same three condition fields (DGA, oil, tests) for breakers, switchgear and generators to keep one consistent model. In reality gas-in-oil analysis does not apply to every asset type, and each type has its own condition indicators. This is a simplification and it is the first thing I would revisit.
- **Seed data.** The substations and assets in the demo are invented.

## 6. What I would do next

1. Accept raw gas readings and derive the DGA sub-score from a published standard, after checking its limits myself.
2. Feed condition trend into the score, so an asset that is degrading quickly ranks above one that is stable at the same score.
3. Give each asset type its own condition indicators.
4. Calibrate weights against real failure and maintenance data instead of judgement.