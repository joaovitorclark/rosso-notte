// Hand-tokenized fixtures (simulated highlighting, not a real parser).
// Markup: ⟦class|text⟧. Classes: k keyword, f function, s string, n number, c comment,
// t type, v variable, p special, o operator, cmd command, sk/sf/se SQL keyword/function/entity,
// a0–a15 ANSI slots, b bold, h heading, lnk link, sel selection, match search match.
window.FIXTURES = {
  sql: `⟦c|-- Receita por cliente nos últimos 90 dias⟧
⟦sk|WITH⟧ recentes ⟦sk|AS⟧ (
    ⟦sk|SELECT⟧ customer_id, ⟦sf|SUM⟧(amount) ⟦sk|AS⟧ receita, ⟦sf|COUNT⟧(*) ⟦sk|AS⟧ pedidos
    ⟦sk|FROM⟧ ⟦se|analytics.orders⟧
    ⟦sk|WHERE⟧ created_at >= ⟦sf|DATEADD⟧(⟦s|'day'⟧, ⟦n|-90⟧, ⟦sf|CURRENT_DATE⟧)
      ⟦sk|AND⟧ status ⟦sk|NOT IN⟧ (⟦s|'cancelled'⟧, ⟦s|'refunded'⟧)
    ⟦sk|GROUP BY⟧ customer_id
)
⟦sk|SELECT⟧ c.name, r.receita, ⟦sf|ROUND⟧(r.receita / ⟦sf|NULLIF⟧(r.pedidos, ⟦n|0⟧), ⟦n|2⟧) ⟦sk|AS⟧ ticket
⟦sk|FROM⟧ recentes r
⟦sk|LEFT JOIN⟧ ⟦se|analytics.customers⟧ c ⟦sk|ON⟧ c.id = r.customer_id
⟦sk|ORDER BY⟧ r.receita ⟦sk|DESC⟧
⟦sk|LIMIT⟧ ⟦n|20⟧;`,

  python: `⟦k|from⟧ pyspark.sql ⟦k|import⟧ ⟦t|SparkSession⟧, functions ⟦k|as⟧ F
⟦k|from⟧ pathlib ⟦k|import⟧ ⟦t|Path⟧

⟦p|@dataclass⟧(frozen=⟦n|True⟧)
⟦k|class⟧ ⟦t|Extrato⟧:
    banco: ⟦t|str⟧
    total: ⟦t|float⟧ = ⟦n|0.0⟧

⟦k|def⟧ ⟦f|carregar⟧(spark: ⟦t|SparkSession⟧, origem: ⟦t|Path⟧) -> ⟦t|DataFrame⟧:
    ⟦s|"""Lê os extratos e normaliza as datas."""⟧
    df = spark.read.⟦f|parquet⟧(⟦t|str⟧(origem))
    ⟦k|return⟧ (
        df.⟦f|withColumn⟧(⟦s|"data"⟧, F.⟦f|to_date⟧(⟦s|"data"⟧, ⟦s|"dd/MM/yyyy"⟧))
          .⟦f|filter⟧(F.⟦f|col⟧(⟦s|"valor"⟧) != ⟦n|0⟧)  ⟦c|# remove estornos zerados⟧
    )

⟦k|if⟧ __name__ == ⟦s|"__main__"⟧:
    ⟦f|print⟧(⟦s|f"⟧⟦p|{⟧len(rows)⟦p|}⟧⟦s| linhas\\n"⟧)`,

  dbt: `⟦p|{{⟧ ⟦f|config⟧(materialized=⟦s|'incremental'⟧, unique_key=⟦s|'order_id'⟧) ⟦p|}}⟧

⟦sk|SELECT⟧
    o.order_id,
    o.customer_id,
    ⟦sf|COALESCE⟧(p.amount, ⟦n|0⟧) ⟦sk|AS⟧ amount
⟦sk|FROM⟧ ⟦p|{{⟧ ⟦f|ref⟧(⟦s|'stg_orders'⟧) ⟦p|}}⟧ o
⟦sk|LEFT JOIN⟧ ⟦p|{{⟧ ⟦f|source⟧(⟦s|'stripe'⟧, ⟦s|'payments'⟧) ⟦p|}}⟧ p ⟦sk|USING⟧ (order_id)
⟦p|{%⟧ ⟦k|if⟧ ⟦f|is_incremental⟧() ⟦p|%}⟧
⟦sk|WHERE⟧ o.updated_at > (⟦sk|SELECT⟧ ⟦sf|MAX⟧(updated_at) ⟦sk|FROM⟧ ⟦p|{{⟧ this ⟦p|}}⟧)
⟦p|{%⟧ ⟦k|endif⟧ ⟦p|%}⟧`,

  bash: `⟦c|#!/usr/bin/env bash⟧
⟦k|set⟧ -euo pipefail

⟦v|ROOT⟧=⟦s|"⟧⟦p|$(⟧⟦cmd|git⟧ rev-parse --show-toplevel⟦p|)⟧⟦s|"⟧
⟦k|for⟧ f ⟦k|in⟧ ⟦s|"⟧⟦p|$ROOT⟧⟦s|"/themes/*⟧; ⟦k|do⟧
  ⟦k|if⟧ [[ -f ⟦s|"⟧⟦p|$f⟧⟦s|"⟧ ]]; ⟦k|then⟧
    ⟦cmd|echo⟧ ⟦s|"✓ ⟧⟦p|\${f##*/}⟧⟦s|"⟧
  ⟦k|fi⟧
⟦k|done⟧
⟦cmd|uv⟧ run python scripts/build.py --check || ⟦cmd|exit⟧ ⟦n|1⟧`,

  yaml: `⟦c|# models/staging/schema.yml⟧
⟦t|version⟧: ⟦n|2⟧
⟦t|models⟧:
  - ⟦t|name⟧: ⟦s|stg_orders⟧
    ⟦t|description⟧: ⟦s|"Pedidos limpos, um por linha"⟧
    ⟦t|columns⟧:
      - ⟦t|name⟧: ⟦s|order_id⟧
        ⟦t|tests⟧: [⟦s|unique⟧, ⟦s|not_null⟧]
      - ⟦t|name⟧: ⟦s|status⟧
        ⟦t|tests⟧:
          - ⟦t|accepted_values⟧:
              ⟦t|values⟧: [⟦s|placed⟧, ⟦s|shipped⟧, ⟦s|cancelled⟧]
    ⟦t|enabled⟧: ⟦n|true⟧`,

  json: `{
  ⟦t|"name"⟧: ⟦s|"rosso-notte"⟧,
  ⟦t|"version"⟧: ⟦s|"0.1.0"⟧,
  ⟦t|"contributes"⟧: {
    ⟦t|"themes"⟧: [{ ⟦t|"uiTheme"⟧: ⟦s|"vs-dark"⟧, ⟦t|"semantic"⟧: ⟦n|true⟧ }]
  },
  ⟦t|"retries"⟧: ⟦n|3⟧,
  ⟦t|"fallback"⟧: ⟦n|null⟧
}`,

  toml: `⟦c|# palette.toml⟧
⟦k|[meta]⟧
⟦t|name⟧ = ⟦s|"Rosso Notte"⟧
⟦t|version⟧ = ⟦s|"0.1.0"⟧

⟦k|[sql.variants.heritage]⟧
⟦t|keyword⟧ = ⟦s|"amber"⟧
⟦t|function⟧ = ⟦s|"red"⟧
⟦t|strict⟧ = ⟦n|true⟧`,

  markdown: `⟦h|# Rosso Notte⟧

Tema escuro com ⟦b|vermelho como assinatura⟧, não como cor dominante.

⟦h|## Instalação⟧

⟦k|-⟧ Ghostty: copie para ⟦cmd|\`~/.config/ghostty/themes/\`⟧
⟦k|-⟧ Veja o ⟦lnk|relatório de contraste⟧ antes de mudar cores.

⟦c|> Gerado a partir de palette.toml.⟧`,
};

