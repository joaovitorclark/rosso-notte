"""Generated targets: determinism, staleness check, parseable formats, known keys."""
import json
import shutil
import tomllib
from pathlib import Path

import pytest
import yaml

from rosso_notte import build
from rosso_notte.palette import load

ROOT = Path(__file__).resolve().parent.parent
KNOWN = Path(__file__).resolve().parent / "known"


def known(name: str) -> set[str]:
    lines = (KNOWN / name).read_text(encoding="utf-8").splitlines()
    return {line for line in lines if line and not line.startswith("#")}


@pytest.fixture(scope="module")
def files():
    return build.render(load(ROOT / "palette.toml"))


def test_render_is_deterministic(files):
    assert build.render(load(ROOT / "palette.toml")) == files


def test_committed_outputs_are_fresh():
    assert build.main(["--check"]) == 0


def test_check_reports_stale_output(tmp_path, monkeypatch):
    shutil.copytree(ROOT / "templates", tmp_path / "templates")
    shutil.copy(ROOT / "palette.toml", tmp_path / "palette.toml")
    monkeypatch.setattr(build, "ROOT", tmp_path)
    assert build.main(["--palette", str(tmp_path / "palette.toml")]) == 0
    assert build.main(["--check", "--palette", str(tmp_path / "palette.toml")]) == 0
    (tmp_path / "themes/ghostty/rosso-notte").write_text("edited by hand\n")
    assert build.main(["--check", "--palette", str(tmp_path / "palette.toml")]) == 1


def test_invalid_palette_exits_2(tmp_path):
    bad = tmp_path / "palette.toml"
    bad.write_text("[meta]\nname = 'x'\n")
    assert build.main(["--check", "--palette", str(bad)]) == 2


def test_every_target_parses(files):
    for path, text in files.items():
        if path.endswith(".json"):
            json.loads(text)
        elif path.endswith(".toml"):
            tomllib.loads(text)
        elif path.endswith((".yml", ".yaml")):
            yaml.safe_load(text)


def test_one_vscode_theme_per_sql_variant(files):
    palette = load(ROOT / "palette.toml")
    pkg = json.loads(files["themes/vscode/package.json"])
    declared = {t["path"].removeprefix("./") for t in pkg["contributes"]["themes"]}
    expected = {f"themes/rosso-notte-{v}-color-theme.json" for v in palette.sql_variants}
    assert declared == expected
    for rel in expected:
        assert f"themes/vscode/{rel}" in files


def test_claude_theme_uses_only_known_keys(files):
    theme = json.loads(files["themes/claude/rosso-notte.json"])
    assert theme["base"] == "dark"
    assert set(theme["overrides"]) <= known("claude-theme-keys.txt")


def test_orca_theme_uses_only_accepted_tokens(files):
    theme = json.loads(files["themes/orca/themes/dark.json"])
    assert set(theme["tokens"]) <= known("orca-theme-tokens.txt")


def test_orca_terminal_has_sixteen_colors(files):
    term = json.loads(files["themes/orca/terminal/dark.json"])["terminal"]
    palette = load(ROOT / "palette.toml")
    for slot in palette.ansi:
        camel = slot.split("_")[0] + "".join(w.title() for w in slot.split("_")[1:])
        assert term[camel] == palette.ansi[slot]


@pytest.mark.skipif(shutil.which("orca") is None, reason="orca CLI not installed")
def test_orca_plugin_validates():
    import subprocess

    result = subprocess.run(["orca", "plugin", "validate", str(ROOT / "themes/orca")], capture_output=True, text=True)
    assert result.returncode == 0, result.stdout + result.stderr


GHOSTTY = shutil.which("ghostty") or next(
    (p for p in ["/Applications/Ghostty.app/Contents/MacOS/ghostty"] if Path(p).exists()), None
)


@pytest.mark.skipif(GHOSTTY is None, reason="ghostty not installed")
def test_ghostty_theme_validates(tmp_path):
    import subprocess

    config = tmp_path / "config"
    config.write_text(f"theme = {ROOT / 'themes/ghostty/rosso-notte'}\n")
    result = subprocess.run([GHOSTTY, "+validate-config", f"--config-file={config}"], capture_output=True, text=True)
    assert result.returncode == 0, result.stdout + result.stderr
