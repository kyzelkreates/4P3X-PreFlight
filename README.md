![4P3X PreFlight™ • Review your release ZIP offline](docs/banner.svg)

# 4P3X PreFlight™

**Maintenance and verification:** [Maintenance record](MAINTENANCE.md) · [24 December CI repair and passing checks](https://github.com/kyzelkreates/4P3X-PreFlight/actions/runs/51612340273) · [Live workflow status](https://github.com/kyzelkreates/4P3X-PreFlight/actions).


Check a release ZIP before you ship it. Find missing scripts, broken PWA manifests and private files such as debug logs. Run the CLI or open the offline HTML file. Local reviews need no account or upload.

[Latest preview · v7.4.1](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.4.1-preview.1) · [Stable · v7.0.3](https://github.com/kyzelkreates/4P3X-PreFlight/releases/latest) · [Try the demo · v7.0.4](https://kyzelkreates.github.io/4P3X-PreFlight/)

Free and MIT-licensed. Built by **4P3X AI™ / Kyzel Kreates™** with 4P3X Guardian AI™ safeguards.

## Your first check

1. [Open the demo](https://kyzelkreates.github.io/4P3X-PreFlight/) and choose **Missing script**. Look for **REVIEW** and the missing `app.js`.
2. Choose **Repaired**. The same static checks should now show **PASS**. Test the actual app separately.
3. For your own build, [download the stable offline HTML v7.0.3](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.0.3/4P3X-PreFlight-v7.0.3-Branded-Offline.html) from the [release](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.0.3). Save the file, open it locally and select a copy of the ZIP. Keep real projects and reports private.

The browser demo uses built-in examples. The preview below is a separate download.

[Try all four samples](#can-you-predict-all-four-verdicts) · [Watch the 19-second CLI example](docs/PreFlight-CLI-19s.mp4) · [Run the six-file exercise](docs/first-release-check.md)

## Try Obsidian Glass · v7.4.1 preview

Which builds need attention? Index your local ZIPs to compare file counts and expanded sizes, then open **Pipeline** to inspect a build. The dashboard ring shows the share of indexed builds passing the default strict checks. Each review has its own verdict. Moving between views never deploys a project.

[Download the offline HTML](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.4.1-preview.1/4P3X-PreFlight-v7.4.1-Branded-Offline.html) or [get the device test kit](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.4.1-preview.1/4P3X-PreFlight-v7.4.1-Device-Test.zip). The kit contains the same app and four example ZIPs. Extract the kit once and leave the examples zipped.

Open **Overview → Choose ZIP**, select `sample-broken.zip` and run the review. The **Strict release** profile flags the missing `app.js` reference beside **REVIEW**. Try `sample-fixed.zip` to see **PASS**. A pass covers the selected static checks. Test runtime behaviour separately.

Choose **Performance** for fewer effects or **High contrast** for clearer text and focus. Hide or reorder panels for the session. Press Ctrl/⌘ K to find a project. Open **Agents** for a prioritised checklist from ten local rule-based reviewers.

To install the PWA, serve its extracted folder over HTTPS or localhost and load it once online. Back up your data before switching versions. Online actions require a connection and permissions. The optional DNS lookup sends the hostname to Google Public DNS, which the strict checker flags when reviewing the PWA itself.

[Installable PWA](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.4.1-preview.1/4P3X-PreFlight-v7.4.1-PWA.zip) · [Buildable source and tests](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.4.1-preview.1/4P3X-PreFlight-v7.4.1-Source.zip) · [SHA-256 checksums](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.4.1-preview.1/SHA256SUMS-v7.4.1-preview.1.txt)

The preview passed 288 Node.js tests and Chromium dashboard checks at seven viewport sizes. The offline restart was tested in desktop Chromium. Physical devices and live provider actions still need verification. [Tell us in Discussion #16](https://github.com/kyzelkreates/4P3X-PreFlight/discussions/16) whether you could see the verdict and reason together on a real phone. Use the examples and leave out private details.

## Acer offline qualification: v7.5.0 R2 candidate

On 28 December 2026, the maintainer confirmed real-device checks on a Windows 11 Acer laptop using Chrome. The standalone HTML reopened offline, with the fixed sample reporting **PASS**. The installed app also reopened offline after the local setup server was stopped: **Fixed → PASS; Broken, Manifest and Private → REVIEW**.

This is evidence for the tested R2 candidate, not a new release or proof of independent adoption. The public preview, stable release and demo above are unchanged. See the [maintenance entry](MAINTENANCE.md#acer-offline-qualification) and [test guide](TEST-GUIDE.md#offline-qualification-checklist).

## Check a ZIP from the terminal

Download the [standalone v7.4.1 CLI](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.4.1-preview.1/4p3x-preflight.mjs). With Node.js 24 or later, run this command in the folder containing the CLI and your ZIP.

```sh
node 4p3x-preflight.mjs build.zip --strict --text
```

For this preview, use the named **4P3X-PreFlight-v7.4.1-Source.zip** for source, tests and the dashboard guide. The main branch also contains earlier tools and the separate public demo.

[Previous workspace preview · v7.3.0](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.3.0-preview.1)

## Earlier preview · [v7.2.2 RC1](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.2.2-rc.1)

The Developer Command Centre brings findings from ten rule-based reviewers into a checklist. Review flagged files, compare builds and recheck a repaired copy while keeping the original. Online provider actions require a connection and credentials.

[Try the earlier RC1 device kit](https://github.com/kyzelkreates/4P3X-PreFlight/releases/download/v7.2.2-rc.1/4P3X-PreFlight-v7.2.2-Device-Test.zip) on a phone or tablet. Extract it, open the HTML file and choose **Offline PWA**. The fixed ZIP should show **PASS**. The missing script, private file and broken manifest samples should each show **REVIEW**. [Tell us what you saw](https://github.com/kyzelkreates/4P3X-PreFlight/discussions/16) with your browser, device and sample name. Please leave out private files and credentials.

<details>
<summary>Source and test results for contributors</summary>

Use **4P3X-PreFlight-v7.2.2-Source.zip** from the release assets. GitHub’s automatic tag archives point to an older commit. The original source passed 279 Node tests and 41 package checks. [Browser checks](https://github.com/kyzelkreates/4P3X-PreFlight/actions/runs/51444537763) included offline restart in Chromium.

[Editor CI on Linux](https://github.com/kyzelkreates/4P3X-PreFlight/actions/runs/51457379198) applied the [packaging patch](https://github.com/kyzelkreates/4P3X-PreFlight/commit/ef35202a6c9d7fc0559b061b117c74f8758f5d2f) to the verified RC1 source. All 280 Node tests and 11 archive validation cases passed. The workflow checked the VSIX contents, installed the extension in VS Code, verified activation and five registered commands, then checked four sample verdicts and four invalid inputs. The VSIX is a temporary CI artefact. The release includes editor source only.

Physical device testing, installed PWA restart and live provider checks remain open for RC1.

</details>

<a id="try-the-separate-v704-demo"></a>

## Can you predict all four verdicts?

Try the [v7.0.4 interactive demo](https://kyzelkreates.github.io/4P3X-PreFlight/) with **Missing script**, **Private sidecar**, **Broken manifest** and **Repaired**. Predict the verdict for each sample. Save a sample ZIP and diagnostic to compare them locally. Check the findings before changing a real build.

Could you reach all four examples with the keyboard? [Share a short answer](https://github.com/kyzelkreates/4P3X-PreFlight/discussions/16) using the sample names only. Keep logs, screenshots and private paths off the thread.

[Open the QR card for the four samples](docs/PreFlight-demo.png)

| Before • missing script | After • complete sample |
| --- | --- |
| ![Missing app.js triggers REVIEW](docs/before.png) | ![The repaired example passes](docs/after.png) |

<details>
<summary>Watch the four examples</summary>

![Missing script, private log, missing icon and repaired build](docs/tour.gif)

</details>

## Compatibility and release history

This table covers earlier releases as well. See the preview notes above for v7.4.1 coverage.

| Route | Coverage |
| --- | --- |
| Offline HTML and PWA | Chromium keyboard, repair and offline reload checks |
| Android | Pixel 5 and Galaxy S9+ touch emulation. Physical devices need confirmation |
| CLI | Node.js 24, standalone and npm archive |
| Desktop VS Code | Packaged checker tests and a Linux installation job. Manual editor use needs confirmation |
| Safari, Firefox and assistive technology | Independent testing welcome |

[Release history](https://github.com/kyzelkreates/4P3X-PreFlight/releases) · [Earlier changelog](CHANGELOG.md) · [Test runs](https://github.com/kyzelkreates/4P3X-PreFlight/actions) · [Roadmap](ROADMAP.md)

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


## Studio and business enquiries

**Kyzel Kreates™ | 4P3X AI™**

- Studio: [kyzelkreates.co.uk](https://kyzelkreates.co.uk)
- AI & research: [4p3x.uk](https://4p3x.uk)
- Games: [4p3xverse.co.uk](https://4p3xverse.co.uk)
- SafeSpark: [4p3xsafespark.co.uk](https://4p3xsafespark.co.uk)
- Business email: [contact@kyzelkreates.co.uk](mailto:contact@kyzelkreates.co.uk)
- Mobile: +44 7513 621668

For project bugs and technical feedback, please use the repository's existing issue or discussion channels. Do not include private files or credentials in public reports.


## More from Kyzel Kreates™

Looking for a small offline project to build and test? Try a five-minute exercise and tell us what broke.

[4P3X Bridge™](https://github.com/kyzelkreates/4P3X-Bridge/issues/1) · [4P3X IntentBench™](https://github.com/kyzelkreates/4P3X-IntentBench/issues/1) · [4P3X IntentCore™](https://github.com/kyzelkreates/4P3X-IntentCore/issues/1)

[Try ChemQuest™ Community Edition](https://kyzelkreates.github.io/4P3X-ChemQuest/) · Explore an offline HTML project with 30 chemistry lessons and browser regression tests. [Help test the beta](https://github.com/kyzelkreates/4P3X-ChemQuest#help-test-the-beta).
