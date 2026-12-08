# Rosso Notte

A dark theme with one palette and generated configs for terminals, editors and AI agents. Charcoal background, ivory text, a sports-car red used as a signature rather than a wash, and amber as the warm counterpoint.

**Preview, downloads and a live color editor: https://joaovitorclark.github.io/rosso-notte/**

Status: **0.1.0, experimental.** Colors may still change.

## How it works

```text
palette.toml ──► scripts/build.py ──► themes/<target>/…   (committed, never edited by hand)
   primitives        Jinja2 templates    previews/palette.js
   semantic roles    + format checks     CONTRAST.md
   16 ANSI slots
   SQL variants
```

`palette.toml` is the single source of truth: primitives (`red = "#E26060"`), semantic roles that point at primitives (`function = "red"`), the 16 ANSI slots, and the SQL variants. Every target is rendered from it, so a color changes in one place.

## Targets

| Target | Output | Checked by |
|---|---|---|
| Orca (app + terminal) | `themes/orca/` | `orca plugin validate` (Orca 1.4.292) |
| Ghostty | `themes/ghostty/rosso-notte` | `ghostty +validate-config` |
| Claude Code | `themes/claude/rosso-notte.json` | keys compared with the theme Orca writes; not yet loaded in a session |
| VS Code, Cursor | `themes/vscode/` | JSON parse and manifest check only |
| Starship | `themes/starship/rosso-notte.toml` | rendered in a prompt |
| tmux | `themes/tmux/rosso-notte.tmux` | sourced by tmux without errors |
| lazygit | `themes/lazygit/rosso-notte.yml` | YAML parse only |
| base24 (long tail) | `themes/base24/rosso-notte.yaml` | YAML parse only |

"Parse only" means the file is well-formed. It does not show that the app renders it as intended.

## Visual lab

The lab is the [project site](https://joaovitorclark.github.io/rosso-notte/); locally, open `previews/index.html` (no server needed). It shows:

- the palette;
- SQL, Python/PySpark, dbt, Bash, YAML, JSON, TOML and Markdown samples;
- a terminal and a diff;
- an agent transcript;
- the three SQL variants side by side;
- a live contrast table.

You can edit any color; the edits stay in the page. **Export TOML** gives you a `palette.toml` to paste back.

## SQL variants

SQL gets three variants. `original` is the chosen default:

| Variant | Keywords | Functions | Tables/columns |
|---|---|---|---|
| `original` (default) | red | amber | ivory |
| `heritage` | amber | red | ivory |
| `signature` | ivory | amber | red |

`[sql] default` picks the variant the other targets use. VS Code and Cursor get all three as separate themes; the default one is plain **Rosso Notte**.

## Install

Every command below copies or links a file, so you can undo it by removing that file or line. Run them from the repo root.

**Orca.** Install the plugin, then go to Settings → Appearance and choose **Rosso Notte** for the dark theme and for the terminal theme:
```sh
orca plugin install themes/orca
```
Revert: pick another theme, then `orca plugin uninstall local.rosso-notte`.

**Ghostty.** Copy the theme:
```sh
mkdir -p ~/.config/ghostty/themes
cp themes/ghostty/rosso-notte ~/.config/ghostty/themes/
```
Then add `theme = rosso-notte` to `~/.config/ghostty/config`. Revert: remove that line.

**Claude Code.** Copy the theme:
```sh
cp themes/claude/rosso-notte.json ~/.claude/themes/
```
Then pick it in `/theme`, where it shows as a custom theme (`custom:rosso-notte`). Revert: pick another theme and delete the file.

**VS Code / Cursor.** Link the extension folder. A link means a rebuild reaches the editor on the next window reload:
```sh
ln -s "$PWD/themes/vscode" ~/.vscode/extensions/rosso-notte.rosso-notte-0.1.0
ln -s "$PWD/themes/vscode" ~/.cursor/extensions/rosso-notte.rosso-notte-0.1.0
```
Then use Preferences → Color Theme. Revert: delete the links. On Windows the folder is `%USERPROFILE%\.vscode\extensions`.

**Starship, tmux, lazygit.** These tools read one config file that you already own, so they get fragments. Each fragment's header says where its lines go:
- Starship: merge the `palette` line and the `[palettes.rosso_notte]` table into `~/.config/starship.toml`.
- tmux: add `source-file /path/to/rosso-notte.tmux` to your tmux config. It also sets `@rosso_*` color options, so your own status segments can use `#[fg=#{@rosso_muted}]` and need no hex values.
- lazygit: merge the `gui.theme` block into your lazygit `config.yml`.

Revert by removing what you added.

**Everything else.** Feed `themes/base24/rosso-notte.yaml` to a [tinted-theming](https://github.com/tinted-theming) builder.

### With chezmoi

Pull the generated files into your dotfiles with a pinned tag rather than copying them. That keeps an install reproducible, and an upgrade becomes a one-line change. Example `.chezmoiexternal.toml`:

```toml
[".config/ghostty/themes/rosso-notte"]
type = "file"
url = "https://raw.githubusercontent.com/joaovitorclark/rosso-notte/v0.1.0/themes/ghostty/rosso-notte"

[".claude/themes/rosso-notte.json"]
type = "file"
url = "https://raw.githubusercontent.com/joaovitorclark/rosso-notte/v0.1.0/themes/claude/rosso-notte.json"
```

To update, change the tag and run `chezmoi apply`.

## Contrast

[`CONTRAST.md`](CONTRAST.md) is regenerated on every build, and the tests enforce these floors:

- Every text role is at least 4.5:1 on the background and on the surface. That includes comments, at 5.33 on the background.
- Every SQL role, in every variant, is at least 4.5:1.
- Every ANSI foreground slot is at least 4.5:1 on the background.
- ANSI blue and cyan are at least 30° apart in hue. They are 42° apart now.
- Code roles that sit side by side stay apart (25° of hue or 1.6:1 of brightness). That is why constants are purple: next to amber keywords, yellow blurred.

Two exceptions are reported but not enforced:

- **Text on the selection color** drops to about 4.1:1 for comments and red. The selection is kept subtle (1.29:1 against the background); a darker one would disappear.
- **Red and green** have nearly the same luminance (1.42:1 between them). Color alone cannot tell success from error for color-blind readers, so the configs this repo controls add symbols: ✓/✗ in Starship, and +/- in diffs.

## Limitations

- **Claude Code.** Code blocks, diffs and the startup banner did not follow custom themes when this was checked (Claude Code 2.1), so only the interface chrome changes.
- **Claude Code with Orca.** Orca writes its own Claude theme (`~/.claude/themes/orca.json`). With Orca's theme sync on, it can take the theme back from Rosso Notte.
- **VS Code SQL.** The built-in SQL grammar scopes few table and column names, so `signature`'s red entities appear only where the grammar marks them.
- **Jinja and dbt.** Their colors depend on the grammar extension you install. The scopes here were written from those extensions' docs and have not been checked in a running editor.
- **base24.** Its slots follow ANSI positions, not this theme's roles, so syntax colors from base24 builders will not match the editor themes.

## Development

```sh
uv sync
uv run python scripts/build.py           # regenerate after editing palette.toml or templates/
uv run python scripts/build.py --check   # exit 1 if anything generated is stale
uv run pytest
```

Contributions follow [`AGENTS.md`](AGENTS.md). The original brief is in [`docs/specs/`](docs/specs/).

## License

MIT
