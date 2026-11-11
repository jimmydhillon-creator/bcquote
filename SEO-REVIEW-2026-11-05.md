# BC Quote search review and changes

Prepared November 5, 2026 from the supplied V86 source ZIP, the supplied Google Search Console workbook, sampled live BCQuote.ca pages and the official sources linked below. This package has not been deployed.

## Why clicks are low

The clearest problem in the export is low search visibility at useful positions. From **August 27–November 2, 2026**, the daily totals show **8 clicks, 4,532 impressions and a 0.18% click-through rate**. The impression-weighted average of the daily positions is approximately **55.1**. Results appearing that far down generally attract few clicks. This is a ranking problem first; changing a button or meta description alone cannot solve it.

| Page | Clicks | Impressions | Average position |
| --- | ---: | ---: | ---: |
| Homepage | 3 | 59 | 16.02 |
| Roofing in Burnaby | 0 | 1,225 | 52.92 |
| Roofing | 1 | 508 | 61.45 |
| Home services in Burnaby | 0 | 428 | 72.06 |
| Roofing in Langley | 0 | 395 | 62.62 |
| Roofing in Abbotsford | 0 | 377 | 68.64 |
| WorkSafeBC homeowner guide | 2 | 311 | 20.47 |
| Compare roofing quotes guide | 0 | 32 | 18.47 |
| Roofing permits guide | 0 | 28 | 13.39 |

These page rows help prioritize work; do not add them together to reconstruct property totals, since Search Console uses different aggregation for page and property reports. Average position also combines different queries, devices and dates; it is not a fixed rank for every search.

This does **not** look like a clear recent traffic collapse. The first 28 days in the export had 1,318 impressions and 4 clicks; the latest 28 days had 2,546 impressions and 3 clicks. Exposure increased, but rankings remained weak. The dataset is small, so individual clicks create large percentage changes.

The query sheet reports zero clicks even though the property total has eight. Privacy filtering can omit clicked queries, so it is not possible to identify those eight clicks' search terms from this workbook. The export is a performance report, not an indexing, backlink or conversion audit.

## What the site inspection found

- **Malformed template copy in 123 guides.** Articles often pasted complete checklist sentences into lowercased sentence templates. For example, the roofing comparison article began “The practical decision turns on compare the roofing system…” Many guides repeated the same broad service advice rather than answering their specific title. This weakens usefulness and credibility; the export cannot prove its exact ranking impact.
- **Weak answers on useful topics.** The comparison guide lacked a real comparison framework. The permit guide lacked a municipal lookup table. These topics already had some visibility closer to page one, making them practical places to improve.
- **Limited differentiation on service pages.** Repeated project-brief and comparison sections added length without much extra help. Local service headings and search descriptions could explain the actual offer more clearly.
- **Real conversion defects.** Three local roofing pages linked to a missing `#quote` anchor. The Burnaby calculator had no working result-to-request handoff. General city forms did not preselect their known city. These affect visitors after a click; they do not explain Google's search click count.
- **No site-wide indexing block found in the sampled live pages.** The live homepage, roofing and about pages were reachable and declared index/follow. Robots allowed crawling. The sampled `.html` roofing URL redirected to its clean URL. The source already had canonical tags, a sitemap and explicit Netlify redirects, so those were retained. This is not a substitute for Search Console URL Inspection of every page.

## What changed in this package

1. Cleaned the 123 affected guides: replaced malformed opening sentences with their existing topic-specific checklist points, removed broken sentence suffixes, empty comparison headings and repetitive filler, and repaired the affected contents links. This is an editorial cleanup, not a claim that all guides have received a full specialist rewrite.
2. Rewrote the roofing comparison guide with ten concrete scope checks, an example of mismatched proposals and a downloadable CSV worksheet at `/downloads/roofing-quote-comparison.csv`.
3. Rewrote the roofing permit guide with official starting points for Burnaby, Vancouver, Surrey, Abbotsford, Langley City and the Township of Langley, plus structural-scope and strata questions. Linked official pages were reviewed on November 5.
4. Rewrote the roof replacement cost guide with transparent examples derived from the existing calculator. Historical claims of market-price calibration were replaced by an explanation of BC Quote's own budgeting assumptions. Calculator pricing factors were preserved; the examples are not verified market averages or actual contractor offers.
5. Improved the WorkSafeBC guide with a direct clearance-letter workflow and official links. Preserved the distinction between hiring an independent business and employing a worker.
6. Clarified service and local roofing headings, selected titles/descriptions, the homepage offer and Burnaby renovation guidance. Kept the existing one-contractor referral model explicit.
7. Added direct Services, Areas and Guides links in the main navigation. Preselected known cities while keeping Langley City and Township separate choices.
8. Fixed the Burnaby calculator handoff, including city handling, service need, result confirmation and static estimator metadata fields for Netlify forms. Used a new `roofing-estimator-v87.js` filename to avoid reusing the old cached script.
9. Fixed the three missing local request anchors. Preserved existing public page URLs, lead form names/actions and server-side dispatch functions. Updated article schema, visible editorial dates and sitemap dates for edited pages.
10. Loaded the existing calculator stylesheet on the Burnaby roofing page, fixed form/grid overflow at narrow phone widths, and made its trust-label text readable against the light hero background.

## What still affects results

The site competes with established local contractors and directories for commercial searches. Better copy is one part of that competition. This review cannot establish the domain's backlink strength, contractor capacity, business history or conversion rate from the supplied data.

The next useful owner-supplied additions are verifiable business/operator details, an accurate account of contractor coverage and real local project examples or reviews used with permission. None were invented for this package. General local copy cannot replace those facts.

## Deploy and measure

Use the existing Netlify site and keep its environment variables, Forms settings, notification configuration and function integrations. See `READ-ME-FIRST.md` for packaging and deployment notes.

After deployment, confirm the homepage, `/roofing`, `/roofing-burnaby`, the three rewritten guides, calculator handoff and form success pages. Test actual lead delivery through the existing Netlify workflow using your normal procedure; local validation cannot establish production SMS/email delivery.

In Search Console, inspect the priority pages and confirm Google's chosen canonical. Submit or re-submit `https://bcquote.ca/sitemap.xml` if needed. Keep the existing URLs and allow time for recrawling.

Compare settled 28-day periods after Google has recrawled the changes. Track impressions and position first, then clicks and actual qualified requests. Review the roofing city pages and updated guides separately. There is no guaranteed ranking increase or fixed date for search traffic to improve.

## Official references

- [WorkSafeBC: Homeowners](https://www.worksafebc.com/en/insurance/need-coverage/who-needs-coverage/homeowners)
- [WorkSafeBC: Get a clearance letter](https://www.worksafebc.com/en/insurance/why-clearance-letter/get-clearance-letter)
- [Burnaby: Home Improvement Permits](https://www.burnaby.ca/services-and-payments/development-permits-construction/home-improvement-permits)
- [Vancouver: When you need a permit](https://vancouver.ca/home-property-development/when-you-need-a-permit.aspx)
- [Surrey: Residential Building Permits](https://www.surrey.ca/renovating-building-development/building/residential-building/residential-building-permits)
- [Abbotsford: Building Permits](https://www.abbotsford.ca/buildingpermits)
- [Langley City: Building Permits and Licensing](https://www.langleycity.ca/contact-us/building-permits-and-licensing)
- [Township of Langley: Residential Building Permits](https://www.tol.ca/en/building-development/residential-building-permits.aspx)
