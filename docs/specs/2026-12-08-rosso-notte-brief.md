# Rosso Notte — instruções para o agente implementador

## Missão

Crie um projeto de tema multiplataforma chamado **Rosso Notte**, com paleta centralizada, geração reproduzível de configurações e um laboratório visual para validar os destaques antes de consolidar a versão 1.0. Entregue código funcional, testes e documentação; não apenas um plano.

## Identidade visual

O tema combina a sobriedade do Vesper com a riqueza cromática do Gruvbox Dark Hard. A estética é de sofisticação industrial atemporal (*Modern Heritage*): preto carvão, texto marfim, detalhes vermelhos inspirados em carros esportivos e âmbar como contraponto quente. O vermelho é uma assinatura, não a cor dominante. Evite fundos azulados, estética pastel, excesso de roxo, gradientes decorativos e poluição visual. Não copie integralmente outros temas.

Priorize contraste, legibilidade e distinção semântica. O usuário gosta de highlights claramente identificáveis, especialmente em comandos, slash commands e interfaces de agentes de IA. SQL é uma prioridade: a proposta original com todas as palavras reservadas em vermelho não agradou. A alternativa com palavras reservadas em âmbar é apenas uma hipótese inicial, ainda não aprovada.

## Paleta inicial (v0.1)

Crie `palette.toml` como fonte única de verdade. Separe cores primitivas, tokens semânticos e a paleta ANSI. Os valores abaixo são iniciais e podem ser refinados mediante evidências de contraste e aprovação visual.

```toml
[palette]
background = "#151515"
surface = "#222222"
selection = "#39312C"
foreground = "#EAE4D9"
muted = "#8A8580"
red = "#E05252"
amber = "#D9A05B"
green = "#8FAF85"
yellow = "#E5C580"
teal = "#79B5AC"
purple = "#C29DBB"

[ansi]
black = "#222222"
red = "#E05252"
green = "#8FAF85"
yellow = "#D9A05B"
blue = "#79B5AC"
magenta = "#C29DBB"
cyan = "#8BBFB2"
white = "#EAE4D9"
bright_black = "#8A8580"
bright_red = "#FF7272"
bright_green = "#B4CF9E"
bright_yellow = "#E5C580"
bright_blue = "#A0CFC6"
bright_magenta = "#DDB8D5"
bright_cyan = "#B0DDD0"
bright_white = "#FFF8ED"
```

Os nomes ANSI são posições convencionais, não exigências de matiz. Verifique se os slots blue e cyan permanecem distinguíveis; ajuste se necessário, sem reintroduzir azul dominante.

### Semântica visual inicial

| Token | Cor inicial |
|---|---|
| Fundo / superfície | background / surface |
| Texto e variáveis | foreground |
| Comentários | muted |
| Keywords / comandos | amber |
| Funções / destaque de marca | red |
| Strings / sucesso | green |
| Constantes / avisos | yellow |
| Tipos / informações | teal |
| Elementos especiais | purple |
| Erros / remoções | red |
| Adições | green |

Separe semanticamente `accent`, `error`, `function`, `keyword` etc., mesmo quando apontarem para a mesma cor. Não confunda a paleta ANSI com o syntax highlighting: cada aplicativo pode mapear cores de maneira diferente. Não dependa somente da cor para comunicar erros ou sucesso.

## Estrutura sugerida

```text
rosso-notte/
├── palette.toml
├── pyproject.toml
├── uv.lock
├── scripts/build.py
├── templates/
│   ├── ghostty/
│   ├── helix/
│   ├── starship/
│   ├── lazygit/
│   └── vscode/
├── themes/             # artefatos gerados e versionados
├── previews/           # laboratório visual e exemplos
├── tests/
├── .github/workflows/  # CI
├── README.md
└── AGENTS.md
```

Adapte a estrutura ao repositório existente, caso haja um. Use Python 3.11+, `uv`, `tomllib` e Jinja2 (StrictUndefined). Prefira dependências pequenas. O gerador deve validar entradas, produzir resultados determinísticos, falhar claramente em caso de tokens ausentes e oferecer modo de verificação de arquivos desatualizados. Não edite manualmente os arquivos gerados.

Comandos esperados (ou equivalentes documentados):

```sh
uv sync
uv run python scripts/build.py
uv run python scripts/build.py --check
uv run pytest
```

## Fase 1 — laboratório visual e ferramentas principais

### Laboratório visual

Crie uma página local responsiva, preferencialmente HTML/CSS/JS estático e sem dependência de serviços externos. Deve carregar a paleta gerada, mostrar valores hexadecimais, permitir edição temporária das cores, restaurar padrões e exportar a proposta em TOML. A edição no navegador não deve modificar arquivos automaticamente.

Inclua previews realistas de terminal, editor, prompt, Git diff e agente de IA. Mostre código Python/PySpark, SQL, dbt/Jinja, Bash, YAML, JSON, TOML e Markdown, além de estados de erro, aviso, sucesso, seleção, busca e comentários. Use tokens de sintaxe reais ou fixtures explicitamente identificadas como simulações. Inclua uma tabela de contraste e comparação lado a lado das variantes SQL usando a mesma query.

