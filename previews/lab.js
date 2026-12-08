// Rosso Notte Lab. Reads window.ROSSO_NOTTE (palette.js) and FIXTURES (fixtures.js).
// Edits live in memory only; "Export TOML" produces a palette.toml to paste back.
(() => {
  const DEFAULT = window.ROSSO_NOTTE;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let state = clone(DEFAULT);
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;

  // ── markup parser: ⟦cls|text⟧, nestable → DOM nodes (text only, no HTML injection)
  function parse(src) {
    const frag = document.createDocumentFragment();
    let i = 0;
    function parseInto(parent, inTag) {
      let buf = "";
      const flush = () => { if (buf) { parent.appendChild(document.createTextNode(buf)); buf = ""; } };
      while (i < src.length) {
        const ch = src[i];
        if (ch === "⟦") {
          flush();
          const bar = src.indexOf("|", i);
          const span = document.createElement("span");
          span.className = src.slice(i + 1, bar);
          i = bar + 1;
          parseInto(span, true);
          parent.appendChild(span);
        } else if (ch === "⟧" && inTag) {
          i++; flush(); return;
        } else { buf += ch; i++; }
      }
      flush();
    }
    parseInto(frag, false);
    return frag;
  }
  const render = (el, src) => { el.replaceChildren(parse(src)); };

  // ── colors → CSS variables
  function resolveSemantic() {
    const out = {};
    for (const [tok, ref] of Object.entries(state.semanticRefs)) out[tok] = state.primitives[ref];
    return out;
  }
  function applyVars() {
    const sem = resolveSemantic();
    for (const [k, v] of Object.entries(state.primitives)) root.style.setProperty(`--p-${k}`, v);
    for (const [k, v] of Object.entries(sem)) root.style.setProperty(`--s-${k}`, v);
    for (const [k, v] of Object.entries(state.ansi)) root.style.setProperty(`--a-${k}`, v);
    document.querySelectorAll("[data-variant]").forEach((el) => {
      const refs = state.sql.variants[el.dataset.variant].refs;
      for (const role of ["keyword", "function", "entity"]) el.style.setProperty(`--sql-${role}`, state.primitives[refs[role]]);
    });
    const main = $("editor");
    const refs = state.sql.variants[state.sql.default].refs;
    for (const role of ["keyword", "function", "entity"]) main.style.setProperty(`--sql-${role}`, state.primitives[refs[role]]);
    renderContrast(sem);
    renderAgent();
  }

  // ── swatches
  function swatch(group, key, value, onChange) {
    const wrap = document.createElement("label");
    wrap.className = "swatch";
    const input = document.createElement("input");
    input.type = "color"; input.value = value.toLowerCase();
    input.setAttribute("aria-label", `${group} ${key}`);
    const name = document.createElement("span"); name.className = "name"; name.textContent = key;
    const hex = document.createElement("input"); hex.className = "hex"; hex.value = value.toUpperCase();
    hex.setAttribute("aria-label", `${key} hex`); hex.spellcheck = false;
    const set = (v) => {
      if (!/^#[0-9a-fA-F]{6}$/.test(v)) return;
      input.value = v.toLowerCase(); hex.value = v.toUpperCase();
      wrap.classList.toggle("changed", v.toUpperCase() !== DEFAULT[group][key].toUpperCase());
      onChange(v.toUpperCase());
    };
    input.addEventListener("input", () => set(input.value));
    hex.addEventListener("change", () => set(hex.value.trim()));
    wrap.append(input, name, hex);
    return wrap;
  }
  function renderSwatches() {
    $("swatches").replaceChildren(...Object.entries(state.primitives).map(([k, v]) =>
      swatch("primitives", k, v, (nv) => { state.primitives[k] = nv; applyVars(); })));
    $("ansi").replaceChildren(...Object.entries(state.ansi).map(([k, v]) =>
      swatch("ansi", k, v, (nv) => { state.ansi[k] = nv; applyVars(); })));
  }

  // ── SQL comparison
  function renderSql() {
    $("sql-default").textContent = state.sql.default;
    const cards = Object.entries(state.sql.variants).map(([name, v]) => {
      const card = document.createElement("div"); card.className = "variant"; card.dataset.variant = name;
      const h = document.createElement("h3"); h.textContent = name + (name === state.sql.default ? " · default" : "");
      const p = document.createElement("p"); p.textContent = v.label;
      const pre = document.createElement("pre"); pre.className = "code"; render(pre, FIXTURES.sql);
      card.append(h, p, pre);
      return card;
    });
    $("sql-compare").replaceChildren(...cards);
  }

  // ── editor tabs
  const LANGS = [["sql", "SQL"], ["dbt", "dbt / Jinja"], ["python", "Python / PySpark"], ["bash", "Bash"],
                 ["yaml", "YAML"], ["json", "JSON"], ["toml", "TOML"], ["markdown", "Markdown"]];
  function renderTabs() {
    const tabs = LANGS.map(([key, label], idx) => {
      const b = document.createElement("button"); b.type = "button"; b.role = "tab"; b.textContent = label;
      b.setAttribute("aria-selected", idx === 0);
      b.addEventListener("click", () => {
        tabs.forEach((t) => t.setAttribute("aria-selected", t === b));
        render($("editor"), FIXTURES[key]);
      });
      return b;
    });
    $("lang-tabs").replaceChildren(...tabs);
    render($("editor"), FIXTURES.sql);
  }

  // ── agent simulation (Claude Code tokens from themes/claude/rosso-notte.json)
  function renderAgent() {
    const sem = resolveSemantic(); const P = state.primitives;
    const el = $("agent");
    el.replaceChildren();
    const row = (cls, src) => { const d = document.createElement("div"); d.className = "row " + (cls || ""); render(d, src); el.appendChild(d); return d; };
    row("you", "⟦k|›⟧ review palette.toml and run the tests");
    row("", "⟦f|⏺⟧ I'll run the build and the tests.");
    row("", "⟦f|⏺⟧ ⟦b|Bash⟧(⟦cmd|uv run pytest -q⟧)\n  ⟦o|⎿⟧ ⟦s|✓ 11 passed⟧ in 0.4s");
    row("", "⟦f|⏺⟧ ⟦b|Update⟧(palette.toml)\n  ⟦o|⎿⟧ ⟦s|+1⟧ ⟦f|−1⟧ line");
    const perm = row("perm", "⟦k|Allow⟧ ⟦cmd|git push origin feat/palette⟧?\n  ⟦k|❯ 1. Yes⟧   2. Yes, and don't ask again   3. No");
    perm.style.borderColor = sem.keyword;
    row("", "⟦t|⏸ plan mode on⟧  ⟦p|⏵⏵ auto-accept edits on⟧  ⟦c|(shift+tab to cycle)⟧");
    const prompt = row("prompt", "⟦o|>⟧ /re");
    const menu = document.createElement("div"); menu.className = "menu";
    for (const [cmd, desc, active] of [["/review", "review the current diff", true], ["/resume", "resume a conversation"], ["/rewind", "rewind to an earlier point"]]) {
      const d = document.createElement("div"); if (active) d.className = "active";
      const a = document.createElement("span"); a.textContent = cmd;
      const b = document.createElement("span"); b.textContent = desc; b.style.color = sem.fg_muted;
      d.append(a, b); menu.appendChild(d);
    }
    prompt.appendChild(menu);
    row("prompt bash", "⟦cmd|!⟧ ⟦cmd|git status -s⟧");
    const st = document.createElement("div"); st.className = "status";
    const b = document.createElement("span"); b.className = "badge"; b.textContent = "Opus 5.5";
    b.style.background = "var(--s-accent)"; b.style.marginRight = "6px"; st.appendChild(b);
    st.appendChild(document.createTextNode(" rosso-notte · main · ctx 18%"));
    el.appendChild(st);
  }

  // ── states
  function renderStates() {
    const items = [
      ["✗", "error", "Error: build failed in templates/vscode"],
      ["!", "warning", "Warning: comment below 4.5 on surface"],
      ["✓", "success", "Success: 17 files updated"],
      ["i", "info", "Info: 3 SQL variants available"],
    ].map(([sym, tok, text]) => {
      const d = document.createElement("div"); d.className = "state"; d.style.borderColor = `var(--s-${tok})`;
      const s = document.createElement("span"); s.className = "sym"; s.textContent = sym; s.style.color = `var(--s-${tok})`;
      d.append(s, document.createTextNode(text)); return d;
    });
    const sel = document.createElement("div"); sel.className = "state";
    render(sel, "Selection: ⟦sel|selected text⟧ · Search: ⟦match|revenue⟧ · ⟦c|# comment⟧");
    $("states").replaceChildren(...items, sel);
  }

  // ── contrast
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  function renderContrast(sem) {
    const tokens = ["fg", "comment", "keyword", "function", "string", "constant", "type", "special", "link", "success", "warning", "error"];
    const grounds = [["bg", "background"], ["bg_alt", "surface"], ["bg_selection", "selection"]];
    const t = $("contrast"); t.replaceChildren();
    const head = t.insertRow(); ["token", "color", ...grounds.map((g) => g[1])].forEach((h) => { const th = document.createElement("th"); th.textContent = h; head.appendChild(th); });
    for (const tok of tokens) {
      const r = t.insertRow();
      const name = r.insertCell(); name.textContent = tok; name.style.color = sem[tok];
      r.insertCell().textContent = sem[tok];
      for (const [g] of grounds) {
        const v = ratio(sem[tok], sem[g]); const c = r.insertCell();
        c.className = "num" + (v < 4.5 ? " fail" : ""); c.textContent = v.toFixed(2) + (v < 4.5 ? " ⚠" : "");
      }
    }
  }

  // ── export
  function toToml() {
    const q = (v) => JSON.stringify(v);
    const lines = ["# Rosso Notte — exported from the lab. Review the diff before committing.", "", "[meta]"];
    for (const [k, v] of Object.entries(state.meta)) lines.push(`${k} = ${q(v)}`);
    lines.push("", "[palette]"); for (const [k, v] of Object.entries(state.primitives)) lines.push(`${k} = ${q(v)}`);
    lines.push("", "[semantic]"); for (const [k, v] of Object.entries(state.semanticRefs)) lines.push(`${k} = ${q(v)}`);
    lines.push("", "[ansi]"); for (const [k, v] of Object.entries(state.ansi)) lines.push(`${k} = ${q(v)}`);
    lines.push("", "[sql]", `default = ${q(state.sql.default)}`);
    for (const [name, v] of Object.entries(state.sql.variants)) {
      lines.push("", `[sql.variants.${name}]`, `label = ${q(v.label)}`);
      for (const role of ["keyword", "function", "entity"]) lines.push(`${role} = ${q(v.refs[role])}`);
    }
    return lines.join("\n") + "\n";
  }
  $("export").addEventListener("click", () => { $("export-text").value = toToml(); $("export-dialog").showModal(); });
  $("copy").addEventListener("click", () => navigator.clipboard?.writeText($("export-text").value));
  $("download").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([$("export-text").value], { type: "text/plain" }));
    a.download = "palette.toml"; a.click(); URL.revokeObjectURL(a.href);
  });
  $("reset").addEventListener("click", () => { state = clone(DEFAULT); renderAll(); });

  function renderAll() {
    $("version").textContent = "v" + state.meta.version;
    renderSwatches(); renderSql(); renderTabs(); renderStates();
    render($("terminal"), TERMINAL); render($("diff"), DIFF);
    applyVars();
  }
  renderAll();

  // Download links: the published site serves themes/ beside this page; a local clone keeps it one level up.
  const base = location.pathname.includes("/previews/") ? "../" : "";
  document.querySelectorAll("a[data-file]").forEach((a) => { a.href = base + a.dataset.file; });
})();
