# NusaDB website and documentation

The public site for [NusaDB](https://github.com/nusadb/nusadb), a relational database
engine written from scratch in Rust, served at <https://nusadb.com/>. Static HTML, CSS and JavaScript: no framework, no
build step, no dependencies to install.

## Layout

```
index.html              Landing page
404.html                Served by Pages for any missing path (absolute links only)
docs/
  index.html            Documentation overview and architecture
  getting-started.html  Install, connect, create, load and export
  internals.html        How it works: page layout, versions, log frame, checkpoints
  sql.html              Types, statements, and NusaDB's own behaviours
  transactions.html     Isolation, conflicts and retries, savepoints
  clients.html          Drivers, connection settings, TLS and SCRAM
  configuration.html    Server flags, resource defaults, systemd, metrics, backup
  limits.html           Capacity, log growth, restart time, what is missing
css/style.css           The whole design system
js/main.js              Theme toggle, navigation, copy buttons, tabs, page contents,
                        chart tooltips, the write-path figure on the home page
img/                    Logo files, favicon, touch icon and the social card
fonts/                  The two web fonts (latin subsets) and their licences
sitemap.xml, robots.txt For search engines; update lastmod when a page changes
```

## Running it locally

Open `index.html` in a browser, or serve the directory so that relative paths and
directory indexes behave the way they will in production:

```bash
python -m http.server 8000
# or
npx serve .
```

## Design notes

The brand palette is the four blues of the mark, the same as in the desktop app: navy
`#0D47A1`, blue `#2196F3`, light `#90CAF9` and pale `#E3F2FD`. The page is white. Navy is for
headings, key figures and the panels that carry real output (the hero transcript and every code
block). Blue is the accent for rules, focus and chart marks; it is too light to carry text on
white, so buttons use `#1976D2` (white on it is AA) and links `#1565C0`. Light blue is the text
and accent colour on navy, and `#E3F2FD` is used for hover and selected states, inline code and
the one quiet section, Install. Every other value is a tint or shade of those four, except one
amber used only for caution notes and the refused commit. Every colour is a token on `:root`,
redefined for the dark theme (navy-black grounds). Contrast ratios are listed at the top of
`css/style.css`. The page follows the operating system's colour scheme, and the toggle overrides
it and is remembered in `localStorage`.

Text is Plus Jakarta Sans, from an Indonesian type foundry, at 700 with tight tracking for
headings. Code, flags, file names, byte fields and section labels are JetBrains Mono with
ligatures turned off, so `<=` in a transcript stays two characters. Both are served from
`fonts/` (latin subsets of the variable fonts, SIL Open Font License, licences alongside), so
the first paint needs no third-party request. The home page preloads the text face, which
removes the layout shift its hero showed when the face arrived (CLS 0.072 without, 0 with, on the
same throttled run); the docs pages measured faster without the preload and shift no more than 0.003. The hyphen alone is
taken from a system face, because the one in Plus Jakarta Sans is long enough to read as a dash
in `0.1.0-beta.22`.

The logo is an isometric N in three blues next to the NusaDB wordmark. The originals are the
owner's files; `img/` holds copies reduced to their shapes (no metadata, the wordmark's
coordinates folded out of its transform), checked to render the same as the originals. The mark
is inlined in the header and footer of every page with its faces as tokens, so it repaints in the
dark theme; the wordmark is painted through a CSS mask in the heading colour, with the name in
type as the fallback. `img/nusadb-mark.svg` is the favicon, with `favicon-32.png` and
`apple-touch-icon.png` as raster fallbacks. Published PNGs carry only the image chunks.

Diagrams are inline SVG drawn with classes (`d-box`, `d-txt`, `d-line-sig` and so on), so every
ground comes from the same tokens. Field and file names in them are set in the mono face and
descriptions in the text face. Fig. 1 on the home page is the only animated element: it steps
through a write, a commit and a checkpoint, has pause and step buttons, starts only when it is on
screen, and stays still when the reader prefers reduced motion. Every page works without
JavaScript: tab panels then show one under another and the figure shows its pre-checkpoint state.

The hero shows two `nusadb-cli` sessions against one server as a timeline: rows are steps,
columns are sessions, and within a row session 1 ran first. It is a table on a navy panel, the
one dark surface above the fold, and on a phone it becomes one column. Session output on
the home page and in the docs was produced by the release binary and is pasted unedited, apart from
trimmed `ls` columns and the shell's connection banner. Measured numbers carry the date, the build and the
machine they were measured on.

## Editing

The documentation pages share one shell: masthead, sidebar, breadcrumb, contents and
footer. When adding a page, copy an existing one in `docs/`, then add it to three places
so navigation stays consistent:

1. the sidebar group it belongs to, in every `docs/*.html` file
2. the previous and next links on its neighbours
3. the footer column on `index.html`

Bump the `?v=` string on `style.css` and `main.js` in every page when either file changes, so
browsers fetch the new copy.

Each page has its own `<title>`, description, canonical URL, Open Graph and Twitter tags and
JSON-LD (Organization and SoftwareApplication on the home page, BreadcrumbList on the docs). On
a release, the version appears in the home page description, its JSON-LD `softwareVersion`, the
hero release line, the `docker run` commands and the Install section, the docs sidebar
(`side-ver`, with the engine commit), the docs footers, the overview page and the getting-started
`version()` output.

`js/main.js` builds the on-page contents list from `h2` and `h3` elements that carry an
`id`, so give every section heading one. Code samples use this shape, and the copy button
puts the text content on the clipboard, which is why the syntax spans do not interfere:

```html
<div class="code">
  <div class="code-bar">
    <span>sql</span>
    <button class="copy" type="button"><em>Copy</em></button>
  </div>
  <pre><span class="k">SELECT</span> 1;</pre>
</div>
```

The span classes are `k` for keywords, `s` for literals, `c` for comments and `o` for
sample output.

## What belongs here

Only behaviour the engine actually has. If something is planned but not built, it goes on
the limits page rather than the feature list, and measured figures state the conditions
they were measured under. The site is read by people deciding whether to trust the engine
with their data, so an overstatement costs more than a missing paragraph.

## Deployment

Pushing to `main` publishes the repository root through GitHub Pages
(`.github/workflows/pages.yml`). `.nojekyll` keeps Pages from reinterpreting the files.

## Licence

Apache-2.0, matching the engine.
