# EasyEDA AI Command Engine

[简体中文](README_ZH.md)

## What's new in 0.21.27 (since 0.21.26)

- Add `pcb.bindRegionCopperRule` to bind an existing copper rule, including an existing no-connection rule, to a specified constraint region. Preview and read back the binding, then repour and compare actual Gerber inside/outside the region; a successful preview does not prove the fill result.
- Add read-only `pcb.getEqualLengthCheck` for routed net totals in equal-length groups. Count each branch track once and measure arcs by arc length; report vias and layer totals. Via barrels are excluded. Check specified pin-to-pin endpoint lengths or propagation delay separately.
- Update the standalone skill to 2026.12.01.2 or portable AI companion to 0.1.4. The two AI packages are separate downloads; choose one. Both embed complete bilingual skill 2026.12.01.2.

## Installed-host validation and limits

On an independent EDA 4.1.117 board, binding an existing no-connection copper rule and repouring changed four internal thermal connections to zero while four outside connections remained. Copper geometry and the rule binding persisted after save, close and reopen. Wrong region/rule inputs were rejected before writing, and repeated binding performed zero writes. Two connectivity DRC findings on this board were expected disconnections; this is not a zero-DRC claim.

The equal-length test covered a T branch, an arc, and a through-via layer transition. Routed totals were 140 and 254.248 mil; with a 10 mil tolerance the command reported 104.248 mil excess, unchanged after reopening. Native DRC on this separate board returned zero findings. The expected excess confirms detection, not compliance with the 10 mil matching requirement. Via-barrel length, specified pin-pair endpoint length and propagation delay are outside this check.

Evidence applies to installed extension 0.21.27, EDA 4.1.117 and the independent boards. Unsupported objects and unknown host changes retain actual-help/coverage limits. Local results do not establish whole-board manufacturing, impedance, timing or physical-performance acceptance. The portable package was checked offline, not installed in Codex, Claude, Kimi or OpenCode. Publication does not operate production projects or the shared proxy.

## Packages and first installation

The EDA extension, local proxy and AI guidance are separate components. Installing an .eext does not install Node.js or AI skills.

1. Install the EDA extension from the marketplace, or download the Chinese-UI .eext from the [plugin release](https://github.com/quhuii-lgtm/easyeda-aicommand/releases/tag/v0.21.27) and use Advanced → Extension Manager → Import, then enable external interaction.
2. Choose the [complete standalone bilingual skill](https://github.com/quhuii-lgtm/easyeda-aicommand-skill/releases/tag/v2026.12.01.2) or portable AI companion 0.1.4. Standalone: copy the entire ai-command-engine folder into the client's skill location. Portable: use the client's supported local plugin mechanism, or import its skills directories. Preserve references, scripts, examples and dependency files.
3. On the EDA computer, use Node.js >=20.17.0 and run `npm ci --omit=dev` in standalone ai-command-engine/ or portable skills/ai-command-engine/. Ask AI to read the entry/setup guide and start the proxy in the background; do not copy one proxy script alone.
4. Start the EDA bridge. The proxy selects an available port in 49720–49729; check its returned endpoint, health, instance and intended project with a read-only query before drawing.

For first installation, give a locally capable AI the complete package path and ask it to check the environment, install proxy dependencies, start it in the background and report a read-only connection/project check before making any drawing changes. Chat-only AI requires manual local steps.

Ordinary drawing needs no SMT credentials. Preserve personal instructions and proxy user data. Marketplace and GitHub publication schedules may differ. Installing a package does not authorize arbitrary project writes.

## Sources and feedback

[Repository](https://github.com/quhuii-lgtm/easyeda-aicommand) · [Issues](https://github.com/quhuii-lgtm/easyeda-aicommand/issues)
