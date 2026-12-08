# rosso-notte

A theme generator. `palette.toml` → `scripts/build.py` (Jinja2 templates in `templates/`) → committed files in `themes/`, `previews/palette.js` and `CONTRAST.md`.

## Change loop
1. Edit `palette.toml` or a template. Generated files are build output; a hand edit is overwritten on the next build and fails `--check`.
2. `uv run python scripts/build.py`, then `uv run pytest -q -rs`. Both must be green before a commit; CI runs `build.py --check` and the same tests.
3. For a color change, open `previews/index.html` and look at it. The tests prove contrast, not taste.

`previews/` is also the public site: `.github/workflows/pages.yml` publishes it with `themes/` beside it on every push to `main`. Its text is English and public, so keep personal details (profile names, paths, accounts) out of the fixtures.

## Palette rules
- Templates name **semantic roles** (`s.keyword`, `s.error`); only `[semantic]` names primitives. A new role goes in `REQUIRED_SEMANTIC` in `rosso_notte/palette.py`.
- Red is the signature, used sparingly: accent, cursor, functions, errors. Amber carries commands and keywords; SQL follows its own `[sql]` variant instead. Constants and numbers are purple and specials steel (theme "Pontual", chosen by the user on 2026-12-08 out of six full presets). Backgrounds stay neutral charcoal: no blue tint, no pastel, no gradients.
- Text roles hold 4.5:1 on `bg` and `bg_alt` (`tests/test_contrast.py`). When a color fails, adjust the color; record any deliberate exception in `CONTRAST.md`'s generator text.
- Red and green are close in luminance: any state this repo colors (prompt success/error, diffs) also carries a symbol.

## Decisions the user owns
- The SQL variant (`[sql] default`): the user chose `original` (red keywords, amber functions) on 2026-12-08. Changing it is the user's call; propose alternatives in the lab.
- Publishing (VS Code Marketplace, Orca catalog), tags and pushes.
- Anything that writes outside this repo: installing a theme, editing `~/.config`, `~/.claude`, editor extension folders, or running `chezmoi apply`.

## Target facts
These are not discoverable from the files:
- **Orca:** it rejects theme tokens outside its allow-list (`--destructive` was refused), and `tests/known/orca-theme-tokens.txt` holds the tokens that `orca plugin validate` has accepted. Adding a token means running `orca plugin validate themes/orca`, then updating that list.
- **Claude Code:** it ignores unknown override keys without any warning. `tests/known/claude-theme-keys.txt` is copied from the theme file Orca generates; refresh it from `~/.claude/themes/orca.json` when Claude Code adds keys.
- **Evidence:** the README's "Checked by" column records what was actually run against each target. When you add a target, describe it the same way, and write "parse only" when nothing ran it.
