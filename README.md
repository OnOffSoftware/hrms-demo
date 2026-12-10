# OnOff.Software HRMS — product demo website

A standalone static marketing and product-preview site for the OnOff.Software HRMS.
Plain HTML, CSS and JavaScript. No framework, no build step, no backend.

## Files

```
index.html      The one page: marketing sections, the demo shell and ten mock screens
favicon.svg     Typographic mark used as the browser icon
css/tokens.css  Design tokens, reset, type, wordmark, buttons, chips, focus, motion baseline
css/site.css    Marketing page styles
css/app.css     The embedded product demo, scoped under .appdemo
js/data.js      Deterministic sample data (window.ONOFF_DEMO_DATA)
js/app.js       Site behaviour, demo navigation and screen renderers
```

## Run it

From this folder:

```powershell
npx http-server . -p 8080 -c-1
# or
python -m http.server 8080
```

Then open http://localhost:8080/. The site also works when `index.html` is opened
directly from disk: scripts are classic deferred scripts, data is embedded, and
there is no `fetch()`.

## Deploy it

Copy this folder to any static host, at the root or in a subfolder. All asset paths
are relative. Fonts load from Google Fonts; offline, the site falls back to Georgia
and Arial.

## Editing the sample data

All figures, people, leave requests, payroll runs and gate descriptions live in
`js/data.js` under `window.ONOFF_DEMO_DATA`. Keep the invariants noted at the top of
that file: today's attendance sums to the headcount, departmental totals sum to the
headcount, payroll gross minus deductions equals net, and the payslip arithmetic
matches the payroll summary.

Do not introduce randomness or current-time values. The demo is pinned to
Thursday 10 December 2026, 09:42 IST so reloads always show the same figures.

## Guardrails

- Kovai Textiles Pvt Ltd and every person in the data are fictional sample data.
- The preview is read-only: no form submits, no persistence, no backend calls.
- Every in-scope product module is represented. The separate accounting suite is
  out of scope and is not shown; the retired counter mock is not part of this site.
- The preview uses no customer claims, logos, prices, phone numbers or email addresses.
- Marketing copy uses "attendance", "payslip", "leave", "salary slab",
  "establishment" and "regularization". The app's internal `/attendence` route
  spelling is never exposed.

## Notes

- The site is intentionally light-only. The product's dark mode is described as a
  feature in the Platform module group.
- The interactive preview uses CSS container queries, so the app shell adapts to the
  width of its own frame rather than the browser viewport.
- To version this site independently, initialise a git repository in this folder.
