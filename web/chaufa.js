// Chaufa al navegador — port fidel de chaufa.py (mateixa sintaxi, mateixos errors).
// Necessita dades.js (window.CHAUFA_DADES) carregat abans.
(function (arrel) {
  "use strict";
  const DADES = arrel.CHAUFA_DADES;
  const ALIES = DADES.alies;
  const NOM_CA = Object.fromEntries(Object.entries(ALIES).map(([ca, en]) => [en, ca]));
  const ACCENTS = { "à": "a", "á": "a", "è": "e", "é": "e", "ì": "i", "í": "i", "ï": "i", "ò": "o", "ó": "o", "ù": "u", "ú": "u", "ü": "u", "ç": "c", "·": "" };

  class ChaufaError extends Error {}

  function treuAccents(t) { return t.toLowerCase().replace(/[àáèéìíïòóùúüç·]/g, (c) => ACCENTS[c]); }
  function canonic(cmd) { const c = treuAccents(cmd).replace(/\./g, ""); return ALIES[c] || c; }
  // Pistes per a qui comença (iguals que a chaufa.py).
  const ORDRES = [...new Set([...Object.keys(ALIES), ...Object.values(ALIES)])].sort();
  const MOSTRA = new Set(["mostra", "escriu", "imprimeix", "digues", "diu", "print", "show", "echo", "say", "write"]);
  function distancia(a, b) {
    let ant = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const act = [i];
      for (let j = 1; j <= b.length; j++) act.push(Math.min(ant[j] + 1, act[j - 1] + 1, ant[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0)));
      ant = act;
    }
    return ant[b.length];
  }
  function suggereix(cmd) {
    const c = treuAccents(cmd).replace(/\./g, "");
    const marge = [...c].length <= 4 ? 1 : 2;
    let millor = null, dist = marge + 1;
    for (const o of ORDRES) { const d = distancia([...c], [...o]); if (d < dist) { millor = o; dist = d; } }
    return millor;
  }
  function pistaLinia(line) {
    const primera = line.split(" ")[0];
    if (ORDRES.includes(canonic(primera))) return `no entenc «${line}». Les ordres comencen amb dos punts: prova «:${line}».`;
    return `no entenc «${line}». Per mostrar-ho per pantalla, posa-hi una barra al davant: «/${line}». Per donar una ordre, comença amb dos punts, com «:afegeix compra pa».`;
  }
  function pistaOrdre(cmd) {
    const base = `no conec l'ordre «:${cmd}».`;
    if (MOSTRA.has(treuAccents(cmd))) return base + " Per mostrar text no cal cap ordre: escriu una barra i el text, com «/Hola».";
    const sug = suggereix(cmd);
    return sug ? base + ` Potser volies dir «:${sug}»?` : base + " Pots veure-les totes a la Referència.";
  }
  function siNo(v) { const t = treuAccents(String(v).trim()); return t === "si" || t === "yes" ? "yes" : t === "no" ? "no" : v; }

  function esNumero(v) {
    if (typeof v === "number") return !Number.isNaN(v);
    if (typeof v !== "string" || v.trim() === "") return false;
    const t = v.trim().toLowerCase();
    if (/^[+-]?(inf|infinity|nan)$/.test(t)) return true;
    return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(t.replace(/_/g, ""));
  }
  function num(v) {
    if (!esNumero(v)) throw new ChaufaError(`'${v}' no és un número`);
    return typeof v === "number" ? v : parseFloat(String(v).trim().replace(/_/g, "").replace(/^([+-]?)inf(inity)?$/i, "$1Infinity"));
  }
  function fmt(v) {
    if (typeof v === "number") {
      if (Number.isInteger(v)) return String(v);
      if (Number.isNaN(v)) return "nan";
      if (!Number.isFinite(v)) return v > 0 ? "inf" : "-inf";
      return String(v);
    }
    return String(v);
  }
  function arrodoneixBanquer(x) { // com round() de Python
    const f = Math.floor(x), d = x - f;
    if (d > 0.5) return f + 1;
    if (d < 0.5) return f;
    return f % 2 === 0 ? f : f + 1;
  }
  const dos = (n) => String(n).padStart(2, "0");

  class Interpret {
    constructor({ escriu, demana, fitxer, neteja } = {}) {
      this.escriu = escriu || ((t) => console.log(t));
      this.demana = demana || (async () => "");
      this.fitxer = fitxer || (() => {});
      this.neteja = neteja || (() => {});
      this.variables = {}; this.locked = new Set(); this.lists = {};
      this.tableHeaders = []; this.tableRows = []; this.logHistory = [];
      this.temp = ""; this.linia = 0; this.atura = false;
    }

    async executa(codi) {
      const linies = codi.replace(/\r\n?/g, "\n").split("\n");
      const pila = [];
      for (let i = 0; i < linies.length; i++) {
        if (this.atura) { this.escriu("(aturat)"); return 1; }
        this.linia = i + 1;
        const line = linies[i].trim();
        if (!line || line.startsWith("#")) continue;
        const actiu = pila.every((e) => e[0]);
        try {
          if (line.startsWith(":")) {
            const cos = line.slice(1).trim();
            const sp = cos.indexOf(" ");
            let cmd = sp < 0 ? cos : cos.slice(0, sp);
            const arg = sp < 0 ? "" : cos.slice(sp + 1);
            cmd = canonic(cmd);
            if (cmd === "if") { const c = actiu && (await this.condicio(arg)); pila.push([c, c]); continue; }
            if (cmd === "else") { if (!pila.length) throw new ChaufaError(":else sense :if"); pila[pila.length - 1][0] = !pila[pila.length - 1][1]; continue; }
            if (cmd === "endif") { if (!pila.length) throw new ChaufaError(":endif sense :if"); pila.pop(); continue; }
            if (!actiu) continue;
            if (cmd === "endprogram") return 0;
            await this.ordre(cmd, (await this.interpola(arg.trim())).trim(), false);
          } else if (line.startsWith("/")) {
            if (actiu) this.escriu(await this.interpola(line.slice(1)));
          } else if (actiu) {
            throw new ChaufaError(pistaLinia(line));
          }
        } catch (e) {
          if (e instanceof ChaufaError) { this.escriu(`Chaufa error (línia ${this.linia}): ${e.message}`, "error"); return 1; }
          if (e instanceof RangeError || e instanceof TypeError) { this.escriu(`Chaufa error (línia ${this.linia}): falten arguments a «${line}»`, "error"); return 1; }
          throw e;
        }
        if (i % 200 === 199) await new Promise((r) => setTimeout(r, 0));
      }
      if (pila.length) { this.escriu("Chaufa error: falta :endif", "error"); return 1; }
      return 0;
    }

    async interpola(text) {
      const re = /\(:([^\s()]+)([^()]*)\)/g;
      for (let n = 0; n < 20; n++) {
        let nou = "", ultim = 0, m;
        re.lastIndex = 0;
        while ((m = re.exec(text))) {
          nou += text.slice(ultim, m.index) + fmt(await this.avalua(canonic(m[1]), m[2].trim()));
          ultim = re.lastIndex;
        }
        nou += text.slice(ultim);
        if (nou === text) break;
        text = nou;
      }
      return text;
    }

    valor(t) { return Object.prototype.hasOwnProperty.call(this.variables, t) ? this.variables[t] : t; }

    async avalua(cmd, arg) {
      if (cmd === "saveinfo") return this.temp;
      const abans = this.temp;
      let r = await this.ordre(cmd, arg, true);
      if (r === null || r === undefined) r = this.temp !== abans ? this.temp : "";
      return r;
    }

    async condicio(expr) {
      const m = /^\s*(\S+)\s*(==|!=|>=|<=|>|<)\s*(.*?)\s*$/.exec(await this.interpola(expr));
      if (!m) throw new ChaufaError(`condició no vàlida: ${expr}`);
      let a = siNo(this.valor(m[1])), op = m[2], b = siNo(this.valor(m[3]));
      if (esNumero(a) && esNumero(b)) { a = num(a); b = num(b); } else { a = String(a); b = String(b); }
      return { "==": a === b, "!=": a !== b, ">": a > b, "<": a < b, ">=": a >= b, "<=": a <= b }[op];
    }

    retorna(v) { this.temp = fmt(v); return this.temp; }
    llista(nom) { if (!(nom in this.lists)) throw new ChaufaError(`la llista '${nom}' no existeix. Primer crea-la amb «:creallista ${nom}».`); return this.lists[nom]; }
    col(nom) { const i = this.tableHeaders.indexOf(nom); if (i < 0) throw new ChaufaError(`la columna '${nom}' no existeix`); return i; }
    fila(idx) { const i = Math.trunc(num(idx)); if (!(i >= 0 && i < this.tableRows.length)) throw new ChaufaError(`la fila ${idx} no existeix`); return i; }
    index(l, x) { const i = Math.trunc(num(x)); if (!(i >= 0 && i < l.length)) throw new ChaufaError(`índex ${i} fora de la llista`); return i; }
    cal(a, n) { if (a.length < n || a.slice(0, n).some((x) => x === undefined)) throw new RangeError(); }
    bloquejada(nom) { if (this.locked.has(nom)) throw new ChaufaError(`la variable '${nom}' està bloquejada`); }

    mostraTaula(files) {
      if (!this.tableHeaders.length) throw new ChaufaError("no hi ha cap taula (fes servir :createtable)");
      const amples = this.tableHeaders.map((h, i) => Math.max(...[h, ...files.map((r) => r[i])].map((x) => String(x).length)));
      const sep = "+" + amples.map((w) => "-".repeat(w + 2)).join("+") + "+";
      const lin = (cel) => "| " + cel.map((c, i) => String(c).padEnd(amples[i])).join(" | ") + " |";
      this.escriu(sep); this.escriu(lin(this.tableHeaders)); this.escriu(sep);
      for (const r of files) this.escriu(lin(r));
      this.escriu(sep);
    }

    async ordre(cmd, arg, inline) {
      const a = arg.split(/\s+/).filter(Boolean);
      const v = this.variables;
      const ara = new Date();
      const particio = (s) => { const i = s.indexOf(" "); return i < 0 ? [s, ""] : [s.slice(0, i), s.slice(i + 1)]; };
      const compara = (x, op, y) => ({ "==": x === y, "!=": x !== y, ">": x > y, "<": x < y, ">=": x >= y, "<=": x <= y }[op]);
      switch (cmd) {
        // 1. Entrada, sortida i pantalla
        case "printspace": this.escriu(""); break;
        case "printline": this.escriu("-".repeat(40)); break;
        case "clearscreen": this.neteja(); break;
        case "inserttext": this.temp = await this.demana("> "); break;
        case "asknumber":
          for (;;) { const r = await this.demana("# "); if (esNumero(r)) return this.retorna(num(r)); this.escriu("Escriu un número, si us plau."); }
        case "askdate":
          for (;;) {
            const r = await this.demana("DD/MM/YYYY > ");
            const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(r.trim());
            if (m) { const d = new Date(+m[3], +m[2] - 1, +m[1]); if (d.getDate() === +m[1] && d.getMonth() === +m[2] - 1) return this.retorna(r); }
            this.escriu("Data no vàlida (format DD/MM/YYYY).");
          }
        case "confirm": {
          const r = (await this.demana(`${arg} (s/n) > `)).trim().toLowerCase();
          return this.retorna(["s", "si", "sí", "y", "yes"].includes(r) ? "yes" : "no");
        }
        case "pause": await this.demana("Prem Enter per continuar..."); break;
        case "saveinfo": break;

        // 2. Variables
        case "savevar": if (!arg) throw new ChaufaError(":savevar necessita un nom"); this.bloquejada(arg); v[arg] = this.temp; break;
        case "loadvar": if (!(arg in v)) throw new ChaufaError(`la variable '${arg}' no existeix. Primer desa-hi un valor amb «:desa ${arg}».`); return this.retorna(v[arg]);
        case "deletevar": this.bloquejada(arg); delete v[arg]; break;
        case "showallvars": for (const [k, x] of Object.entries(v)) this.escriu(`${k} = ${x}` + (this.locked.has(k) ? " (bloquejada)" : "")); break;
        case "clearallvars": for (const k of Object.keys(v)) if (!this.locked.has(k)) delete v[k]; break;
        case "copyvar": this.cal(a, 2); v[a[0]] = a[1] in v ? v[a[1]] : ""; break;
        case "renvar": this.cal(a, 2); if (a[1] in v) { const x = v[a[1]]; delete v[a[1]]; v[a[0]] = x; } break;
        case "checkvar": return this.retorna(arg in v ? "yes" : "no");
        case "countvars": return this.retorna(Object.keys(v).length);
        case "lockvar": this.locked.add(arg); break;
        case "unlockvar": this.locked.delete(arg); break;
        case "exportvars":
          this.fitxer("vars.txt", Object.entries(v).map(([k, x]) => `${k} = ${x}\n`).join(""));
          this.escriu("Variables exportades a vars.txt"); break;

        // 3. Llistes
        case "createlist": this.lists[arg] = []; break;
        case "addtolist": { const [nom, val] = particio(arg); this.llista(nom).push(this.valor(val)); break; }
        case "removefromlist": { this.cal(a, 2); const l = this.llista(a[0]); l.splice(this.index(l, a[1]), 1); break; }
        case "getfromlist": { this.cal(a, 2); const l = this.llista(a[0]); return this.retorna(l[this.index(l, a[1])]); }
        case "countlist": return this.retorna(this.llista(arg).length);
        case "showlist": this.llista(arg).forEach((x, i) => this.escriu(`[${i}] ${x}`)); break;
        case "sortlist":
          this.llista(arg).sort((x, y) => {
            const nx = esNumero(x), ny = esNumero(y);
            if (nx && ny) return num(x) - num(y);
            if (nx !== ny) return nx ? -1 : 1;
            return String(x) < String(y) ? -1 : String(x) > String(y) ? 1 : 0;
          }); break;
        case "clearlist": this.llista(arg).length = 0; break;
        case "searchlist": {
          const [nom, terme] = particio(arg);
          const trobats = [];
          this.llista(nom).forEach((x, i) => { if (String(x).toLowerCase().includes(terme.toLowerCase())) trobats.push(i); });
          if (!inline) this.escriu(`'${terme}': ` + (trobats.length ? trobats.map((i) => `[${i}]`).join(", ") : "no trobat"));
          return this.retorna(trobats.length ? trobats[0] : -1);
        }
        case "joinlist": { const [nom, sep] = particio(arg); return this.retorna(this.llista(nom).map(String).join(sep)); }
        case "reverse": this.llista(arg).reverse(); break;
        case "poplist": { const l = this.llista(arg); if (!l.length) throw new ChaufaError(`la llista '${arg}' és buida`); return this.retorna(l.pop()); }
        case "duplicatelist": this.cal(a, 2); this.lists[a[0]] = [...this.llista(a[1])]; break;
        case "sumlist": return this.retorna(this.llista(arg).reduce((s, x) => s + num(x), 0));

        // 4. Taules
        case "createtable": this.tableHeaders = arg.split(",").map((h) => h.trim()); this.tableRows = []; break;
        case "insertrow": {
          const cel = arg.split(",").map((c) => c.trim());
          if (cel.length !== this.tableHeaders.length) throw new ChaufaError(`la fila té ${cel.length} valors però la taula té ${this.tableHeaders.length} columnes`);
          this.tableRows.push(cel); break;
        }
        case "deleterow": this.tableRows.splice(this.fila(arg), 1); break;
        case "showtable": this.mostraTaula(this.tableRows); break;
        case "filtertable": {
          const m = /^(\S+)\s*(==|!=|>=|<=|>|<)\s*(.+)/.exec(arg);
          if (!m) throw new ChaufaError(`filtre no vàlid: ${arg}`);
          const c = this.col(m[1]), op = m[2], ref = m[3].trim();
          this.mostraTaula(this.tableRows.filter((r) => {
            let x = r[c], y = ref;
            if (esNumero(x) && esNumero(y)) { x = num(x); y = num(y); }
            return compara(x, op, y);
          })); break;
        }
        case "countrows": return this.retorna(this.tableRows.length);
        case "getcell": this.cal(a, 2); return this.retorna(this.tableRows[this.fila(a[0])][this.col(a[1])]);
        case "updatecell": this.cal(a, 2); { const f = this.fila(a[0]), c = this.col(a[1]); this.tableRows[f][c] = a.slice(2).join(" "); } break;
        case "cleartable": this.tableHeaders = []; this.tableRows = []; break;
        case "exporttable": {
          const q = (x) => (/[",\n]/.test(x) ? `"${String(x).replace(/"/g, '""')}"` : x);
          this.fitxer("table.csv", [this.tableHeaders, ...this.tableRows].map((r) => r.map(q).join(",")).join("\r\n") + "\r\n");
          this.escriu("Taula exportada a table.csv"); break;
        }

        // 5. Text
        case "uppercase": return this.retorna(String(this.valor(arg)).toUpperCase());
        case "lowercase": return this.retorna(String(this.valor(arg)).toLowerCase());
        case "len": return this.retorna([...String(this.valor(arg))].length);
        case "trim": return this.retorna(String(this.valor(arg)).trim());
        case "replace": {
          this.cal(a, 2); this.bloquejada(a[0]);
          v[a[0]] = String(a[0] in v ? v[a[0]] : "").split(a[1]).join(a.slice(2).join(" "));
          return this.retorna(v[a[0]]);
        }
        case "substring": { this.cal(a, 3); const t = String(this.valor(a[0])), i = Math.trunc(num(a[1])), n = Math.trunc(num(a[2])); return this.retorna(t.slice(i, i + n)); }
        case "concat": return this.retorna(a.map((x) => String(this.valor(x))).join(""));
        case "contains": this.cal(a, 2); return this.retorna(String(this.valor(a[0])).includes(String(this.valor(a[1]))) ? "yes" : "no");
        case "split": {
          this.cal(a, 1);
          const t = String(this.valor(a[0])), sep = a.length > 1 ? a[1] : " ", nom = a.length > 2 ? a[2] : a[0] + "_list";
          this.lists[nom] = t.split(sep); return this.retorna(this.lists[nom].length);
        }
        case "capitalize": { const t = String(this.valor(arg)); return this.retorna(t.slice(0, 1).toUpperCase() + t.slice(1)); }
        case "repeattext": this.cal(a, 2); return this.retorna(String(this.valor(a[0])).repeat(Math.max(0, Math.trunc(num(a[1])))));
        case "padleft": { this.cal(a, 2); const c = a.length > 2 ? a[2][0] : " "; return this.retorna(String(this.valor(a[0])).padStart(Math.trunc(num(a[1])), c)); }

        // 6. Aritmètica
        case "math1x1": return this.retorna("OK");
        case "add": case "sub": case "mult": case "div": case "mod": case "max": case "min": {
          this.cal(a, 2);
          const x = num(this.valor(a[0])), y = num(this.valor(a[1]));
          if ((cmd === "div" || cmd === "mod") && y === 0) throw new ChaufaError("divisió per zero");
          const r = { add: x + y, sub: x - y, mult: x * y, div: x / y, mod: ((x % y) + y) % y, max: Math.max(x, y), min: Math.min(x, y) }[cmd];
          return this.retorna(Number.isFinite(r) ? Math.round(r * 1e10) / 1e10 : r);
        }
        case "round": return this.retorna(arrodoneixBanquer(num(this.valor(arg))));

        // 7. Data, hora i registre
        case "gettime": return this.retorna(`${dos(ara.getHours())}:${dos(ara.getMinutes())}:${dos(ara.getSeconds())}`);
        case "getdate": return this.retorna(`${dos(ara.getDate())}/${dos(ara.getMonth() + 1)}/${ara.getFullYear()}`);
        case "getyear": return this.retorna(ara.getFullYear());
        case "getmonth": return this.retorna(ara.getMonth() + 1);
        case "getday": return this.retorna(ara.getDate());
        case "log": this.logHistory.push(`[${dos(ara.getHours())}:${dos(ara.getMinutes())}:${dos(ara.getSeconds())}] ${arg}`); break;
        case "showlog": this.escriu("--- LOG ---"); this.logHistory.forEach((e) => this.escriu(e)); this.escriu("-----------"); break;

        default: throw new ChaufaError(pistaOrdre(cmd));
      }
      return null;
    }
  }

  // Tradueix els noms de les funcions d'un programa a l'altre idioma (els textos no es toquen).
  function tradueix(codi, a) {
    const nom = (c) => { const en = canonic(c); return a === "ca" ? (NOM_CA[en] || c) : (ALIES[treuAccents(c).replace(/\./g, "")] || c); };
    return codi.split("\n").map((l) => {
      const m = /^(\s*):(\S+)(.*)$/.exec(l);
      let out = l;
      if (m) {
        let resta = m[3];
        const en = canonic(m[2]);
        if (en === "if") resta = a === "ca" ? resta.replace(/(==|!=)\s*yes\b/g, "$1 sí") : resta.replace(/(==|!=)\s*s[ií]\b/g, "$1 yes");
        out = `${m[1]}:${nom(m[2])}${resta}`;
      }
      return out.replace(/\(:([^\s()]+)/g, (_, c) => `(:${nom(c)}`);
    }).join("\n");
  }

  arrel.Chaufa = { Interpret, tradueix, canonic, NOM_CA, ALIES, DADES };
})(typeof window !== "undefined" ? window : globalThis);
