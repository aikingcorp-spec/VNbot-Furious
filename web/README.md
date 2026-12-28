# VNBot Furious

Run `bash scripts/build-web.sh` from the repository root with Blood 0.0.25.
Serve the contents of `dist-web/` over HTTP, including the nested font files.
Run `npm ci --ignore-scripts && node scripts/browser.mjs` on Linux x86-64
to exercise the demo and write screenshots to `build/`.

The build stages the shared Blood screens, state and actions with a browser
entry point. The demo responds to the client's RPC requests in memory.
Reloading resets it. The page has no credentials or real server mode.

The MIT-licensed browser bridge and renderer come from Blood v0.0.25
(`tools/ui-preview/frame.blood`, `pkg/ui/web/js`, `pkg/ui/linux/shaders.wgsl.inc`).
Local changes connect RPC, keyboard and touch events, font loading and paragraph
painting. See [the Blood license](ui/LICENSE). Be Vietnam Pro from Fontsource
5.2.6 is distributed under [OFL 1.1](ui/fonts/LICENSE).
