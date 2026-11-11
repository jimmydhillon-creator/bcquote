# BC Quote V89 — verified content corrections after external audit

Prepared November 5, 2026 from the V88 ZIP. **Complete site package; not deployed.**

The site files are at the ZIP root, matching the original package. Read `V89-AUDIT-FIXES.md` for the current audit corrections and `SEO-REVIEW-2026-11-05.md` for the original V87 findings. The V88 notes are superseded. `/downloads/roofing-quote-comparison.csv` is a new public homeowner worksheet.

## Deploy to the existing Netlify site

1. Keep a copy of the current production deployment and this ZIP.
2. Extract this ZIP and use your existing Netlify deployment workflow. The site uses clean URLs, Netlify Forms and server-side functions, so deploy `netlify.toml`, `_redirects`, `_headers`, the HTML/assets and `netlify/functions` together.
3. Use a Git-based or Netlify CLI deployment that builds/includes Functions. A simple static drag-and-drop upload does not build the included server-side Functions. Keep the existing site's environment variables and integration settings.
4. Preview before publishing. If you already use the Netlify CLI, run `netlify deploy --dir . --functions netlify/functions` from the extracted root for a draft deployment to the intended existing site. Publish through your normal workflow after checking the preview. Do not create a replacement site accidentally.
5. Verify a real test lead and its expected notifications through your usual production procedure after deploying. Automated local checks do not send real leads or SMS messages.

No new environment variables or dependencies were added. The original Netlify server-side function files are unchanged. Existing canonical page URLs and the one-contractor referral model were retained.

See `V89-VALIDATION.json` for V89 static verification; `VALIDATION-2026-11-05.json` is the historical V87 browser record. V89 did not undergo new rendered-browser or live lead-delivery tests. Search improvements require deployment and recrawling; this ZIP cannot guarantee rankings or clicks.
