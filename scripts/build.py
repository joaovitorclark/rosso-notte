"""Build every theme from palette.toml.  Usage: uv run python scripts/build.py [--check]"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from rosso_notte.build import main  # noqa: E402

raise SystemExit(main())
