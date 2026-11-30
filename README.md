# EasyEDA AI Command Engine

[简体中文](README_ZH.md)

## What's new in 0.21.26 (since 0.21.25)

- Local via-endpoint repair now verifies contact against the actual rotated/rounded rectangular pad copper. A candidate that looks connected only through a bounding circle is rejected before writing if actual contact would break. Unsupported holed or special-layer shapes retain their restrictions.
- DFM-coordinate lookup retains candidates from readable objects when an individual component, pad or optional list cannot be read, and reports coverage and missing reads. Partial reads do not establish a complete check. Project, focus and revision changes still fail the lookup.
- Update the matching standalone skill to 2026.12.01.1 or portable AI companion to 0.1.3. The two AI packages are separate downloads; choose one. Both embed complete bilingual skill 2026.12.01.1.

## Installed-host validation and limits

On an independent EDA 4.1.105 test board, the rectangular-pad disconnect candidate was rejected before writing with the revision unchanged. A valid via/track move passed preview, backup, execution, save and reopen. Actual rectangular copper contact was checked and the test board returned zero DRC findings.

Host DFM-coordinate lookup preserved the original report row, returned track and via candidates, and rejected a stale revision. Candidates still require manufacturing-geometry review; they do not establish unique attribution or a completed repair.

The branch that retains other candidates after a single SDK object-read failure was covered by simulated regression only; no SDK read failure was injected into the host. The portable package was checked offline, not installed in Codex, Claude, Kimi or OpenCode. Unsupported or uncovered objects remain incomplete. Local test-board evidence does not establish whole-board manufacturing acceptance. The previous release's save/reopen host-difference limits remain in force.

## Packages and first installation

The EDA extension, local proxy and AI guidance are separate components. Installing an .eext does not install Node.js or AI skills.

1. Install the EDA extension from the marketplace, or download the Chinese-UI .eext from the [plugin release](https://github.com/quhuii-lgtm/easyeda-aicommand/releases/tag/v0.21.26) and use Advanced → Extension Manager → Import, then enable external interaction.
2. Choose the [complete standalone bilingual skill](https://github.com/quhuii-lgtm/easyeda-aicommand-skill/releases/tag/v2026.12.01.1) or portable AI companion 0.1.3. Standalone: copy the entire ai-command-engine folder into the client's skill location. Portable: use the client's supported local plugin mechanism, or import its skills directories. Preserve references, scripts, examples and dependency files.
3. On the EDA computer, use Node.js >=20.17.0 and run `npm ci --omit=dev` in standalone ai-command-engine/ or portable skills/ai-command-engine/. Ask AI to read the entry/setup guide and start the proxy in the background; do not copy one proxy script alone.
4. Start the EDA bridge. The proxy selects an available port in 49720–49729; check its returned endpoint, health, instance and intended project with a read-only query before drawing.

For first installation, give a locally capable AI the complete package path and ask it to check the environment, install proxy dependencies, start it in the background and report a read-only connection/project check before making any drawing changes. Chat-only AI requires manual local steps.

Ordinary drawing needs no SMT credentials. Preserve personal instructions and proxy user data. Marketplace and GitHub publication schedules may differ. Installing a package does not authorize arbitrary project writes.

## Sources and feedback

[Repository](https://github.com/quhuii-lgtm/easyeda-aicommand) · [Issues](https://github.com/quhuii-lgtm/easyeda-aicommand/issues)
