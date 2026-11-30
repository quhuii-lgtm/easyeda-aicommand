# EasyEDA AI Command Engine

[简体中文](README_ZH.md)

## What's new in 0.21.25 (since public 0.21.22)

- Refine PCB save/reopen receipts for evidenced host display/default-field changes on EDA 4.1.105. Keep every before/after difference visible; actual design differences remain failures.
- Include intervening local via-endpoint repair, DFM-coordinate candidate lookup, and manufacturing-file guidance. Actual help, readback and report coverage determine what is supported.
- Update the matching standalone skill to 2026.11.30.2 or portable AI companion to 0.1.2. Choose one AI package; both embed the complete bilingual skill 2026.11.30.2.

## Verified scope and limits

The installed 0.21.25 package passed first save, close and reopen on an independent EDA 4.1.105 test board. Its receipt listed all 18 known host changes: two inactive layer colors, four editor display-default records, and specified null-to-zero fields on six unfilled material layers. All 150 source records were compared field by field; tracks, vias, pads, outline, nets and rule bindings were preserved.

A real FR4 permittivity change from 4.2 to 4.7 remained detectable, and a stale revision was rejected before writing. Other hosts and unknown changes retain strict comparison; null and zero are not universally equivalent. A passing persistence receipt does not establish manufacturing, physical performance, or all-command acceptance.

Portable-package contents were checked offline; installation in Codex, Claude, Kimi and OpenCode is untested. Automated single-pad and instance-silkscreen writes retain the limits documented by the skill.

## Packages and first installation

The EDA extension, local proxy and AI guidance are separate components. Installing an .eext does not install Node.js or AI skills.

1. Install the EDA extension from the marketplace, or download the Chinese-UI .eext from the [plugin release](https://github.com/quhuii-lgtm/easyeda-aicommand/releases/tag/v0.21.25) and use Advanced → Extension Manager → Import, then enable external interaction.
2. Choose the [complete standalone bilingual skill](https://github.com/quhuii-lgtm/easyeda-aicommand-skill/releases/tag/v2026.11.30.2) or portable AI companion 0.1.2. Standalone: copy the entire ai-command-engine folder into the client's skill location. Portable: use the client's supported local plugin mechanism, or import its skills directories. Preserve references, scripts, examples and dependency files.
3. On the EDA computer, use Node.js >=20.17.0 and run `npm ci --omit=dev` in standalone ai-command-engine/ or portable skills/ai-command-engine/. Ask AI to read the entry/setup guide and start the proxy in the background; do not copy one proxy script alone.
4. Start the EDA bridge. The proxy selects an available port in 49720–49729; check its returned endpoint, health, instance and intended project with a read-only query before drawing.

For first installation, give a locally capable AI the complete package path and ask it to check the environment, install proxy dependencies, start it in the background and report a read-only connection/project check before making any drawing changes. Chat-only AI requires manual local steps.

Ordinary drawing needs no SMT credentials. Preserve personal instructions and proxy user data. Marketplace and GitHub publication schedules may differ. Installing a package does not authorize arbitrary project writes.

## Sources and feedback

[Repository](https://github.com/quhuii-lgtm/easyeda-aicommand) · [Issues](https://github.com/quhuii-lgtm/easyeda-aicommand/issues)
