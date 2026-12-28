# 4P3X PreFlight™ — maintenance and verification

Maintained by **4P3X AI™ / Kyzel Kreates™**. This record links shipped changes, regression repairs and their checks. PreFlight is free and MIT-licensed. Entries are dated in UTC and distinguish previews, the stable release and the separate public demo.

[Live CI status](https://github.com/kyzelkreates/4P3X-PreFlight/actions) · [Release history](https://github.com/kyzelkreates/4P3X-PreFlight/releases) · [Changelog](CHANGELOG.md) · [Report an issue](https://github.com/kyzelkreates/4P3X-PreFlight/issues) · [Contributing](CONTRIBUTING.md)

## Acer offline qualification

**28 December 2026 · v7.5.0 R2 candidate**

- **Build and device:** Windows 11 Acer laptop with Chrome. Maintainer-observed results, not third-party or multi-device validation.
- **Standalone HTML:** Opened and reopened offline. Fixed reported **PASS** on both runs; Broken, Manifest and Private each reported the expected **REVIEW** in the standalone session.
- **Installed web app:** Installed from a local-only origin in a separate, unsigned-in browser profile. After that origin stopped and the laptop was disconnected, the app reopened and all four sample verdicts matched: one **PASS**, three **REVIEW**.
- **Still open:** Saved-data persistence across app restarts, clearing stale verdicts when switching ZIPs, physical phone/tablet runs, and separate editor, CLI and live-provider checks on this candidate. No release, binary, tag or public demo was changed.

## 24 December 2026 — regression test repaired

- **Problem:** Main-branch CI [run #16](https://github.com/kyzelkreates/4P3X-PreFlight/actions/runs/51609826062) failed in a browser smoke test. The bulk archive test could assert the request list before the second mocked request completed.
- **Repair:** [Commit 50a5574](https://github.com/kyzelkreates/4P3X-PreFlight/commit/50a5574a70306275ef801a639d02f90613de4507) makes the test wait for the final batch result and enabled controls, checks the exact requests, and adds deliberate mock latency. The application and release binaries were unchanged.
- **Verification:** [CI run #17 passed](https://github.com/kyzelkreates/4P3X-PreFlight/actions/runs/51612340273). Six repeated targeted local HTML/PWA checks passed; a deliberately rejected second archive request remained a partial failure. Provider calls were mocked, not performed against live accounts.
- **Follow-up:** Review the non-blocking Node 20 action-runtime deprecation warning; retain regression coverage when updating the workflow dependencies.

## 24 December 2026 — Obsidian Glass dashboard preview

- Published [v7.4.1-preview.1](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.4.1-preview.1) with revised dashboard, build pipeline and accessible performance/high-contrast choices after interface feedback.
- The release includes buildable source, standalone CLI, offline HTML, PWA, device test kit and SHA-256 manifest. [Source publication and checks](https://github.com/kyzelkreates/4P3X-PreFlight/actions/runs/51609186673) are separate from the later regression repair.
- Release qualification recorded 288 Node.js tests, seven Chromium viewport sizes and a desktop Chromium offline restart. Asset digests were checked against the SHA-256 manifest. Physical-device qualification and live provider verification for this preview remain open; it is not the stable release.

## 20 December 2026 — mobile review feedback addressed

- [Discussion #16](https://github.com/kyzelkreates/4P3X-PreFlight/discussions/16) contains an external AI-assisted browser review of the public demo. Feedback identified a missing-script reason that required scrolling at a small viewport.
- [Demo fix 8b68411](https://github.com/kyzelkreates/4P3X-PreFlight/commit/8b6841174d220f5daa75690c1996db2b22d39063) made the reason more prominent and clarified the repaired-state heading in v7.0.4. The reviewer reported that the reason and full hint were visible at 390 × 667 after the change. This was viewport emulation, not a physical-phone or installed-PWA test.

## Maintenance practice

For future entries, record the date, observed problem or feedback, changed version or commit, verification link, remaining limitations and next action. Retain failed runs as part of the audit trail. A successful check covers its stated scope only. Maintenance activity, downloads and community feedback are not counts of independent users.

Use [Discussion #16](https://github.com/kyzelkreates/4P3X-PreFlight/discussions/16) for demo feedback. Share only fictional examples and keep credentials, private files and security-sensitive findings out of public issues; see [SECURITY.md](SECURITY.md).
