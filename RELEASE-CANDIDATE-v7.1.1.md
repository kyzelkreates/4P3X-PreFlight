# 4P3X PreFlight™ v7.1.1 — Release Candidate 1
4P3X AI™ · Kyzel Kreates™ | MIT software

This branch packages the v7.1.1 candidate without replacing established main or the v7.0.3 stable release. The canonical candidate source is the attached **4P3X-PreFlight-v7.1.1-Source.zip** (extract its source/ folder). GitHub's generated source archives for the tag contain the repository snapshot and the candidate source ZIP, not an integrated v7.1.1 source tree.

## What's new
- Ten deterministic, offline specialist review agents: evidence-linked findings, priorities and guarded copy repair.
- Safer ZIP validation, portable paths, stronger static review, exact approved repair-byte verification and stale-result invalidation.
- Tightened provider action eligibility/origin restrictions and scope-safe PWA cache retirement.
- Existing branded offline recovery interface, vault and cross-provider workflows retained.

## Verification and limits
Local suite: 232 core checks, 36 package checks; deterministic build. The browser qualification environment blocked navigation, so actual browser, physical Android, installed PWA restart, actual VS Code/VSIX, live provider actions and candidate hosted CI still require qualification. Local fixture tests do not prove live account safety. The static PWA review remains REVIEW for its optional online DNS feature. This is a pre-release for feedback, not stable, production-certified or a guarantee of security.

Use disposable fixtures, never share tokens or private ZIP contents. The editor package is source only, and the npm tarball is a local package, not an npm-registry publication. Use SHA-256 checksums to verify downloaded assets. The public educational demo remains separate. Contributors are credited in the existing repository history; PR #3 remains preserved.

MIT software licence; the 4P3X AI™ / Kyzel Kreates™ brand marks and supplied crest remain attributed to their owner.
