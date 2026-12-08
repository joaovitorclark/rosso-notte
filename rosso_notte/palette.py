"""Load and validate palette.toml, resolving semantic tokens to hex."""
from __future__ import annotations

import re
import tomllib
from dataclasses import dataclass
from pathlib import Path

HEX = re.compile(r"^#[0-9A-Fa-f]{6}$")

ANSI_SLOTS = (
    "black", "red", "green", "yellow", "blue", "magenta", "cyan", "white",
    "bright_black", "bright_red", "bright_green", "bright_yellow",
    "bright_blue", "bright_magenta", "bright_cyan", "bright_white",
)

REQUIRED_SEMANTIC = (
    "bg", "bg_alt", "bg_selection", "fg", "fg_muted", "border", "accent", "cursor",
    "comment", "keyword", "command", "function", "string", "constant", "number", "type",
    "variable", "special", "link", "success", "warning", "info", "error",
    "added", "removed", "modified", "added_bg", "removed_bg",
)

SQL_ROLES = ("keyword", "function", "entity")


class PaletteError(ValueError):
    """palette.toml is missing a token or holds an invalid value."""


@dataclass(frozen=True)
class Palette:
    meta: dict
    primitives: dict[str, str]
    semantic: dict[str, str]          # token -> hex
    semantic_refs: dict[str, str]     # token -> primitive name
    ansi: dict[str, str]              # slot -> hex
    sql_default: str
    sql_variants: dict[str, dict]     # name -> {label, keyword, function, entity} (hex)

    @property
    def sql(self) -> dict:
        return self.sql_variants[self.sql_default]

    def context(self) -> dict:
        """Template context. `p` primitives, `s` semantic, `a` ANSI, `sql` active variant."""
        return {
            "meta": self.meta,
            "p": self.primitives,
            "s": self.semantic,
            "a": self.ansi,
            "ansi_list": [self.ansi[k] for k in ANSI_SLOTS],
            "sql": self.sql,
            "sql_variants": self.sql_variants,
            "sql_default": self.sql_default,
        }


def _hex(value: object, where: str) -> str:
    if not isinstance(value, str) or not HEX.match(value):
        raise PaletteError(f"{where}: expected #RRGGBB, got {value!r}")
    return value.upper()


def load(path: Path) -> Palette:
    data = tomllib.loads(path.read_text(encoding="utf-8"))
    for section in ("meta", "palette", "semantic", "ansi", "sql"):
        if section not in data:
            raise PaletteError(f"missing [{section}] section")

    primitives = {k: _hex(v, f"palette.{k}") for k, v in data["palette"].items()}

    def ref(name: object, where: str) -> str:
        if name not in primitives:
            raise PaletteError(f"{where}: {name!r} is not a color in [palette]")
        return primitives[name]  # type: ignore[index]

    missing = [k for k in REQUIRED_SEMANTIC if k not in data["semantic"]]
    if missing:
        raise PaletteError(f"[semantic] is missing: {', '.join(missing)}")
    semantic = {k: ref(v, f"semantic.{k}") for k, v in data["semantic"].items()}

    ansi_in = data["ansi"]
    missing = [k for k in ANSI_SLOTS if k not in ansi_in]
    extra = [k for k in ansi_in if k not in ANSI_SLOTS]
    if missing or extra:
        raise PaletteError(f"[ansi] needs exactly the 16 slots; missing={missing} extra={extra}")
    ansi = {k: _hex(ansi_in[k], f"ansi.{k}") for k in ANSI_SLOTS}

    sql = data["sql"]
    variants_in = sql.get("variants", {})
    if not variants_in:
        raise PaletteError("[sql.variants] is empty")
    variants = {}
    for name, v in variants_in.items():
        for role in SQL_ROLES:
            if role not in v:
                raise PaletteError(f"sql.variants.{name} is missing {role!r}")
        variants[name] = {"name": name, "label": v.get("label", name)} | {
            role: ref(v[role], f"sql.variants.{name}.{role}") for role in SQL_ROLES
        } | {"refs": {role: v[role] for role in SQL_ROLES}}
    default = sql.get("default")
    if default not in variants:
        raise PaletteError(f"sql.default {default!r} is not one of {sorted(variants)}")

    meta = data["meta"]
    for key in ("name", "slug", "version"):
        if key not in meta:
            raise PaletteError(f"meta.{key} is missing")

    semantic_refs = dict(data["semantic"])
    return Palette(meta, primitives, semantic, semantic_refs, ansi, default, variants)
