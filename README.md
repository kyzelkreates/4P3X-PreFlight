![4P3X PreFlight™ • Review your release ZIP offline](docs/banner.svg)

# 4P3X PreFlight™

Check a release ZIP before you ship it. Find missing scripts, broken PWA manifests and private files such as debug logs. Run the CLI or open the offline HTML file. Local reviews need no account or upload.

[Latest preview · v7.3.0](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.3.0-preview.1) · [Stable · v7.0.3](https://github.com/kyzelkreates/4P3X-PreFlight/releases/latest) · [Try the demo · v7.0.4](https://kyzelkreates.github.io/4P3X-PreFlight/)

Free and MIT-licensed. Built by **4P3X AI™ / Kyzel Kreates™** with 4P3X Guardian AI™ safeguards.

## Try the new workspace

[Download the offline HTML](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.3.0-preview.1/4P3X-PreFlight-v7.3.0-Branded-Offline.html) or [get the device test kit](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.3.0-preview.1/4P3X-PreFlight-v7.3.0-Device-Test.zip). The kit contains the same app and four example ZIPs. Extract the kit once and leave the examples zipped.

Open **Overview → Choose ZIP**, select `sample-broken.zip` and run the review. The new **Strict release** default flags the missing `app.js` reference beside **REVIEW**. Try `sample-fixed.zip` to see **PASS**. A pass covers the selected static checks. Test runtime behaviour separately.

Use the bottom navigation on mobile or the sidebar on desktop. Press Ctrl/⌘ K to find a tool or project. Guardian shows the active permission level. Open Agents for rule-based recommendations or Reports to export the results.

[Installable PWA](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.3.0-preview.1/4P3X-PreFlight-v7.3.0-PWA.zip) · [Buildable source and tests](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.3.0-preview.1/4P3X-PreFlight-v7.3.0-Source.zip) · [SHA-256 checksums](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.3.0-preview.1/SHA256SUMS-v7.3.0-preview.1.txt)

The preview passed 280 local Node tests, 11 packaging cases and Chromium checks at seven viewport sizes. [Tell us in Discussion #16](https://github.com/kyzelkreates/4P3X-PreFlight/discussions/16) whether you could see the verdict and reason together on a real phone. Use the examples and leave out private details.

## Check a ZIP from the terminal

Download `4p3x-preflight.mjs` from the [v7.3.0 preview assets](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.3.0-preview.1). With Node.js 24 or later, run this command in the folder containing the CLI and your ZIP.

```sh
node 4p3x-preflight.mjs build.zip --strict --text
```

## Previous preview · [v7.2.2 RC1](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.2.2-rc.1)

The Developer Command Centre brings findings from ten rule-based reviewers into a checklist. Review flagged files, compare builds and recheck a repaired copy while keeping the original. Online provider actions require a connection and credentials.

[Try the earlier RC1 device kit](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.2.2-rc.1/4P3X-PreFlight-v7.2.2-Device-Test.zip) on a phone or tablet. Extract it, open the HTML file and choose **Offline PWA**. The fixed ZIP should show **PASS**. The missing script, private file and broken manifest samples should each show **REVIEW**. [Tell us what you saw](https://github.com/kyzelkreates/4P3X-PreFlight/discussions/16) with your browser, device and sample name. Please leave out private files and credentials.

<details>
<summary>Source and test results for contributors</summary>

Use **4P3X-PreFlight-v7.2.2-Source.zip** from the release assets. GitHub’s automatic tag archives point to an older commit. The original source passed 279 Node tests and 41 package checks. [Browser checks](https://github.com/kyzelkreates/4P3X-PreFlight/actions/runs/51444537763) included offline restart in Chromium.

[Editor CI on Linux](https://github.com/kyzelkreates/4P3X-PreFlight/actions/runs/51457379198) applied the [packaging patch](https://github.com/kyzelkreates/4P3X-PreFlight/commit/ef35202a6c9d7fc0559b061b117c74f8758f5d2f) to the verified RC1 source. All 280 Node tests and 11 archive validation cases passed. The workflow checked the VSIX contents, installed the extension in VS Code, verified activation and five registered commands, then checked four sample verdicts and four invalid inputs. The VSIX is a temporary CI artefact. The release includes editor source only.

Physical device testing, installed PWA restart and live provider checks remain open for RC1.

</details>

## Get started in five minutes

1. Open the [interactive demo](https://kyzelkreates.github.io/4P3X-PreFlight/) and select **Missing script**. The result shows REVIEW because the page needs `app.js`.
2. Choose **Repaired** to see a passing sample. Save the ZIP and diagnostic to compare them locally.
3. To try your own ZIP, download the [offline HTML](https://github.com/kyzelkreates/4P3X-PreFlight/releases/latest). Open it locally, choose a candidate, then run the review. Keep private reports on your device.
4. Inspect each finding before making a copy. A pass covers only the selected static checks. Test the build on your target device too.

| Before • missing script | After • complete sample |
| --- | --- |
| ![Missing app.js triggers REVIEW](docs/before.png) | ![The repaired example passes](docs/after.png) |

<details>
<summary>Watch the four examples</summary>

![Missing script, private log, missing icon and repaired build](docs/tour.gif)

</details>

## Compatibility and release history

| Route | Coverage |
| --- | --- |
| Offline HTML and PWA | Chromium keyboard, repair and offline reload checks |
| Android | Pixel 5 and Galaxy S9+ touch emulation. Physical devices need confirmation |
| CLI | Node.js 24, standalone and npm archive |
| Desktop VS Code | Packaged checker tests and a Linux installation job. Manual editor use needs confirmation |
| Safari, Firefox and assistive technology | Independent testing welcome |

[Release history](CHANGELOG.md) · [Test runs](https://github.com/kyzelkreates/4P3X-PreFlight/actions) · [Roadmap](ROADMAP.md)

## Contributors

Thanks to the [author of pull request #3](https://github.com/kyzelkreates/4P3X-PreFlight/pull/3) for contributing regression coverage. See [all contributors](https://github.com/kyzelkreates/4P3X-PreFlight/graphs/contributors).

Pick a [first issue](https://github.com/kyzelkreates/4P3X-PreFlight/issues?q=is%3Aopen+label%3A%22good+first+issue%22), suggest a feature or share [feedback](https://github.com/kyzelkreates/4P3X-PreFlight/discussions). Use synthetic examples only.

## Earlier CLI and main-branch tools

**Check a release ZIP before you ship it.** Run one file with Node.js 24. No installation, provider account, network request or extraction required. Free and MIT-licensed.

[Download the main-branch CLI](https://raw.githubusercontent.com/kyzelkreates/4P3X-PreFlight/main/4p3x-preflight.mjs) · [Inspect its source](./review.mjs) · [Test guide](./TEST-GUIDE.md) · [Contribute](./CONTRIBUTING.md)

[Try the free demo](https://kyzelkreates.github.io/4P3X-PreFlight/) · [Downloads](https://github.com/kyzelkreates/4P3X-PreFlight/releases) · [Release guide](V5.md) · [Discussions](https://github.com/kyzelkreates/4P3X-PreFlight/discussions)

## Review a build
Open the supplied HTML, choose a ZIP and run a review. The review lab runs separately from the existing provider workspace.

## Moving from RepoCleaner v4.2

4P3X PreFlight™ is the new name for RepoCleaner. This is the same free project. Update workflow references to a reviewed commit, bookmarks to the demo above and CLI scripts to `4p3x-preflight`. The npm package retains the `repocleaner` alias. Remove the previous global package before installing if its alias conflicts. The standalone legacy filename remains in the repository. Use the full command to avoid unrelated preflight tools.
