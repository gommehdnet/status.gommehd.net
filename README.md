# GommeHD.net Status

This repository hosts the [GommeHD.net status page](https://status.gommehd.net) via GitHub Pages, powered by Issue Status. For more information please visit the [upstream repository](https://github.com/tadhglewis/issue-status).

## Managing the page

Components and incidents are GitHub issues with the `issue status` label.

- **Component:** labels `component` plus one of `operational`, `degraded performance`, `partial outage` or `major outage`. Keep it open.
- **Subcomponent:** name the issue `Parent:Child`, e.g. `Minecraft:BedWars`. It's listed under `Minecraft` when that's expanded.
- **Incident:** label `incident`. Close it when it's resolved.
- **Maintenance:** labels `incident` and `maintenance` (the "Maintenance" issue template adds them). Shown as "Scheduled".

The colours, fonts and logo are set in `issue-status.config.ts` and `assets/theme.css`.

```bash
pnpm dev    # local preview
pnpm build  # output in dist/
```
