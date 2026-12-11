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

## What this is

A hand-written portfolio site. No framework, no bundler, no analytics, no fonts
loaded from a third party — one `index.html` that GitHub Pages serves directly.

The page is ~35 KB of HTML, CSS and JavaScript in a single file. It needs no
build step, and a `<noscript>` block keeps the six featured projects reachable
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

## Accessibility

`prefers-reduced-motion: reduce` is honoured everywhere it matters: the canvas
draws a single static frame instead of animating, reveals resolve instantly,
counters jump to their final value, and pointer tilt is never bound. Decorative
layers are `aria-hidden`. Focus rings are left intact. There is no horizontal
overflow at 580 px or at desktop widths.

## Structure

| File | Role |
| --- | --- |
| `index.html` | The entire site — markup, styles, content dictionaries, canvas |
| `og.png` | 1200×630 social preview, built by the script below |
| `tools/make-og.py` | Regenerates `og.png`; reads the colour tokens out of `index.html` so the card cannot drift from the site |
| `README.md` | This file |

`og.png` is a build output, not a hand-edited asset:

```bash
python3 tools/make-og.py   # deterministic; two runs produce the same bytes
```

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
- **Projects** are the `PROJECTS` array: repo id, accent colour, source link,
  optional live link. Descriptions come from `DICT[lang].projects[id]`.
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
`aria-hidden`; 580 px'te de masaüstünde de yatay taşma yok.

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
