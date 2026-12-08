"""Readability floors the palette must keep."""
from pathlib import Path

import pytest

from rosso_notte import contrast
from rosso_notte.build import TEXT_TOKENS
from rosso_notte.palette import load

ROOT = Path(__file__).resolve().parent.parent
PALETTE = load(ROOT / "palette.toml")


def test_ratio_reference_values():
    assert contrast.ratio("#000000", "#FFFFFF") == pytest.approx(21.0)
    assert contrast.ratio("#777777", "#777777") == pytest.approx(1.0)


@pytest.mark.parametrize("token", TEXT_TOKENS)
@pytest.mark.parametrize("ground", ["bg", "bg_alt"])
def test_text_tokens_reach_aa(token, ground):
    s = PALETTE.semantic
    assert contrast.ratio(s[token], s[ground]) >= 4.5


@pytest.mark.parametrize("variant", sorted(PALETTE.sql_variants))
def test_sql_roles_reach_aa(variant):
    v = PALETTE.sql_variants[variant]
    for role in ("keyword", "function", "entity"):
        assert contrast.ratio(v[role], PALETTE.semantic["bg"]) >= 4.5


def test_blue_and_cyan_stay_apart():
    a = PALETTE.ansi
    assert contrast.hue_distance(a["blue"], a["cyan"]) >= 30


def test_ansi_foreground_slots_are_legible():
    a, bg = PALETTE.ansi, PALETTE.semantic["bg"]
    for slot in a:
        if slot == "black":
            continue
        assert contrast.ratio(a[slot], bg) >= 4.5, slot


@pytest.mark.parametrize("a,b", [("keyword", "constant"), ("keyword", "function"), ("function", "constant"),
                                 ("type", "special"), ("keyword", "type")])
def test_adjacent_code_roles_stay_apart(a, b):
    # Theme 2 ("Pontual", 2026-12-08) moved constants off yellow: amber keywords and yellow constants were 8° apart.
    s = PALETTE.semantic
    assert contrast.hue_distance(s[a], s[b]) >= 25 or contrast.ratio(s[a], s[b]) >= 1.6
