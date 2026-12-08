"""palette.toml loading and validation."""
import re
from pathlib import Path

import pytest

from rosso_notte.palette import ANSI_SLOTS, REQUIRED_SEMANTIC, PaletteError, load

ROOT = Path(__file__).resolve().parent.parent
SOURCE = (ROOT / "palette.toml").read_text(encoding="utf-8")


def load_text(tmp_path: Path, text: str):
    path = tmp_path / "palette.toml"
    path.write_text(text, encoding="utf-8")
    return load(path)


def test_real_palette_loads():
    p = load(ROOT / "palette.toml")
    assert set(REQUIRED_SEMANTIC) <= set(p.semantic)
    assert tuple(p.ansi) == ANSI_SLOTS
    assert p.sql_default in p.sql_variants


def test_semantic_resolves_to_primitive_hex():
    p = load(ROOT / "palette.toml")
    for token, ref in p.semantic_refs.items():
        assert p.semantic[token] == p.primitives[ref]


def test_bad_hex_is_rejected(tmp_path):
    text = re.sub(r'^red = "#[0-9A-Fa-f]{6}"', 'red = "#E2606"', SOURCE, count=1, flags=re.M)
    assert text != SOURCE
    with pytest.raises(PaletteError, match="palette.red"):
        load_text(tmp_path, text)


def test_unknown_primitive_reference_is_rejected(tmp_path):
    text = re.sub(r'^keyword = "\w+"', 'keyword = "crimson"', SOURCE, count=1, flags=re.M)
    assert text != SOURCE
    with pytest.raises(PaletteError, match="crimson"):
        load_text(tmp_path, text)


def test_missing_semantic_token_is_rejected(tmp_path):
    text = re.sub(r'^comment = "\w+"\n', "", SOURCE, count=1, flags=re.M)
    assert text != SOURCE
    with pytest.raises(PaletteError, match="comment"):
        load_text(tmp_path, text)


def test_ansi_needs_exactly_sixteen_slots(tmp_path):
    text = re.sub(r'^bright_white = "#[0-9A-Fa-f]{6}"\n', "", SOURCE, count=1, flags=re.M)
    assert text != SOURCE
    with pytest.raises(PaletteError, match="bright_white"):
        load_text(tmp_path, text)


def test_sql_default_must_name_a_variant(tmp_path):
    text = re.sub(r'^default = "\w+"', 'default = "missing"', SOURCE, count=1, flags=re.M)
    assert text != SOURCE
    with pytest.raises(PaletteError, match="sql.default"):
        load_text(tmp_path, text)
