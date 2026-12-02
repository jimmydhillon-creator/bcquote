# BCQuote.ca

Source repository for BCQuote.ca, serving Greater Vancouver and the Fraser Valley.

Initial source snapshot: V89, November 5, 2026. Production is currently deployed separately on Netlify. Keep API credentials in Netlify environment variables, not in the repository.

## Deploy the renovation calculator release

The archive contains the complete static site at its root. No dependency installation or site build is required for the pages. Use the existing Netlify site and its repository or CLI deployment workflow so Netlify packages the functions and detects the lead forms. Keep its existing environment variables and integration settings.

From the extracted archive root, link to the existing site if necessary and create a draft deployment with `netlify deploy --dir . --functions netlify/functions`. Check the renovation calculator directory, the two calculators for roofing, the quote comparison tool, and redirects from the new `.html` paths. Promote the approved deploy through the existing Netlify workflow. Use an isolated recipient or a controlled owner-approved test before confirming real lead delivery in production.

The new tools do their calculations in the browser. The pricing tables show BC Quote’s planning assumptions and link to the published benchmarks used for each project. Review them periodically against current sources and actual written scope. The comparison saves to PDF through the browser’s print dialog. The tools require no API key or new environment variables.
