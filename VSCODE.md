# 4P3X PreFlight™ Community for VS Code

Use **Extensions → … → Install from VSIX** in a recent desktop VS Code. Select the downloaded 4P3X-PreFlight-v5.0.0.vsix from this build. Verify its SHA-256 first. The file is distributed directly by the repository and is not Marketplace-signed.

In a trusted workspace open the command palette. Choose **4P3X PreFlight™: Review ZIP** for general checks or **4P3X PreFlight™: Check Static PWA ZIP** for a stricter check. Pick one local ZIP. The 4P3X PreFlight™ output panel shows a Markdown report with limited metadata. Copy only after reviewing. To uninstall, use the Extensions view.

The extension has no provider login, external process, background watcher or upload. It checks ZIP32 archives without running their contents. Limits are 13 MB compressed, 12 MB expanded and 600 entries, with a default 5,000 KB review budget. It cannot certify security. Use Compare builds to select the candidate followed by the baseline. In user settings set 4p3x-preflight.policy to a trusted policy object such as {"budget":3000,"freeze":true} for comparisons. Explorer shows PreFlight findings. Select a supported finding for a local plaintext view. Preview repaired copy saves to a new path and rechecks it. Recheck last selection reads both ZIPs again.

MIT · Kyzel Kreates™ · 4PEX AI™
