// Chaufa — lògica de la web (ressaltat, editor, consola, idioma del codi i pàgines).
(function () {
  "use strict";
  const { Interpret, tradueix, canonic, NOM_CA, DADES } = window.Chaufa;
  const C = window.CHAUFA_CONTINGUT;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const desa = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const llegeix = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ICONA = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z"/></svg>',
    copia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    obre: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
    refes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
  };

  // ---------- Idioma del codi i tema ----------
  let idioma = llegeix("chaufa-idioma") || "ca";
  const oients = [];
  function posaIdioma(nou) {
    if (nou === idioma) return;
    idioma = nou; desa("chaufa-idioma", nou);
    document.documentElement.dataset.codi = nou;
    $$(".seg-idioma button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.idioma === nou)));
    oients.forEach((f) => f(nou));
  }
  document.documentElement.dataset.codi = idioma;

  function avis(text) {
    let a = $(".avis");
    if (!a) { a = document.createElement("div"); a.className = "avis"; a.setAttribute("role", "status"); document.body.append(a); }
    a.textContent = text; a.classList.add("visible");
    clearTimeout(avis.t); avis.t = setTimeout(() => a.classList.remove("visible"), 1800);
  }
  async function copia(text) {
    try { await navigator.clipboard.writeText(text); avis("Copiat al porta-retalls"); }
    catch (e) { avis("No s'ha pogut copiar"); }
  }

  // ---------- Ressaltat ----------
  const CLAUS = new Set(["if", "else", "endif", "endprogram"]);
  function pintaInterp(t) {
    // (:funcio args) dins d'un text, també niades
    let out = "", nivell = 0, i = 0, tros = "";
    const buida = () => { out += nivell ? pintaArgs(tros) : esc(tros); tros = ""; };
    while (i < t.length) {
      const m = /^\(:([^\s()]+)/.exec(t.slice(i));
      if (m) { buida(); out += `<span class="t-int">(:</span><span class="t-fn">${esc(m[1])}</span>`; nivell++; i += m[0].length; continue; }
      if (t[i] === ")" && nivell) { buida(); out += '<span class="t-int">)</span>'; nivell--; i++; continue; }
      tros += t[i++];
    }
    buida();
    return out;
  }
  function pintaArgs(a) {
    return esc(a).replace(/(==|!=|&gt;=|&lt;=|&gt;|&lt;)/g, '<span class="t-op">$1</span>')
      .replace(/(^|[\s,])(-?\d+(?:\.\d+)?)(?=$|[\s,])/g, '$1<span class="t-num">$2</span>');
  }
  function pinta(codi) {
    return codi.split("\n").map((l) => {
      const m = /^(\s*)(.*)$/.exec(l); const ind = m[1], cos = m[2];
      if (cos.startsWith("#")) return ind + `<span class="t-com">${esc(cos)}</span>`;
      if (cos.startsWith("/")) return ind + `<span class="t-bar">/</span><span class="t-txt">${pintaInterp(cos.slice(1))}</span>`;
      if (cos.startsWith(":")) {
        const mm = /^:(\S*)(.*)$/.exec(cos);
        const cls = CLAUS.has(canonic(mm[1])) ? "t-kw" : "t-fn";
        const resta = mm[2].includes("(:") ? pintaInterp(mm[2]) : pintaArgs(mm[2]);
        return ind + `<span class="${cls}">:${esc(mm[1])}</span><span class="t-arg">${resta}</span>`;
      }
      return ind + esc(cos);
    }).join("\n");
  }

  // ---------- Execució amb consola ----------
  function crearConsola(el, { entrades = [], automatic = false, onFi } = {}) {
    let interp = null;
    const cua = [...entrades];
    const linia = (text, cls) => {
      const d = document.createElement("div");
      if (cls) d.className = cls;
      d.textContent = text === "" ? "\u00a0" : text;
      el.append(d); el.scrollTop = el.scrollHeight;
    };
    const demana = (prompt) => new Promise((res) => {
      if (automatic && cua.length) {
        const r = cua.shift();
        linia(prompt + r, "pregunta"); return setTimeout(() => res(r), 60);
      }
      const fila = document.createElement("label");
      fila.className = "entrada-l";
      fila.innerHTML = `<span>${esc(prompt)}</span><input autocomplete="off" spellcheck="false" aria-label="Resposta">`;
      el.append(fila); el.scrollTop = el.scrollHeight;
      const inp = $("input", fila);
      if (cua.length) inp.placeholder = "p. ex. " + cua[0];
      inp.focus({ preventScroll: true });
      const acaba = (v) => { fila.remove(); linia(prompt + v, "pregunta"); res(v); };
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); if (cua.length) cua.shift(); acaba(inp.value); } });
      interp._cancel = () => { fila.remove(); res(""); };
    });
    return {
      async executa(codi) {
        el.innerHTML = "";
        interp = new Interpret({
          escriu: (t, tipus) => linia(t, tipus === "error" ? "err" : ""),
          demana,
          neteja: () => { el.innerHTML = ""; },
          fitxer: (nom, contingut) => {
            const url = URL.createObjectURL(new Blob([contingut], { type: "text/plain;charset=utf-8" }));
            const a = document.createElement("a"); a.href = url; a.download = nom; a.textContent = `↓ Descarrega ${nom}`;
            a.style.color = "var(--t-fn)"; el.append(a); el.scrollTop = el.scrollHeight;
          },
        });
        const t0 = performance.now();
        let codiSortida = 1;
        try { codiSortida = await interp.executa(codi); }
        catch (e) { linia("Error intern: " + e.message, "err"); }
        const ms = Math.round(performance.now() - t0);
        if (!el.childElementCount) linia("(el programa no ha mostrat res)", "fi");
        onFi && onFi(interp, codiSortida, ms);
        return interp;
      },
      atura() { if (interp) { interp.atura = true; interp._cancel && interp._cancel(); } },
      get interp() { return interp; },
    };
  }

  // ---------- Editor ----------
  const FUNCIONS = (() => {
    const llista = [];
    for (const [grup, fs] of DADES.ajuda) for (const [nom, desc, ex] of fs) {
      if (nom === "/") continue;
      const en = nom.slice(1);
      llista.push({ en, ca: NOM_CA[en], desc, ex, grup });
    }
    return llista;
  })();

  function crearEditor(arrel, { valor = "", compacte = false, onExecuta, onCanvi } = {}) {
    arrel.classList.add("editor");
    if (compacte) arrel.classList.add("compacte");
    arrel.innerHTML = `<div class="ed-nums" aria-hidden="true"></div><div class="ed-zona"><pre class="ed-pre" aria-hidden="true"></pre><textarea class="ed-text" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Codi Chaufa"></textarea></div>`;
    const nums = $(".ed-nums", arrel), zona = $(".ed-zona", arrel), pre = $(".ed-pre", arrel), ta = $(".ed-text", arrel);
    let errLinia = 0;
    const sug = document.createElement("div"); sug.className = "suggeriments"; sug.hidden = true; sug.setAttribute("role", "listbox"); arrel.append(sug);
    let opcions = [], sel = 0, paraula = null;

    function refresca() {
      pre.innerHTML = pinta(ta.value) + "\n";
      const n = ta.value.split("\n").length;
      nums.innerHTML = Array.from({ length: n }, (_, i) => `<div${i + 1 === errLinia ? ' class="err"' : ""}>${i + 1}</div>`).join("");
      ta.style.height = pre.scrollHeight + "px"; ta.style.width = Math.max(pre.scrollWidth, zona.clientWidth) + "px";
    }
    zona.addEventListener("scroll", () => { nums.scrollTop = zona.scrollTop; });
    ta.value = valor; refresca();

    function paraulaActual() {
      const p = ta.selectionStart; if (p !== ta.selectionEnd) return null;
      const abans = ta.value.slice(0, p);
      const inici = abans.lastIndexOf("\n") + 1;
      const lin = abans.slice(inici);
      const m = /(^\s*:|\(:)([^\s():]*)$/.exec(lin);
      if (!m) return null;
      return { text: m[2], des: p - m[2].length, linia: abans.split("\n").length - 1, col: lin.length - m[2].length };
    }
    function mostraSuggeriments() {
      paraula = paraulaActual();
      if (!paraula) return amaga();
      const q = paraula.text.toLowerCase();
      const prefer = idioma;
      opcions = FUNCIONS.map((f) => {
        const a = prefer === "ca" ? f.ca || f.en : f.en, b = prefer === "ca" ? f.en : f.ca;
        let p = -1;
        if (!q) p = 1; else if (a && a.startsWith(q)) p = 3; else if (b && b.startsWith(q)) p = 2; else if ((a + " " + b).includes(q)) p = 1;
        return { f, nom: a, alt: b, p };
      }).filter((o) => o.p > 0).sort((x, y) => y.p - x.p || x.nom.localeCompare(y.nom)).slice(0, 40);
      if (!opcions.length || (opcions.length === 1 && opcions[0].nom === q)) return amaga();
      sel = 0;
      sug.innerHTML = opcions.map((o, i) => `<div role="option" data-i="${i}" aria-selected="${i === 0}"><b>:${esc(o.nom)}</b><i>${o.alt ? ":" + esc(o.alt) : ""}</i><span>${esc(o.f.desc)}</span></div>`).join("");
      const alt = parseFloat(getComputedStyle(arrel).lineHeight) || 23;
      const ample = 8.4 * (parseFloat(getComputedStyle(arrel).fontSize) / 14);
      sug.style.top = (16 + (paraula.linia + 1) * alt - zona.scrollTop + 4) + "px";
      sug.style.left = Math.min(nums.offsetWidth + 6 + paraula.col * ample - zona.scrollLeft, arrel.clientWidth - 310) + "px";
      sug.hidden = false;
    }
    function amaga() { sug.hidden = true; opcions = []; }
    function tria(i) {
      const o = opcions[i]; if (!o || !paraula) return;
      const v = ta.value, fi = ta.selectionStart;
      ta.value = v.slice(0, paraula.des) + o.nom + v.slice(fi);
      const p = paraula.des + o.nom.length; ta.setSelectionRange(p, p);
      amaga(); refresca(); onCanvi && onCanvi(ta.value); ta.focus();
    }
    sug.addEventListener("mousedown", (e) => { const d = e.target.closest("[data-i]"); if (d) { e.preventDefault(); tria(+d.dataset.i); } });

    ta.addEventListener("input", () => { errLinia = 0; refresca(); mostraSuggeriments(); onCanvi && onCanvi(ta.value); });
    ta.addEventListener("blur", () => setTimeout(amaga, 120));
    ta.addEventListener("click", amaga);
    ta.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); amaga(); onExecuta && onExecuta(); return; }
      if (!sug.hidden) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + opcions.length) % opcions.length;
          $$("[data-i]", sug).forEach((d, i) => d.setAttribute("aria-selected", String(i === sel)));
          $(`[data-i="${sel}"]`, sug).scrollIntoView({ block: "nearest" }); return;
        }
        if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); tria(sel); return; }
        if (e.key === "Escape") { e.preventDefault(); amaga(); return; }
      }
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        const s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); refresca(); onCanvi && onCanvi(ta.value);
      }
    });
    return {
      get valor() { return ta.value; },
      set valor(v) { ta.value = v; errLinia = 0; refresca(); },
      marcaError(n) { errLinia = n; refresca(); },
      focus() { ta.focus(); },
      refresca,
    };
  }

  // ---------- Blocs de codi estàtics (bilingües) ----------
  // <div class="codi" data-ca="..." data-en="..."> o data-exemple="id" o data-llico="id" o data-heroi
  function fontDe(el) {
    if (el.dataset.exemple) return C.exemples.find((e) => e.id === el.dataset.exemple);
    if (el.dataset.llico) return C.llicons.find((e) => e.id === el.dataset.llico);
    if (el.dataset.font === "heroi") return C.heroi;
    if (el.dataset.ca || el.dataset.en) return { ca: el.dataset.ca, en: el.dataset.en || tradueix(el.dataset.ca, "en") };
    return null;
  }
  function blocCodi(el) {
    const f = fontDe(el); if (!f) return;
    const fix = el.dataset.fix; // "ca" o "en" per a blocs que no canvien
    const executable = el.dataset.executa !== undefined;
    el.innerHTML = `<div class="barra"><span class="idi"></span><span class="nom">${esc(el.dataset.nom || "programa.cha")}</span><span class="accions">
      ${executable ? `<button class="mini exec" data-a="exec">${ICONA.play}Executa</button>` : ""}
      <button class="mini" data-a="copia" aria-label="Copia el codi">${ICONA.copia}Copia</button>
      ${el.dataset.obre !== undefined ? `<a class="mini" data-a="obre" href="#">${ICONA.obre}Playground</a>` : ""}</span></div><pre></pre>${executable ? '<div class="sortida" hidden></div>' : ""}`;
    const pre = $("pre", el), idi = $(".idi", el), sort = $(".sortida", el);
    const codi = () => f[fix || idioma];
    const altre = el.dataset.llenguatge;
    const pintaBloc = () => { pre.innerHTML = altre ? esc(codi()) : pinta(codi()); idi.textContent = altre ? altre.toUpperCase() : (fix || idioma) === "ca" ? "CATALÀ" : "ENGLISH"; const o = $('[data-a="obre"]', el); if (o) o.href = enllacPlayground(codi(), f.id && !el.dataset.ca ? f.id : null); };
    pintaBloc();
    if (!fix) oients.push(() => { pintaBloc(); if (sort) sort.hidden = true; });
    el.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "copia") copia(codi());
      if (b.dataset.a === "exec") {
        sort.hidden = false;
        const ent = (idioma === "en" && f.entrades_en) || f.entrades || [];
        await crearConsola(sort, { entrades: ent }).executa(codi());
      }
    });
  }
  function enllacPlayground(codi, id) {
    return "playground.html" + (id ? "?exemple=" + encodeURIComponent(id) : "#codi=" + codifica(codi));
  }
  function codifica(t) { return btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function descodifica(b) { const s = atob(b.replace(/-/g, "+").replace(/_/g, "/")); return new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0))); }

  // ---------- Capçalera ----------
  function iniciaCapcalera() {
    $$(".seg-idioma button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.idioma === idioma));
      b.addEventListener("click", () => posaIdioma(b.dataset.idioma));
    });
    const tema = $("#boto-tema");
    tema && tema.addEventListener("click", () => {
      const nou = document.documentElement.dataset.tema === "fosc" ? "clar" : "fosc";
      document.documentElement.dataset.tema = nou; desa("chaufa-tema", nou);
    });
    const menu = $(".menu-boto");
    menu && menu.addEventListener("click", () => { const n = $(".nav"); n.classList.toggle("obert"); menu.setAttribute("aria-expanded", String(n.classList.contains("obert"))); });
    $$("[data-copia]").forEach((b) => b.addEventListener("click", () => copia(b.dataset.copia)));
    $$(".codi").forEach(blocCodi);
  }

  // ---------- Portada ----------
  function iniciaPortada() {
    const cos = $("#heroi-codi"), sort = $("#heroi-sortida");
    if (cos) {
      let torn = 0;
      const anima = async () => {
        const meu = ++torn;
        const text = C.heroi[idioma];
        cos.innerHTML = ""; sort.innerHTML = '<span class="et">Sortida</span>';
        const lent = matchMedia("(prefers-reduced-motion: reduce)").matches;
        for (let i = 0; i <= text.length; i += lent ? text.length : 2) {
          if (meu !== torn) return;
          cos.innerHTML = pinta(text.slice(0, i)) + '<span class="cursor"></span>';
          await new Promise((r) => setTimeout(r, 14));
        }
        cos.innerHTML = pinta(text);
        const cap = document.createElement("div"); sort.append(cap);
        const ent = [...C.heroi.entrades];
        const interp = new Interpret({
          escriu: (t) => { const d = document.createElement("div"); d.textContent = t; sort.append(d); },
          demana: async (p) => { const r = ent.shift() || ""; const d = document.createElement("div"); d.className = "pregunta"; d.style.color = "var(--t-fn)"; d.textContent = p + r; sort.append(d); await new Promise((x) => setTimeout(x, 500)); return r; },
        });
        await interp.executa(text);
      };
      anima();
      oients.push(anima);
      $("#heroi-repeteix") && $("#heroi-repeteix").addEventListener("click", anima);
    }
    // Prova ràpida
    const ed = $("#prova-editor");
    if (ed) {
      const inicial = { ca: `/Quants anys tens?\n:demananumero\n:desa edat\n:multiplica edat 365\n/Has viscut uns (:resultat) dies.\n:si edat >= 18\n/Ets major d'edat.\n:sino\n/Encara no ets major d'edat.\n:fisi`, en: `/How old are you?\n:asknumber\n:savevar age\n:mult age 365\n/You have lived about (:saveinfo) days.\n:if age >= 18\n/You are an adult.\n:else\n/You are not an adult yet.\n:endif` };
      const consola = crearConsola($("#prova-sortida"), { entrades: ["16"] });
      const editor = crearEditor(ed, { valor: inicial[idioma], compacte: true, onExecuta: () => run() });
      const run = async () => { const i = await consola.executa(editor.valor); const m = /línia (\d+)/.exec($("#prova-sortida").textContent); if (m && i && i.linia) editor.marcaError(+m[1]); };
      $("#prova-exec").addEventListener("click", run);
      oients.push((l) => { editor.valor = tradueix(editor.valor, l); });
    }
  }

  // ---------- Playground ----------
  function iniciaPlayground() {
    const params = new URLSearchParams(location.search);
    const sel = $("#pg-exemples");
    sel.innerHTML = '<option value="">Exemples…</option>' + C.exemples.map((e) => `<option value="${e.id}">${esc(e.titol)}</option>`).join("");
    let exemple = null;
    let inicial = llegeix("chaufa-playground");
    const hash = /#codi=([\w-]+)/.exec(location.hash);
    if (hash) { try { inicial = descodifica(hash[1]); } catch (e) {} }
    else if (params.get("exemple")) { exemple = C.exemples.find((e) => e.id === params.get("exemple")); if (exemple) { inicial = exemple[idioma]; sel.value = exemple.id; } }
    if (!inicial) { exemple = C.exemples[0]; inicial = exemple[idioma]; }

    const consolaEl = $("#pg-consola"), estat = $("#pg-estat");
    let consola;
    const editor = crearEditor($("#pg-editor"), {
      valor: inicial,
      onExecuta: () => executa(),
      onCanvi: (v) => desa("chaufa-playground", v),
    });
    function executa() {
      mostraPestanya("sortida");
      $("#pg-exec").disabled = true; $("#pg-atura").hidden = false;
      estat.textContent = "executant…";
      consola = crearConsola(consolaEl, {
        entrades: exemple ? ((idioma === "en" && exemple.entrades_en) || exemple.entrades || []) : [],
        onFi: (interp, codi, ms) => {
          $("#pg-exec").disabled = false; $("#pg-atura").hidden = true;
          estat.textContent = (codi === 0 ? "✓ acabat" : "✕ amb errors") + ` · ${ms} ms`;
          const m = /línia (\d+)/.exec(consolaEl.textContent);
          if (codi !== 0 && m) editor.marcaError(+m[1]);
          pintaMemoria(interp);
        },
      });
      consola.executa(editor.valor);
    }
    function pintaMemoria(i) {
      const mem = $("#pg-memoria");
      const vars = Object.entries(i.variables), llistes = Object.entries(i.lists);
      let h = "<h4>Variables</h4>";
      h += vars.length ? `<table><tr><th>Nom</th><th>Valor</th></tr>${vars.map(([k, v]) => `<tr><td>${esc(k)}${i.locked.has(k) ? " 🔒" : ""}</td><td>${esc(v)}</td></tr>`).join("")}</table>` : '<p class="res">Cap variable.</p>';
      h += "<h4>Llistes</h4>";
      h += llistes.length ? llistes.map(([k, l]) => `<p><b>${esc(k)}</b> (${l.length})<br>${l.map((x, n) => `<span class="xip">[${n}] ${esc(x)}</span>`).join("")}</p>`).join("") : '<p class="res">Cap llista.</p>';
      h += "<h4>Taula</h4>";
      h += i.tableHeaders.length ? `<table><tr>${i.tableHeaders.map((x) => `<th>${esc(x)}</th>`).join("")}</tr>${i.tableRows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table>` : '<p class="res">Cap taula.</p>';
      h += "<h4>Registre</h4>";
      h += i.logHistory.length ? i.logHistory.map((x) => `<div style="font:12.5px var(--mono)">${esc(x)}</div>`).join("") : '<p class="res">Registre buit.</p>';
      h += `<h4>Memòria temporal</h4><span class="xip">${esc(i.temp) || "—"}</span>`;
      mem.innerHTML = h;
    }
    function mostraPestanya(q) {
      $$(".pestanyes [role=tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.p === q)));
      consolaEl.hidden = q !== "sortida"; $("#pg-memoria").hidden = q !== "memoria"; $("#pg-ajuda").hidden = q !== "ajuda";
    }
    $$(".pestanyes [role=tab]").forEach((b) => b.addEventListener("click", () => mostraPestanya(b.dataset.p)));
    $("#pg-exec").addEventListener("click", executa);
    $("#pg-atura").addEventListener("click", () => consola && consola.atura());
    sel.addEventListener("change", () => {
      exemple = C.exemples.find((e) => e.id === sel.value); if (!exemple) return;
      editor.valor = exemple[idioma]; desa("chaufa-playground", editor.valor);
      history.replaceState(null, "", "?exemple=" + exemple.id);
      consolaEl.innerHTML = `<p class="buida">${esc(exemple.desc)} Prem <kbd>Ctrl</kbd> + <kbd>Enter</kbd> o «Executa».</p>`;
    });
    $("#pg-tradueix").addEventListener("click", () => {
      const nou = idioma === "ca" ? "en" : "ca";
      posaIdioma(nou);
    });
    oients.push((l) => {
      editor.valor = exemple && editor.valor === exemple[l === "ca" ? "en" : "ca"] ? exemple[l] : tradueix(editor.valor, l);
      desa("chaufa-playground", editor.valor);
      $("#pg-tradueix span").textContent = l === "ca" ? "A l'anglès" : "Al català";
    });
    $("#pg-tradueix span").textContent = idioma === "ca" ? "A l'anglès" : "Al català";
    $("#pg-comparteix").addEventListener("click", () => {
      const url = location.origin + location.pathname + "#codi=" + codifica(editor.valor);
      history.replaceState(null, "", location.pathname + "#codi=" + codifica(editor.valor));
      if (navigator.share && matchMedia("(pointer:coarse)").matches) navigator.share({ title: "Programa en Chaufa", url }).catch(() => {});
      else copia(url);
    });
    $("#pg-baixa").addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([editor.valor + "\n"], { type: "text/plain;charset=utf-8" }));
      a.download = "programa.cha"; a.click();
    });
    $("#pg-nou").addEventListener("click", () => { exemple = null; sel.value = ""; editor.valor = idioma === "ca" ? "# Programa nou\n/" : "# New program\n/"; editor.focus(); history.replaceState(null, "", location.pathname); });
    $("#pg-neteja").addEventListener("click", () => { consolaEl.innerHTML = ""; estat.textContent = ""; });
    // Ajuda ràpida
    $("#pg-ajuda").innerHTML = `<p style="color:var(--codi-suau);font-size:.88rem;margin-bottom:14px">Escriu <code>:</code> a l'editor per veure suggeriments. <kbd>Ctrl</kbd> + <kbd>Enter</kbd> executa.</p>` +
      DADES.ajuda.map(([g, fs]) => `<h4>${esc(g)}</h4>` + fs.filter((f) => f[0] !== "/").map(([n, d]) => { const en = n.slice(1), ca = NOM_CA[en]; return `<div style="margin-bottom:6px"><span class="xip" style="color:var(--t-fn)">:${esc(idioma === "ca" && ca ? ca : en)}</span> <span style="color:var(--codi-suau);font-size:.84rem">${esc(d)}</span></div>`; }).join("")).join("");
    consolaEl.innerHTML = `<p class="buida">${exemple ? esc(exemple.desc) + " " : ""}Prem <kbd>Ctrl</kbd> + <kbd>Enter</kbd> o «Executa» per posar el programa en marxa. Les preguntes del programa apareixeran aquí.</p>`;
  }

  // ---------- Aprèn ----------
  function iniciaApren() {
    const L = C.llicons;
    const fetes = new Set((llegeix("chaufa-fetes") || "").split(",").filter(Boolean));
    const nav = $("#apren-nav"), cos = $("#llico");
    nav.innerHTML = L.map((l) => `<li><a href="#${l.id}" data-id="${l.id}">${esc(l.titol)}</a></li>`).join("");
    let editor, consola;
    function progres() {
      $$("a", nav).forEach((a) => a.classList.toggle("feta", fetes.has(a.dataset.id)));
      $("#progres i").style.width = (100 * fetes.size / L.length) + "%";
      $("#progres-t").textContent = `${fetes.size} de ${L.length} lliçons fetes`;
    }
    function mostra(id) {
      const n = Math.max(0, L.findIndex((l) => l.id === id));
      const l = L[n];
      $$("a", nav).forEach((a) => a.setAttribute("aria-current", String(a.dataset.id === l.id)));
      cos.innerHTML = `<span class="etiq">Lliçó ${n + 1} de ${L.length}</span><h2>${esc(l.titol)}</h2><p class="resum">${esc(l.resum)}</p>
        <div class="explica">${l.text}</div>
        <div class="codi" style="margin-top:22px"><div class="barra"><span class="idi">${idioma === "ca" ? "CATALÀ" : "ENGLISH"}</span><span>Edita el codi i executa'l</span><span class="accions"><button class="mini" id="ll-reinicia">${ICONA.refes}Original</button><a class="mini" id="ll-obre" href="#">${ICONA.obre}Playground</a><button class="mini exec" id="ll-exec">${ICONA.play}Executa</button></span></div><div id="ll-editor"></div><div class="sortida" id="ll-sortida"><span style="color:var(--codi-suau)">Prem «Executa» o <kbd>Ctrl</kbd> + <kbd>Enter</kbd>.</span></div></div>
        <div class="repte"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z"/></svg><div><b>Repte</b>${esc(l.repte)}</div></div>
        <label style="display:flex;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" id="ll-feta" ${fetes.has(l.id) ? "checked" : ""}> Marca aquesta lliçó com a feta</label>
        <div class="navega">${n > 0 ? `<a class="boto buit" href="#${L[n - 1].id}">← ${esc(L[n - 1].titol)}</a>` : "<span></span>"}${n < L.length - 1 ? `<a class="boto ple" href="#${L[n + 1].id}">${esc(L[n + 1].titol)} →</a>` : `<a class="boto ple" href="playground.html">Ves al playground →</a>`}</div>`;
      const ent = (idioma === "en" && l.entrades_en) || l.entrades || [];
      consola = crearConsola($("#ll-sortida"), { entrades: ent });
      editor = crearEditor($("#ll-editor"), { valor: l[idioma], compacte: true, onExecuta: () => run() });
      const run = async () => { await consola.executa(editor.valor); const m = /línia (\d+)/.exec($("#ll-sortida").textContent); if (m) editor.marcaError(+m[1]); };
      $("#ll-exec").addEventListener("click", run);
      $("#ll-reinicia").addEventListener("click", () => { editor.valor = l[idioma]; });
      $("#ll-obre").addEventListener("click", (e) => { e.currentTarget.href = enllacPlayground(editor.valor); });
      $("#ll-feta").addEventListener("change", (e) => { e.target.checked ? fetes.add(l.id) : fetes.delete(l.id); desa("chaufa-fetes", [...fetes].join(",")); progres(); });
      document.title = `${l.titol} · Aprèn Chaufa`;
      progres();
    }
    const actual = () => decodeURIComponent(location.hash.slice(1)) || L[0].id;
    window.addEventListener("hashchange", () => { mostra(actual()); window.scrollTo({ top: 0 }); });
    oients.push(() => mostra(actual()));
    mostra(actual());
  }

  // ---------- Referència ----------
  const MARCADORS = [
    ["Display this message", "Mostra aquest missatge"], ["Are you sure?", "N'estàs segur?"], ["Value:", "Valor:"],
    ["Name,Age,Role", "Nom,Edat,Rol"], ["Alice,28,Admin", "Alícia,28,Admin"], ["Age > 20", "Edat > 20"], ["0 Name", "0 Nom"], ["0 Age 29", "0 Edat 29"],
    ["System check complete", "Comprovació completada"], ["variable == value", "variable == valor"],
    ["variable_name", "nom_variable"], ["list_name", "llista"], ["target_var", "desti"], ["source_var", "origen"], ["new_key", "nom_nou"], ["old_key", "nom_vell"],
    ["target", "desti"], ["source", "origen"], ["query", "cerca"], ["value", "valor"], ["term", "terme"], ["key", "clau"], ["str1", "text1"], ["str2", "text2"], [" old new", " vell nou"],
  ];
  function exempleRef(ex, l) {
    if (l === "en") return ex;
    let t = tradueix(ex, "ca");
    for (const [a, b] of MARCADORS) t = t.split(a).join(b);
    return t;
  }
  function iniciaReferencia() {
    const llista = $("#ref-llista"), aside = $("#ref-index"), input = $("#ref-cerca"), compte = $("#ref-compte");
    const id = (g) => g.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]+/g, "-");
    function pinta_() {
      llista.innerHTML = DADES.ajuda.map(([g, fs]) => `<section class="ref-grup" id="${id(g)}"><h2>${esc(g)} <small>${fs.length} funcions</small></h2>${fs.map(([n, d, ex]) => {
        const en = n.slice(1), ca = NOM_CA[en];
        const princ = n === "/" ? "/" : ":" + (idioma === "ca" && ca ? ca : en), alt = n === "/" ? "" : ":" + (idioma === "ca" ? en : ca || "");
        const exl = exempleRef(ex, idioma);
        return `<div class="fn" data-cerca="${esc((en + " " + (ca || "") + " " + d + " " + g).toLowerCase())}"><div><div class="noms"><code>${esc(princ)}</code>${alt && alt !== ":" ? `<code class="alt">${esc(alt)}</code>` : ""}</div><p>${esc(d)}</p></div><div class="codi"><pre>${pinta(exl)}</pre></div></div>`;
      }).join("")}</section>`).join("");
      aside.innerHTML = DADES.ajuda.map(([g, fs]) => `<a href="#${id(g)}">${esc(g)} <span>${fs.length}</span></a>`).join("");
      filtra();
    }
    function filtra() {
      const q = input.value.trim().toLowerCase().replace(/^[:/]/, "");
      let n = 0;
      $$(".fn", llista).forEach((f) => { const ok = !q || f.dataset.cerca.includes(q); f.hidden = !ok; if (ok) n++; });
      $$(".ref-grup", llista).forEach((s) => { s.hidden = !$$(".fn", s).some((f) => !f.hidden); });
      compte.textContent = `${n} funcions`;
    }
    input.addEventListener("input", filtra);
    document.addEventListener("keydown", (e) => { if (e.key === "/" && document.activeElement !== input) { e.preventDefault(); input.focus(); } });
    oients.push(pinta_);
    pinta_();
  }

  // ---------- Exemples ----------
  function iniciaExemples() {
    const g = $("#ex-graella"), filtres = $("#ex-filtres");
    const etiquetes = [...new Set(C.exemples.flatMap((e) => e.etiquetes))];
    filtres.innerHTML = `<button class="xip-f" aria-pressed="true" data-e="">Tots (${C.exemples.length})</button>` + etiquetes.map((e) => `<button class="xip-f" aria-pressed="false" data-e="${esc(e)}">${esc(e)}</button>`).join("");
    g.innerHTML = C.exemples.map((e) => `<article class="ex" data-etiquetes="${esc(e.etiquetes.join(" "))}"><div class="cos"><div class="meta"><span class="nivell">${esc(e.nivell)}</span>${e.etiquetes.map((t) => `<span>${esc(t)}</span>`).join("")}</div><h3>${esc(e.titol)}</h3><p>${esc(e.desc)}</p></div><div class="codi" data-exemple="${e.id}" data-nom="${e.id}.cha" data-executa data-obre></div></article>`).join("");
    $$(".codi", g).forEach(blocCodi);
    filtres.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-e]"); if (!b) return;
      $$("[data-e]", filtres).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$(".ex", g).forEach((x) => { x.hidden = !!b.dataset.e && !x.dataset.etiquetes.split(" ").includes(b.dataset.e); });
    });
  }

  // ---------- Descàrrega ----------
  function iniciaDescarrega() {
    $$("[data-so]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-so]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$("[data-so-cos]").forEach((x) => { x.hidden = x.dataset.soCos !== b.dataset.so; });
    }));
    const so = /Mac/.test(navigator.platform) ? "mac" : /Linux/.test(navigator.platform) ? "linux" : "win";
    const b = $(`[data-so="${so}"]`); b && b.click();
  }

  document.addEventListener("DOMContentLoaded", () => {
    iniciaCapcalera();
    const p = document.body.dataset.pagina;
    ({ inici: iniciaPortada, playground: iniciaPlayground, apren: iniciaApren, referencia: iniciaReferencia, exemples: iniciaExemples, descarrega: iniciaDescarrega }[p] || (() => {}))();
  });
})();
