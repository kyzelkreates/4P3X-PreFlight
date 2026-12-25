# 4P3X PreFlight™ v7.5.0 · Community Experience qualification candidate

Built by **4P3X AI™ · Kyzel Kreates™**, MIT-licensed.

This branch stages an exact, locally qualified candidate for review. It is not a stable release or a replacement for the current public demo.

- Community challenge: four bundled example ZIPs actually reviewed locally (three REVIEW, one PASS).
- Test a local ZIP, inspect findings and export a minimal share-safe receipt.
- Cancel and Lock all clear session material; no samples enter the live provider inventory.
- Dashboard onboarding, contribution guide and links to public discussion.
- Existing Guardian policy checks remain in place.

## Verification
The exact candidate passed 293 Node tests, four package checks, eleven editor-package variants and 30 Chromium scenario groups in nine suites. The browser PWA restart used desktop Chromium, not a physical Android installation. Live provider tests used intercepted responses. SHA-256 verifies the named distribution files; the separate CI gate must pass before release. Physical-device, manual assistive technology and real provider qualification remain open.

Please test only disposable ZIPs and report the version, browser/device, expected and observed outcome, not private projects, credentials, paths or screenshots containing personal data. Independent feedback is voluntary.

## Candidate files
- `4P3X-PreFlight-v7.5.0-Branded-Offline.html`
- `4P3X-PreFlight-v7.5.0-PWA.zip`
- `4P3X-PreFlight-v7.5.0-CLI.mjs`
- `4P3X-PreFlight-v7.5.0-Source.zip`
- `4P3X-PreFlight-v7.5.0-SHA256.txt`

The generated source archive is the authoritative candidate implementation, rather than the legacy main-branch tools. Earlier release files, asset IDs, author attribution and the public demo are unchanged. Existing PRs #19 and #20 have independent review gates and are out of scope.
