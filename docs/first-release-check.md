# Check a release ZIP before you ship it

A six-file web app needs a script called `app.js`. Its page and service worker both reference the script. You can leave it out of the ZIP and still see a heading when you open the page. This exercise checks that the archive contains the script before you try the app in a browser.

## Try the four examples

Use Node.js 24 and a local checkout of this repository. Open a terminal in the project root. The [main-branch CLI](../4p3x-preflight.mjs) used here is version 5.1.0. The separate [browser demo](https://kyzelkreates.github.io/4P3X-PreFlight/) lets you try the same four examples without installing anything.

Run each command separately. The first prints the version. The second should pass. The final three deliberately return exit code 1.

~~~sh
node 4p3x-preflight.mjs --version
node 4p3x-preflight.mjs docs/sample-fixed.zip --strict --text
node 4p3x-preflight.mjs docs/sample-broken.zip --strict --text
node 4p3x-preflight.mjs docs/sample-manifest.zip --strict --text
node 4p3x-preflight.mjs docs/sample-private.zip --strict --text
~~~

| Example | What to look for | Verdict | Exit |
| --- | --- | --- | --- |
| [Fixed](sample-fixed.zip) | All six files present | PASS | 0 |
| [Broken](sample-broken.zip) | The page references a missing app.js | REVIEW | 1 |
| [Manifest](sample-manifest.zip) | The 512-pixel icon is missing | REVIEW | 1 |
| [Private](sample-private.zip) | A fictional debug log is present | REVIEW | 1 |

[Watch the 19-second illustration](PreFlight-CLI-19s.mp4). The first ZIP omits the script. The second contains it, so the verdict changes from REVIEW to PASS.

## Make the check part of your build

Package a fresh copy of the files you intend to release. To try a shell step, run this in a POSIX shell from the project root with a local archive called `release.zip`. Keep the original project and any diagnostic reports on your device.

~~~sh
if node 4p3x-preflight.mjs release.zip --strict --text; then
  echo "Static checks passed. Test the running app next."
else
  status=$?
  case "$status" in
    1) echo "Review the findings before shipping." >&2 ;;
    2) echo "The checker could not inspect the input." >&2 ;;
    *) echo "The check failed to run." >&2 ;;
  esac
  exit "$status"
fi
~~~

Use the fixed and broken examples as stand-ins for `release.zip` first. The fixed example should continue. The broken one should stop. An invalid archive should return 2. Each failing run exits that shell, so run this as a script or a separate build step.

## Test the running app

Serve a trusted, extracted build locally and open it in a clean browser profile. Confirm the script loads, the service worker takes control and the feature still works after an offline restart. Record which archive you tested. A static PASS only covers the selected checks.

4P3X PreFlight™ by 4P3X AI™ / Kyzel Kreates™. [MIT licence](../LICENSE). Examples use synthetic data. AI assisted with drafting and test automation.
