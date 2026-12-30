# 4P3X PreFlight™ | GitHub Actions integration
**4P3X AI™ · Kyzel Kreates™ · MIT**

Catch missing local references, manifest problems, size overruns and possible private material before sharing a PWA release ZIP. Add a local static review gate to your existing GitHub Actions build — no PreFlight account, API key, npm install, deployment access or paid PreFlight service required.

## 1. Try the sample workflow

In a disposable GitHub repository that you control:

1. Copy `tools/preflight/` and `.github/workflows/preflight-demo.yml` from this kit into the repository root, preserving paths. Don't replace your existing licence or README.
2. Review and commit the files to the default branch. Enable GitHub Actions if necessary.
3. Open **Actions → PreFlight sample review → Run workflow** and select the trusted branch.
4. Inspect the job log. It should report three expected REVIEW results and one PASS. The job succeeds only when every expected exit code matches; an input error does not count as a successful negative test.

| Fictional fixture | Expected | Exit |
| --- | --- | --- |
| `sample-broken.zip` | REVIEW — missing script | 1 |
| `sample-manifest.zip` | REVIEW — manifest/asset issue | 1 |
| `sample-private.zip` | REVIEW — dummy debug log | 1 |
| `sample-fixed.zip` | PASS — selected checks | 0 |

The demo intentionally verifies negative outcomes; do **not** copy its expected-failure handling into a real release gate. All four samples come from the public source release. None contain genuine credentials or private project data.

## 2. Add PreFlight to a real build

Keep `tools/preflight/check-release.sh`, `tools/preflight/4p3x-preflight.mjs` and its MIT licence in your repository. The sample ZIPs and demo script/workflow are optional once you have tried them.

Use a trusted Linux CI job with Node.js 24 or later, Bash, GNU sha256sum, and read-only repository permissions. Run your normal build and packaging steps first. They should produce a single ZIP inside the checkout containing the built release files, not the repository, `.git`, secrets or private logs. Put the entry page and its assets at the ZIP root; this starter is a strict static PWA check, not a general backend or mobile-app validator.

Add the following step **after** the ZIP has been created, and before any publish or deploy step:

```yaml
- name: PreFlight release gate
  shell: bash
  run: bash tools/preflight/check-release.sh release/site.zip
```

Replace the literal `release/site.zip` with your actual workspace-relative ZIP path. If your existing job uses another working directory, set the step's working-directory to the repository root. The checker must not be run with credentials or provider tokens.

If your job has no Node setup, use the full-SHA-pinned setup-node step in the sample workflow. It opts out of automatic package-manager caching. Keep checkout credentials unpersisted and use `permissions: contents: read` at job or workflow level. The sample runs on GitHub-hosted Ubuntu and only on manual dispatch, not on untrusted fork code.

A release gate stops the job on either non-zero outcome:

| Exit | Meaning | Next action |
| --- | --- | --- |
| 0 | PASS for selected static checks | Proceed to your own runtime/device checks. |
| 1 | REVIEW | Inspect findings, repair a separate copy or rebuild, then rerun. |
| 2 | ERROR | Check the ZIP, runtime, policy and checker integrity; never treat as PASS. |

Do not use `continue-on-error`, `|| true`, or an unconditional downstream deploy to weaken this gate. If a deployment is in another job, declare the review/build job in its `needs` and allow the default success condition to apply. Keep approval and credentials isolated in the deployment job. This kit does not include or run deployment steps.

## 3. Run locally first

From the root of the repository, on Linux or a compatible shell with GNU tools:

```sh
bash tools/preflight/demo-check.sh
bash tools/preflight/check-release.sh release/site.zip
```

The starter uses the Standard profile, strict static PWA checks and a fixed expanded size budget of 5,000 decimal KB. Adapt the selected policy deliberately to your own release type and needs, rather than changing checks just to obtain a PASS. The CLI supports baseline comparison, dependency declaration freeze, named profiles and further review options; inspect them with:

```sh
node tools/preflight/4p3x-preflight.mjs --help
```

## Integrity and limitations

- The bundled CLI is the exact public **v7.4.1-preview.1** release asset. SHA-256: `1b4bd5b3d0ba91796a83eea8669bf81b75d50475900c12a6525b94fb26d2d4c5`. The wrapper verifies that fixed digest before execution; a changed or missing checker fails closed. Pin and review updates in your own repository. The wrapper is not a trust boundary if both it and the checker can be modified by untrusted code.
- The preview is **not** the stable v7.0.3 release. Use it first in a disposable project and review the policy before making it a required check. The example does not claim Marketplace publication or a hosted run of this new kit.
- The checker reads the ZIP without extracting or executing its contents, and makes no network request. GitHub Actions may still use network access to check out your repository and provision Node.js. Ordinary logs print counts and finding categories; review logs before sharing. Don't publish detailed inventories or input ZIPs.
- A PASS is not a security certificate, a guarantee of secret detection, an accessibility result, or real-device/offline-runtime verification. No live provider actions are performed.
- Do not use `pull_request_target` to check out or run untrusted contributor code. Keep the starter on a trusted branch and use isolated secret-free workflows when assessing untrusted contributions. Review all changes to the checker, wrapper and workflow. No long-lived credentials are needed.
- GitHub Actions usage is subject to your own account/organisation limits. The checker and kit are MIT-licensed and free to use; no additional paid service is required.

## Sources and feedback

- [4P3X PreFlight™ repository](https://github.com/kyzelkreates/4P3X-PreFlight)
- [Pinned preview release](https://github.com/kyzelkreates/4P3X-PreFlight/releases/tag/v7.4.1-preview.1) · [release metadata and SHA-256](https://api.github.com/repos/kyzelkreates/4P3X-PreFlight/releases/tags/v7.4.1-preview.1)
- [Security policy](https://github.com/kyzelkreates/4P3X-PreFlight/blob/main/SECURITY.md) · [contributor regression test, PR #3](https://github.com/kyzelkreates/4P3X-PreFlight/pull/3)
- [GitHub workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) · [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use)
- [Share optional feedback in Discussion #16](https://github.com/kyzelkreates/4P3X-PreFlight/discussions/16). Tell us the version, selected checks, expected and actual outcome, and whether it helped your build. No project upload, credentials or personal details needed. A public workflow link is welcome only if you choose to share it.

Created by **4P3X AI™ · Kyzel Kreates™**. Keep the included MIT licence and the attribution with the code.
