# VNBot Furious

Run `bash scripts/build-web.sh` from the repository root with Blood 0.0.25.
Serve the contents of `dist-web/` over HTTP, including the nested font files.
Run `npm ci --ignore-scripts && node scripts/browser.mjs` on Linux x86-64
to exercise the demo and write screenshots to `build/`.

The build stages the shared Blood screens, state and actions with a browser
entry point. The demo responds to the client's RPC requests in memory.
Use ?demo for sample data. Otherwise serve beside VNBot with /api and /rpc at the origin root. See the repository README for the isolated server test.

The MIT-licensed browser bridge and renderer come from Blood v0.0.25
(`tools/ui-preview/frame.blood`, `pkg/ui/web/js`, `pkg/ui/linux/shaders.wgsl.inc`).
Local changes connect RPC, keyboard and touch events, font loading and paragraph
painting. See [the Blood license](ui/LICENSE). Be Vietnam Pro from Fontsource
5.2.6 is distributed under [OFL 1.1](ui/fonts/LICENSE).

Message text in browser surfaces is rendered with DOM text nodes. Only HTTP(S) links open a new tab. Image previews use the same authenticated artifact requests as file downloads.
