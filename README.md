# RELink Site

RELink（Real Entity Link）の公式紹介サイト。機器IDから現在の記述・利用可能な機能を発見する仕組みと、用途、導入前後の違い、参照実装の現状を紹介します。

- [日本語トップ](https://ranmaru50.github.io/relink-site/) / [English overview](https://ranmaru50.github.io/relink-site/en/)
- [日本語技術ガイド](https://ranmaru50.github.io/relink-site/smart-home.html) / [English guide](https://ranmaru50.github.io/relink-site/en/smart-home.html)
- [Reference Lab（L1 / Pico 2 W）](https://github.com/ranmaru50/relink-reference-lab/tree/v0.3.0) / [自環境へのセットアップ](https://github.com/ranmaru50/relink-reference-lab/blob/v0.3.0/docs/integrated-setup.ja.md)

## Guides and samples

- Browser demo: [日本語](demo.html) / [English](en/demo.html). Read the same AR-XML inline without downloading it; then optionally request the bundled mock JSON. The demo uses the [pinned, same-origin Web Runtime release](assets/vendor/README.md). No Resolver, external endpoint, or device is contacted.

- Applications: [日本語](applications.html) / [English](en/applications.html), with a read-only meeting-room AR-XML and JSON fixture.
- Service providers: [日本語](providers.html) / [English](en/providers.html), with an onboarding and change checklist.
- AI engineers: [日本語](ai.html) / [English](en/ai.html), with a local Python example for missing targets, stale observations, and denied reads.

The room, hotel, and logistics examples use illustrative data; they do not represent live deployments. The public demos only read fixtures or show fixed sample responses. They do not serve a live device API or use an AI service. See the [Reference Lab repository](https://github.com/ranmaru50/relink-reference-lab/tree/v0.3.0) for the Pico 2 W reference setup.

## Implementation status

Resolver Core 0.1 L1 is used by the Pico 2 W reference implementation. Resolver L2 remains a 0.1 draft with an alpha implementation at v0.1.0-alpha.1. Web Runtime v0.3.0 implements AR-XML Core 0.1 Draft 5 and explicit capability invocation. Reference Lab v0.3.0 combines the L1/Draft 5 path with a separate L2 preview that does not load AR-XML or operate the device. The independent Testbed maintains separate coverage for L1 and the L2 draft. These implementations do not establish full conformance or production authorization.

## Local preview and deployment

No build step or dependency install is needed.

```sh
python3 -m http.server 8080
```

Open <http://localhost:8080/>. Check the overview, role guides, and technical guide in both languages, preferably at desktop and mobile widths. The repository root of `main` is published via GitHub Pages. Check the Pages deployment and the public overview and guide URLs after merging.

## Maintenance

- Keep Japanese and English content in sync. Preserve the existing page URLs and legacy fragments; these URLs may be bookmarked.
- `favicon.svg` is the canonical icon, shared by all pages and used in the masthead. Keep it unchanged.
- `styles.css` is the shared layout and styling. The site has no runtime JavaScript, external fonts, or third-party assets.
- Verify status changes against the [Resolver](https://github.com/ranmaru50/relink-resolver), [Web Runtime](https://github.com/ranmaru50/relink-web-runtime), [Reference Lab](https://github.com/ranmaru50/relink-reference-lab) and [Testbed](https://github.com/ranmaru50/relink-testbed). Distinguish releases from drafts, and signed resolution from permission to operate a device. Link only to the project repositories, published examples, and setup instructions, not to individual deployments.
