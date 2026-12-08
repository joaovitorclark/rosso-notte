# Rosso Notte for VS Code and Cursor

Generated from `palette.toml`; do not edit. One extension, three entries that differ only in SQL:

| Theme | SQL |
|---|---|
| Rosso Notte | Heritage — amber keywords, red functions |
| Rosso Notte (SQL Original) | Original — red keywords, amber functions |
| Rosso Notte (SQL Signature) | Signature — ivory keywords, amber functions, red entities |

Install without packaging (a symlink, so a rebuild updates the editor on reload):
```sh
ln -s "$PWD" ~/.vscode/extensions/rosso-notte.rosso-notte-0.1.0
ln -s "$PWD" ~/.cursor/extensions/rosso-notte.rosso-notte-0.1.0
```
Reload the window, then Preferences → Color Theme.
