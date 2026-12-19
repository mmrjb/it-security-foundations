# PacketPath

[PacketPath](https://mmrjb.github.io/it-security-foundations/) is the interactive companion to IT Security Foundations. The web request lab follows a new HTTPS connection over TCP. Compare the successful request with a DNS failure or an expired certificate. The [DHCP lab](https://mmrjb.github.io/it-security-foundations/labs/dhcp/) follows a new IPv4 lease, renewal and a timeout. Both simulations use example addresses. The [practice quiz](https://mmrjb.github.io/it-security-foundations/quiz/) draws one random question from each lesson and each lab. Pick a topic for five questions on that topic alone. Each round shuffles the answers. Best scores are saved separately in this browser.

## Local development

Run these commands from the repository root with Node.js 22.23.4 or newer and npm. The dependencies are already installed in the original working copy. A fresh checkout needs `npm ci` once.

```powershell
Set-Location website
npm.cmd ci
npm.cmd run dev
```

Open [the local lab](http://127.0.0.1:4321/it-security-foundations/) using the port printed by Astro. Use the left and right arrow keys to step through the exchange. Press Space to play or pause when focus is on the page. Select a protocol to jump to its first message.

## Editing the site

- Add numbered Markdown files such as `05-routing.md` in [01-networking](../01-networking/). Start with an H1. Use H2 headings for sections. A title in the form `# Topic: Short summary` also supplies a summary for the lesson index.
- Store diagrams in `01-networking/assets/` and link to them with relative URLs. The Astro config copies images at startup and build time. Restart the dev server to pick up new files. Review Markdown before publishing because the renderer supports embedded HTML.
- The animated diagrams in `src/lib/walkthroughs.mjs` share their steps with the downloadable GIFs. The site matches each animation to the original illustration by filename. The development server and production build regenerate the GIFs with `npm run diagrams`. The original PNG and SVG files remain available from the lesson.
- Edit `src/lib/protocol.ts` for web requests or `src/lib/dhcp.ts` for address leases. The scenario data drives the animation, explanations and packet details.
- Add ten questions per lesson to `src/lib/questions.ts`, keyed by the Markdown filename without `.md`. The web request and DHCP labs use the `lab` and `dhcp` keys respectively. The `correct` field is a zero-based index before shuffling. Two sets of five allow a retry with fresh questions.
- The topic list, lesson pages and diagrams use the original repository content. There is no separate website copy to update by hand.

## Checks and preview

```powershell
npm.cmd run check
npm.cmd test
npm.cmd run preview
```

The test command builds the site and runs Playwright against the generated pages. It uses Playwright Chromium by default. Run `npx.cmd playwright install chromium` once if needed, or point the `CHROME_PATH` environment variable at a local Chrome for Testing executable.

Astro generates static files in `website/dist/`. The base path is `/it-security-foundations/` for the existing GitHub repository. Serving the generated files over HTTP preserves the route and asset paths. The [Pages workflow](../.github/workflows/pages.yml) publishes the tested build after updates to the site, networking lessons or workflow reach `main`.
