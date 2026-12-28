# Community roadmap

4P3X PreFlight™ is free under MIT. The CLI remains the reference checker. A proposed change belongs here until it has a maintainer, tests and a release.

| Priority | What would help | How we will check it |
| --- | --- | --- |
| Next | Keyboard walkthrough for the demo | A new visitor can run all four checks without a mouse and save a report. |
| Next | More dependency comparison fixtures | Reordering keys passes. Changing a version triggers review when declarations are frozen. |
| Next | Verify installed-app data persistence and clear stale audit results on a real laptop | Dummy data survives an offline reopen; changing from a PASS sample to a REVIEW sample does not carry the old verdict across. |
| Explore | Easier CI annotations | The check can explain each rule without revealing a file name or source line. |
| Explore | Additional editor support | The editor and CLI agree on all four public samples. |

[Find a first issue](https://github.com/kyzelkreates/4P3X-PreFlight/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or [discuss a use case](https://github.com/kyzelkreates/4P3X-PreFlight/discussions). See [contributing](CONTRIBUTING.md) before sharing examples. No paid tier, tracking pixel or account requirement for local checks.

## Community work after 5.1

Choose an [open task](https://github.com/kyzelkreates/4P3X-PreFlight/issues) and check for work in progress before starting.

- Beginner — mobile onboarding, result hierarchy, keyboard walkthrough and clearer errors.
- Intermediate — dependency fixtures, screen reader testing, Composer and offline diagnostics.
- Advanced — lockfile parsing and browser compatibility automation.

For Android testing, record the device, Android version and browser. Try the four samples, install the PWA from a trusted HTTPS origin, switch to aeroplane mode and reopen. Check repair and export with synthetic files. Report the first step that fails. Keep device identifiers and personal files private.
