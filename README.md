# engincanklmci.github.io

The public portfolio of **Engincan Kelemci** — game developer and full-stack engineer.

**Live at → https://engincanklmci.github.io**

<p>
  <img alt="zero dependencies" src="https://img.shields.io/badge/dependencies-0-b8912d?style=for-the-badge">
  <img alt="one file" src="https://img.shields.io/badge/site-in_one-HTML-7c6ff0?style=for-the-badge">
  <img alt="EN / TR" src="https://img.shields.io/badge/lang-EN%20%C2%B7%20TR-2f855a?style=for-the-badge">
  <img alt="pages" src="https://img.shields.io/badge/GitHub-Pages-f0a949?style=for-the-badge&logo=github&logoColor=white">
</p>

---

## Upstate Interactive

Upstate Interactive is one person in Istanbul making small browser games. Each one ships as a
single HTML file: no build step, no dependencies, no downloaded assets. What you see is drawn on
a `<canvas>` at runtime; what you hear is synthesised with Web Audio.

### Play them in the browser now

| Game | The verb | Source | Play |
| --- | --- | --- | --- |
| **KEYRING** | tap the ring where a key crosses the mark — six piano pieces built from fixed seeds, outer lane bass, inner lane treble | [repo](https://github.com/engincanklmci/keyring) | [live](https://engincanklmci.github.io/keyring/) |
| **Cafe Rush** | tap the item a customer ordered before their patience runs out; coins buy upgrades between shifts | [repo](https://github.com/engincanklmci/cafe-rush) | [live](https://engincanklmci.github.io/cafe-rush/) |
| **LAMPLIGHT** | press once as a flare passes the primed lamp, and light the whole ring | [repo](https://github.com/engincanklmci/lamplight) | [live](https://engincanklmci.github.io/lamplight/) |

### Other open work

[cozy-arcade-sfx](https://github.com/engincanklmci/cozy-arcade-sfx) — 24 CC0 UI and arcade
sounds as 16-bit mono WAVs, rebuilt byte-for-byte by one Python script, with a self-contained
preview page. [gitfit](https://github.com/engincanklmci/gitfit),
[readmefit](https://github.com/engincanklmci/readmefit) and
[shiplog](https://github.com/engincanklmci/shiplog) — zero-dependency Node CLIs, each in one file.

### How this work is made

Development is AI-assisted: the files in these repositories were written and iterated with an AI
coding assistant, and the measurements quoted in their READMEs come from headless test runs rather
than estimates. Direction, tuning judgement and the final pass are human. Games are published
under [Upstate Interactive on itch.io](https://engincanklmci.itch.io).

## What this is

A hand-written portfolio site. No framework, no bundler, no analytics, no fonts
loaded from a third party — one `index.html` that GitHub Pages serves directly.

The page is ~39 KB of HTML, CSS and JavaScript in a single file (12.6 KB gzipped).
It needs no build step, and a `<noscript>` block keeps the eight projects reachable
when JavaScript is off.

## How it works

**The background field.** A fixed full-viewport `<canvas>` runs a drifting
constellation: particles bounce off the viewport edges, link to neighbours
inside a distance threshold, and are pushed away from the pointer. Particle
count scales with viewport area and is capped at 96, so a phone and a 5K
display pay roughly the same cost. The loop is cancelled on
`visibilitychange` and never runs in the background.

**Bilingual interface.** The `EN` / `TR` button swaps every string through a flat
dictionary — including the project descriptions, which are written twice rather
than translated on the fly. The choice is persisted in `localStorage` and
`<html lang>` follows it, so screen readers and search engines get the right
language.

**Card tilt and light.** Work cards track the pointer to move a radial highlight
and apply a small `perspective` rotation. Bound only when the device reports
`hover` and the user has not asked for reduced motion.

**Reveal on scroll.** Sections fade and rise into place through one shared
`IntersectionObserver` that unobserves after firing. Stat counters animate once,
with an eased ramp.

**Scroll spy.** The nav highlights the section you are actually reading using a
second observer with a narrow root margin.

**Play, not read.** Each project card carries two targets: the card itself opens
the repository, and a pill in the header opens the running thing. The pill is
labelled `Play` for the three games, `Get` for the sound pack and `Open` for the
web app, because a single `LIVE` badge on all five said nothing about what
clicking it would do. Nesting an anchor inside an anchor is invalid HTML, so the
card's own link is a stretched pseudo-element over the whole surface and the pill
sits above it in the stacking order.

**Layout that follows the device.** Two queries do the work that a width breakpoint
cannot. `(orientation: landscape) and (max-height: 560px)` compresses the hero —
a phone on its side has 390 px of height, and at desktop scale the play button was
landing below the fold on the first screen a visitor sees. `(pointer: coarse)`
raises the nav links, the language pill, the footer links and the play pill to 44
px, because those were built for a cursor. Both are measured, not assumed: the
harness turns on Chrome's touch emulation, without which `pointer: coarse` never
matches and the whole rule set goes untested.

## Accessibility

`prefers-reduced-motion: reduce` is honoured everywhere it matters: the canvas
draws a single static frame instead of animating, reveals resolve instantly,
counters jump to their final value, and pointer tilt is never bound. Decorative
layers are `aria-hidden`. Focus rings are left intact.

## Structure

| File | Role |
| --- | --- |
| `index.html` | The entire site — markup, styles, content dictionaries, canvas |
| `og.png` | 1200×630 social preview, built by the script below |
| `tools/make-og.py` | Regenerates `og.png`; reads the colour tokens out of `index.html` so the card cannot drift from the site |
| `tools/shots-site.cjs` | Layout gate: five viewports, touch emulation, screenshots and assertions |
| `README.md` | This file |

`og.png` is a build output, not a hand-edited asset:

```bash
python3 tools/make-og.py   # deterministic; two runs produce the same bytes
```

## Testing

```bash
node tools/shots-site.cjs
```

Headless Chrome over CDP, at 1440×900, 1024×768, 390×844, 844×390 and 360×640,
writing a hero and a work-grid screenshot per viewport to `/tmp/upstate/site-viewports`.
It asserts: no horizontal document overflow; no anchor or button under 44 px on the
touch viewports; no body text under 12.5 px; six or more cards rendered, five of them with a
live pill whose href differs from the card's source link; no nested anchors; every live
href absolute; that the hero pill points at KEYRING; and that switching to Turkish leaves an
`Oyna` pill on the cards (the full set is `Oyna, Oyna, Oyna, Al, Aç`) rather than English words
stranded in a Turkish page.

A card title link is a 22 px box whose `::after` is stretched over the whole card, so
the box is not the target — the gate measures the pseudo-element's containing block,
otherwise it would fail a hit area no user ever has to find. Latest run: `HATALAR: yok`.

## Quick start

```bash
git clone https://github.com/engincanklmci/engincanklmci.github.io
cd engincanklmci.github.io
python3 -m http.server 8822
```

Open http://127.0.0.1:8822 — no install step exists because there is nothing to
install.

## Configuring the content

- **Copy** lives in the `DICT` object, one key per string, `en` and `tr` side by
  side. Keys starting with `data-i18n-html` may contain markup.
- **Projects** are the `PROJECTS` array: repo id, accent colour, source link, and an
  optional `live` link with a `badge` key (`play`, `get` or `open`) that picks the pill
  label from the dictionary. Descriptions come from `DICT[lang].projects[id]`.
- **Stack** is the `BELT` array of `[group, [tools]]` pairs; group names are
  translated through `DICT[lang].groups`.
- **Palette** is the `:root` custom-property block — amber, sage, clay and sky
  over a charcoal base.

---

## Türkçe

Bu, sitenin kendisi: tek bir `index.html`, framework yok, paketleyici yok,
üçüncü taraftan yüklenen yazı tipi veya analitik yok. GitHub Pages dosyayı
olduğu gibi sunuyor.

Sayfadaki etkileşimler: arka planda imleçten kaçan ve birbirine bağlanan
parçacıklardan oluşan bir **takımyıldız alanı** (canvas), tüm metni ve proje
açıklamalarını çeviren **EN / TR düğmesi** (tercih `localStorage`'a
yazılıyor ve `<html lang>` ona uyuyor), imleci izleyen **eğilen proje
kartları**, kaydırmayla beliren bölümler ve tek seferlik **sayaç animasyonları**.

`prefers-reduced-motion: reduce` açıksa canvas tek bir duraç kare çiziyor,
geçişler anında çözülüyor, kart eğimi hiç bağlanmıyor. Dekoratif katmanlar
`aria-hidden`. Düzen cihazı takip ediyor: telefon yan çevrildiğinde (390 px yükseklik)
hero sıkışıyor ve «Oyna» düğmesi ilk ekranın altında kalmıyor, dokunmatik cihazlarda
ise menü bağlantıları, dil düğmesi ve «Oyna / Al / Aç» pilleri 44 px'e çıkıyor.
`node tools/shots-site.cjs` beş viewport'ta hem ekran görüntüsü üretiyor hem de
yatay taşma, dokunma hedefi ve çeviri eksikliklerini doğruluyor.

Metinler `DICT` nesnesinde, projeler `PROJECTS` dizisinde, teknoloji listesi
`BELT` dizisinde tutulur. Yerelde çalıştırmak için kurulum adımı yok — bir
statik sunucu yeter.

---

Part of [engincanklmci's](https://github.com/engincanklmci) public work.
See [Cafe Rush](https://github.com/engincanklmci/cafe-rush) and
[gitfit](https://github.com/engincanklmci/gitfit).

## Contributing

Fork it, edit `index.html`, open a pull request. The most useful contributions are
the Turkish strings — a native ear catches phrasings I would not. Keep the two
constraints that define the file: no dependencies, and no second request to any
third-party host.

## License

MIT — see [LICENSE](LICENSE).
