# Fonts

Both families are licensed under the SIL Open Font License 1.1.

| File                                | Source                               |
| ----------------------------------- | ------------------------------------ |
| `libertinus-serif-400.woff2`        | `@fontsource/libertinus-serif` 6.0.2 |
| `libertinus-serif-400-italic.woff2` | `@fontsource/libertinus-serif` 6.0.2 |
| `libertinus-serif-700.woff2`        | `@fontsource/libertinus-serif` 6.0.2 |
| `figtree-650.woff2`                 | `@fontsource-variable/figtree` 6.0.1 |

They cover printable ASCII, Latin-1, curly quotes, en and em dashes, the bullet
and the ellipsis. Any other character falls back to a system font. To add one,
extend `UNICODES` and rebuild with [fonttools](https://github.com/fonttools/fonttools)
(`pip install fonttools brotli`):

```sh
UNICODES="U+0020-007E,U+00A0-00FF,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026"

pyftsubset libertinus-serif-latin-400-normal.woff2 --flavor=woff2 \
  --unicodes="$UNICODES" --layout-features=kern,liga --no-hinting \
  --desubroutinize --output-file=libertinus-serif-400.woff2

# Figtree is pinned to a single weight before it's subset the same way.
fonttools varLib.instancer figtree-latin-wght-normal.woff2 wght=650 -o figtree-650.ttf
```