Variantes SQL:
- Original: keywords vermelhas, funções âmbar.
- Heritage: keywords âmbar, funções vermelhas (candidata inicial).
- Signature: keywords marfim, funções âmbar, entidades vermelhas, onde o parser permitir.

Não finalize a escolha de SQL sem aprovação do usuário. Se a ferramenta não distinguir semanticamente tabelas, funções ou identificadores, documente isso e use o melhor fallback suportado.

### Ghostty

Gere `themes/ghostty/rosso-notte` com background, foreground, cursor, seleção e os 16 slots ANSI. Cursor vermelho e texto do cursor carvão. Documente instalação em `~/.config/ghostty/themes/rosso-notte` ou no diretório XDG equivalente e ativação via `theme = rosso-notte`. Verifique a sintaxe na documentação oficial da versão suportada. Não sobrescreva configurações pessoais.

### Helix

Gere `themes/helix/rosso_notte.toml`, com tokens de sintaxe, interface, seleção, cursor, statusline, diagnósticos, menus, busca, diff e modos normal/insert/select. Teste especialmente Python, SQL e Jinja/dbt; verifique o suporte real das grammars e queries de highlighting. Documente instalação e ativação com `theme = "rosso_notte"`.

### Starship

Gere uma configuração ou fragmento documentado com paleta nomeada, prompt compacto, caminho em âmbar, Git e estados de sucesso/erro distintos. Use vermelho com parcimônia. Não imponha símbolos Nerd Font sem oferecer alternativa simples. Preserve as preferências existentes do usuário através de instruções de merge.

## Fase 2 — expansão

- **Lazygit:** bordas, seleção, texto, estados Git e diffs; respeite a configuração existente.
- **VS Code:** extensão de tema instalável, manifesto, workbench colors e tokenColors/semanticTokenColors; priorize SQL, Python e Jinja. Documente empacotamento local e instalação. Não publique sem autorização.
- **Neovim:** colorscheme Lua, grupos de highlight padrão, Tree-sitter e LSP; integrações opcionais documentadas.

## Fase 3 — integrações adicionais

Investigue Zellij, tmux, Claude Code, Codex e Grok. Verifique os mecanismos oficiais de personalização das versões disponíveis. Não invente opções de configuração nem altere código interno de aplicativos para forçar cores. Diferencie suporte ANSI, truecolor e temas próprios. Quando a aplicação não oferecer customização suficiente, documente a limitação e o fallback. Não prometa que slash commands seguirão a paleta ANSI automaticamente.

## Distribuição com chezmoi

Mantenha o projeto de temas independente dos dotfiles pessoais. Documente como importar arquivos gerados via chezmoi, por exemplo com `.chezmoiexternal.toml` quando adequado, usando referências de versão fixas para instalações reproduzíveis. Forneça exemplos para Linux/macOS e, onde aplicável, Windows. Não execute `chezmoi apply` nem modifique a máquina do usuário sem autorização.

## Qualidade e testes

- Valide formato hexadecimal, existência de todos os tokens, 16 slots ANSI e arquivos gerados.
- Teste determinismo e modo `--check`; configure CI para verificar geração e testes.
- Valide TOML, JSON e YAML com parsers apropriados; confira schemas e sintaxe nas documentações oficiais.
- Calcule contraste WCAG como referência prática: procure pelo menos 4,5:1 para texto normal sobre seu fundo, inclusive comentários, e documente exceções ou ajustes propostos. Verifique seleção, cursor e diffs.
- Teste distinção entre vermelho/verde e blue/cyan ANSI; use símbolos ou rótulos complementares nos estados que controla.
- Se binários estiverem disponíveis, faça smoke tests reais. Caso contrário, identifique claramente quais integrações foram apenas validadas estaticamente.
- Não declare suporte, testes executados ou screenshots reais sem evidência.

## Ordem de execução e entregáveis

1. Inspecione o repositório e consulte a documentação oficial das ferramentas antes de implementar formatos sujeitos a mudanças.
2. Implemente a paleta, o gerador, os testes e os previews.
3. Implemente Ghostty, Helix e Starship como primeira entrega funcional.
4. Rode as verificações disponíveis e documente instalação, atualização, reversão e limitações.
5. Apresente as três variantes SQL e as decisões de contraste para aprovação. A primeira entrega pode ser uma versão `0.1.0` experimental.
6. Após aprovação visual, expanda para as demais plataformas conforme as fases. Não bloqueie a primeira entrega esperando escolhas que podem ser parametrizadas.

Ao concluir, reporte arquivos criados, comandos executados, testes e resultados reais, decisões tomadas, limitações e próximos passos. Se faltar uma ferramenta, entregue o que puder testar e explique o restante. Não publique, faça push, instale dependências globais ou sobrescreva dotfiles sem autorização explícita.