window.TERMINAL = `⟦a2|jv⟧ ⟦a8|in⟧ ⟦b|⟦a3|~/www/rosso-notte⟧⟧ ⟦a8|on⟧ ⟦a5| main⟧ ⟦a3|[!?]⟧
⟦a2|❯⟧ ⟦cmd|eza⟧ -l
⟦a4|drwxr-xr-x⟧  ⟦a3|-⟧ ⟦b|⟦a4|previews⟧⟧
⟦a4|drwxr-xr-x⟧  ⟦a3|-⟧ ⟦b|⟦a4|themes⟧⟧
⟦a7|.rw-r--r--⟧ ⟦a2|3.1k⟧ palette.toml
⟦a7|.rwxr-xr-x⟧ ⟦a2|1.2k⟧ ⟦a2|build.sh⟧
⟦a2|❯⟧ ⟦cmd|git⟧ status -s
⟦a3| M⟧ palette.toml
⟦a2|A ⟧ templates/claude/rosso-notte.json.j2
⟦a1|?? ⟧notes.md
⟦a2|❯⟧ ⟦cmd|uv⟧ run pytest -q
⟦a2|........⟧⟦a1|F⟧⟦a2|..⟧                                       ⟦a8|[100%]⟧
⟦a1|FAILED⟧ tests/test_contrast.py::test_comments ⟦a8|- 4.35 < 4.5⟧
⟦a1|✗ 1 failed⟧, ⟦a2|✓ 10 passed⟧ ⟦a8|in 0.42s⟧
⟦a1|✗⟧ ⟦cmd|kubectl⟧ get pods
⟦a6|NAME⟧               ⟦a6|READY⟧   ⟦a6|STATUS⟧
api-7d9f            1/1     ⟦a2|Running⟧
worker-5c2b         0/1     ⟦a3|Pending⟧`;

window.DIFF = `⟦b|diff --git a/palette.toml b/palette.toml⟧
⟦a6|@@ -21,7 +21,7 @@⟧ ⟦a8|[palette]⟧
 foreground = "#EAE4D9"
⟦del|⟦a1|-muted = "#8A8580"⟧⟧⟦del|⟦a1|-red = "#E05252"⟧⟧⟦add|⟦a2|+muted = "#8E8A85"⟧⟧⟦add|⟦a2|+red = "#E26060"⟧⟧ amber = "#D9A05B"
 green = "#8FAF85"`;
