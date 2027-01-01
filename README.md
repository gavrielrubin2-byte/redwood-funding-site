# Redwood Funding Group website

Plain HTML, CSS and JavaScript. No build step: edit the files and push.

- `css/site.css`: all styling. Colours are at the top.
- `js/site.js`: calculator, comparison tool and forms. Settings are at the top.
- The rate lives in `js/site.js` and in the text and chart of the pages. If it changes, search every file for `17%`, `34%` and `$850`, and redo the chart in `rates.html`.

## Before this replaces the live site

1. Set `formEndpoint` in `js/site.js`, so applications are delivered directly. Until then, forms prepare an email for the visitor to send.
2. Have the privacy notice, consent wording and disclosures reviewed by a lawyer.
3. Remove the `noindex` line from every page.
4. Redirect the old site's addresses to the new pages.
