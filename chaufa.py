#!/usr/bin/env python3
"""Chaufa — intèrpret del llenguatge Chaufa (.cha).

Ús:  python3 chaufa.py fitxer.cha     executa un programa
     python3 chaufa.py                mode interactiu (escriu :help)

Regles bàsiques
  /text          mostra text per pantalla (admet interpolació: (:funcio args))
  :funcio args   executa una funció
  # comentari    línia ignorada

Les funcions que "retornen" un valor el deixen al buffer temporal; després
:savevar nom el desa en una variable. Dins d'un text, (:funcio args) s'hi
substitueix pel resultat.
"""
import csv
import datetime as dt
import os
import re
import sys

VERSIO = "1.3.1"


class ChaufaError(Exception):
    pass


def es_numero(v):
    try:
        float(v)
        return True
    except (TypeError, ValueError):
        return False


def num(v):
    try:
        f = float(v)
    except (TypeError, ValueError):
        raise ChaufaError(f"'{v}' no és un número")
    return int(f) if f.is_integer() else f


def fmt(v):
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


# Noms en català de cada funció (també es poden escriure amb accents).
ALIES = {
    "espai": "printspace", "linia": "printline", "netejapantalla": "clearscreen",
    "demanatext": "inserttext", "demananumero": "asknumber", "demanadata": "askdate",
    "confirma": "confirm", "pausa": "pause", "resultat": "saveinfo",
    "desa": "savevar", "carrega": "loadvar", "esborra": "deletevar", "mostravars": "showallvars",
    "buidavars": "clearallvars", "copiavar": "copyvar", "reanomena": "renvar", "existeix": "checkvar",
    "comptavars": "countvars", "bloqueja": "lockvar", "desbloqueja": "unlockvar", "exportavars": "exportvars",
    "creallista": "createlist", "afegeix": "addtolist", "treu": "removefromlist", "agafa": "getfromlist",
    "compta": "countlist", "mostrallista": "showlist", "ordena": "sortlist", "buidallista": "clearlist",
    "cercallista": "searchlist", "uneix": "joinlist", "inverteix": "reverse", "treuultim": "poplist",
    "duplica": "duplicatelist", "sumallista": "sumlist",
    "creataula": "createtable", "afegeixfila": "insertrow", "esborrafila": "deleterow",
    "mostrataula": "showtable", "filtra": "filtertable", "comptafiles": "countrows", "cella": "getcell",
    "canviacella": "updatecell", "buidataula": "cleartable", "exportataula": "exporttable",
    "majuscules": "uppercase", "minuscules": "lowercase", "llargada": "len", "retalla": "trim",
    "substitueix": "replace", "tros": "substring", "enganxa": "concat", "conte": "contains",
    "trosseja": "split", "capitalitza": "capitalize", "repeteix": "repeattext", "omple": "padleft",
    "prova1x1": "math1x1", "suma": "add", "resta": "sub", "multiplica": "mult", "divideix": "div",
    "residu": "mod", "arrodoneix": "round", "maxim": "max", "minim": "min",
    "hora": "gettime", "data": "getdate", "any": "getyear", "mes": "getmonth", "dia": "getday",
    "registra": "log", "mostraregistre": "showlog",
    "si": "if", "sino": "else", "fisi": "endif", "fi": "endprogram",
}
NOM_CA = {en: ca for ca, en in ALIES.items()}
_ACCENTS = str.maketrans("àáèéìíïòóùúüç", "aaeeiiiooouuc", "·")


def canonic(cmd):
    """Nom intern (anglès) d'una funció escrita en català o en anglès."""
    c = cmd.lower().translate(_ACCENTS).replace(".", "")
    return ALIES.get(c, c)


# Pistes per a qui comença: si una línia o una ordre no s'entén, Chaufa suggereix com arreglar-la.
_ORDRES = sorted(set(ALIES) | set(ALIES.values()))
_MOSTRA = {"mostra", "escriu", "imprimeix", "digues", "diu", "print", "show", "echo", "say", "write"}


def _distancia(a, b):
    ant = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        act = [i]
        for j, cb in enumerate(b, 1):
            act.append(min(ant[j] + 1, act[j - 1] + 1, ant[j - 1] + (ca != cb)))
        ant = act
    return ant[-1]


def suggereix(cmd):
    """L'ordre coneguda més semblant a la que s'ha escrit, o None."""
    c = cmd.lower().translate(_ACCENTS).replace(".", "")
    marge = 1 if len(c) <= 4 else 2
    millor, dist = None, marge + 1
    for o in _ORDRES:
        d = _distancia(c, o)
        if d < dist:
            millor, dist = o, d
    return millor


def pista_linia(line):
    primera = line.split(" ", 1)[0]
    if canonic(primera) in _ORDRES:
        return f"no entenc «{line}». Les ordres comencen amb dos punts: prova «:{line}»."
    return (f"no entenc «{line}». Per mostrar-ho per pantalla, posa-hi una barra al davant: «/{line}». "
            "Per donar una ordre, comença amb dos punts, com «:afegeix compra pa».")


def pista_ordre(cmd):
    base = f"no conec l'ordre «:{cmd}»."
    if cmd.lower().translate(_ACCENTS) in _MOSTRA:
        return base + " Per mostrar text no cal cap ordre: escriu una barra i el text, com «/Hola»."
    sug = suggereix(cmd)
    if sug:
        return base + f" Potser volies dir «:{sug}»?"
    return base + " Pots veure-les totes a la Referència."


def si_no(v):
    t = str(v).strip().lower().translate(_ACCENTS)
    return {"si": "yes", "yes": "yes", "no": "no"}.get(t, v)


class ChaufaInterpreter:
    INTERP = re.compile(r"\(:([^\s()]+)([^()]*)\)")

    def __init__(self, entrada=input, sortida=print):
        self.input = entrada
        self.print = sortida
        self.variables = {}
        self.locked = set()
        self.lists = {}
        self.table_headers = []
        self.table_rows = []
        self.log_history = []
        self.temp_info = ""
        self.linia = 0

    # ---------- execució ----------
    def run_file(self, filename):
        if not os.path.exists(filename):
            self.print(f"Error: File '{filename}' not found.")
            return 1
        with open(filename, "r", encoding="utf-8") as f:
            return self.run_lines(f.readlines())

    def run_lines(self, lines):
        # pila de condicionals: cada element = (executant_aquesta_branca, ja_s_ha_executat_alguna)
        pila = []
        for self.linia, crua in enumerate(lines, 1):
            line = crua.strip()
            if not line or line.startswith("#"):
                continue
            actiu = all(e[0] for e in pila)
            try:
                if line.startswith(":"):
                    cmd, _, arg = line[1:].strip().partition(" ")
                    cmd = canonic(cmd)
                    if cmd == "if":
                        cond = actiu and self.condicio(arg)
                        pila.append([cond, cond])
                        continue
                    if cmd == "else":
                        if not pila:
                            raise ChaufaError(":else sense :if")
                        pila[-1][0] = not pila[-1][1]
                        continue
                    if cmd == "endif":
                        if not pila:
                            raise ChaufaError(":endif sense :if")
                        pila.pop()
                        continue
                    if not actiu:
                        continue
                    if cmd == "endprogram":
                        return 0
                    self.execute_command(cmd, self.interpola(arg.strip()))
                elif line.startswith("/"):
                    if actiu:
                        self.print(self.interpola(line[1:]))
                elif actiu:
                    raise ChaufaError(pista_linia(line))
            except ChaufaError as e:
                self.print(f"Chaufa error (línia {self.linia}): {e}")
                return 1
            except IndexError:
                self.print(f"Chaufa error (línia {self.linia}): falten arguments a «{line}»")
                return 1
        if pila:
            self.print("Chaufa error: falta :endif")
            return 1
        return 0

    # ---------- interpolació i valors ----------
    def interpola(self, text):
        # resol de dins cap a fora per si hi ha crides niades
        for _ in range(20):
            nou = self.INTERP.sub(lambda m: fmt(self.avalua(canonic(m.group(1)), m.group(2).strip())), text)
            if nou == text:
                break
            text = nou
        return text

    def valor(self, token):
        """Un argument pot ser el nom d'una variable o un valor literal."""
        return self.variables.get(token, token)

    def avalua(self, cmd, arg):
        """Executa una funció i en retorna el resultat (per a la interpolació)."""
        if cmd == "saveinfo":
            return self.temp_info
        abans = self.temp_info
        res = self.execute_command(cmd, arg, inline=True)
        if res is None:
            res = self.temp_info if self.temp_info != abans else ""
        return res

    def condicio(self, expr):
        m = re.match(r"\s*(\S+)\s*(==|!=|>=|<=|>|<)\s*(.*?)\s*$", self.interpola(expr))
        if not m:
            raise ChaufaError(f"condició no vàlida: {expr}")
        a, op, b = si_no(self.valor(m.group(1))), m.group(2), si_no(self.valor(m.group(3)))
        if es_numero(a) and es_numero(b):
            a, b = float(a), float(b)
        else:
            a, b = str(a), str(b)
        try:
            return {"==": a == b, "!=": a != b, ">": a > b, "<": a < b, ">=": a >= b, "<=": a <= b}[op]
        except TypeError:
            raise ChaufaError(f"no es pot comparar {a!r} amb {b!r}")

    def retorna(self, v):
        self.temp_info = fmt(v)
        return self.temp_info

    def llista(self, nom):
        if nom not in self.lists:
            raise ChaufaError(f"la llista '{nom}' no existeix. Primer crea-la amb «:creallista {nom}».")
        return self.lists[nom]

    def col(self, nom):
        if nom not in self.table_headers:
            raise ChaufaError(f"la columna '{nom}' no existeix")
        return self.table_headers.index(nom)

    def fila(self, idx):
        i = int(num(idx))
        if not 0 <= i < len(self.table_rows):
            raise ChaufaError(f"la fila {idx} no existeix")
        return i

    def mostra_taula(self, files):
        if not self.table_headers:
            raise ChaufaError("no hi ha cap taula (fes servir :createtable)")
        amples = [max(len(str(x)) for x in [h] + [r[i] for r in files]) for i, h in enumerate(self.table_headers)]
        sep = "+" + "+".join("-" * (w + 2) for w in amples) + "+"
        linia = lambda cel: "| " + " | ".join(str(c).ljust(w) for c, w in zip(cel, amples)) + " |"
        self.print(sep)
        self.print(linia(self.table_headers))
        self.print(sep)
        for r in files:
            self.print(linia(r))
        self.print(sep)

    # ---------- funcions ----------
    def execute_command(self, cmd, arg, inline=False):
        a = arg.split()
        v = self.variables
        now = dt.datetime.now()

        # 1. Entrada, sortida i pantalla
        if cmd == "printspace":
            self.print("")
        elif cmd == "printline":
            self.print("-" * 40)
        elif cmd == "clearscreen":
            self.print("\033[2J\033[H", end="") if self.print is print else None
        elif cmd == "inserttext":
            self.temp_info = self.input("> ")
        elif cmd == "asknumber":
            while True:
                r = self.input("# ")
                if es_numero(r):
                    return self.retorna(num(r))
                self.print("Escriu un número, si us plau.")
        elif cmd == "askdate":
            while True:
                r = self.input("DD/MM/YYYY > ")
                try:
                    dt.datetime.strptime(r, "%d/%m/%Y")
                    return self.retorna(r)
                except ValueError:
                    self.print("Data no vàlida (format DD/MM/YYYY).")
        elif cmd == "confirm":
            r = self.input(f"{arg} (s/n) > ").strip().lower()
            return self.retorna("yes" if r in ("s", "si", "sí", "y", "yes") else "no")
        elif cmd == "pause":
            self.input("Prem Enter per continuar...")
        elif cmd == "saveinfo":
            pass  # el valor ja és al buffer

        # 2. Variables
        elif cmd == "savevar":
            if not arg:
                raise ChaufaError(":savevar necessita un nom")
            if arg in self.locked:
                raise ChaufaError(f"la variable '{arg}' està bloquejada")
            v[arg] = self.temp_info
        elif cmd == "loadvar":
            if arg not in v:
                raise ChaufaError(f"la variable '{arg}' no existeix. Primer desa-hi un valor amb «:desa {arg}».")
            return self.retorna(v[arg])
        elif cmd == "deletevar":
            if arg in self.locked:
                raise ChaufaError(f"la variable '{arg}' està bloquejada")
            v.pop(arg, None)
        elif cmd == "showallvars":
            for k, val in v.items():
                self.print(f"{k} = {val}" + (" (bloquejada)" if k in self.locked else ""))
        elif cmd == "clearallvars":
            for k in list(v):
                if k not in self.locked:
                    del v[k]
        elif cmd == "copyvar":
            desti, origen = a[0], a[1]
            v[desti] = v.get(origen, "")
        elif cmd == "renvar":
            nou, vell = a[0], a[1]
            if vell in v:
                v[nou] = v.pop(vell)
        elif cmd == "checkvar":
            return self.retorna("yes" if arg in v else "no")
        elif cmd == "countvars":
            return self.retorna(len(v))
        elif cmd == "lockvar":
            self.locked.add(arg)
        elif cmd == "unlockvar":
            self.locked.discard(arg)
        elif cmd == "exportvars":
            with open("vars.txt", "w", encoding="utf-8") as f:
                for k, val in v.items():
                    f.write(f"{k} = {val}\n")
            self.print("Variables exportades a vars.txt")

        # 3. Llistes
        elif cmd == "createlist":
            self.lists[arg] = []
        elif cmd == "addtolist":
            nom, _, valor = arg.partition(" ")
            self.llista(nom).append(self.valor(valor))
        elif cmd == "removefromlist":
            l = self.llista(a[0]); i = int(num(a[1]))
            if not 0 <= i < len(l):
                raise ChaufaError(f"índex {i} fora de la llista")
            l.pop(i)
        elif cmd == "getfromlist":
            l = self.llista(a[0]); i = int(num(a[1]))
            if not 0 <= i < len(l):
                raise ChaufaError(f"índex {i} fora de la llista")
            return self.retorna(l[i])
        elif cmd == "countlist":
            return self.retorna(len(self.llista(arg)))
        elif cmd == "showlist":
            for i, x in enumerate(self.llista(arg)):
                self.print(f"[{i}] {x}")
        elif cmd == "sortlist":
            l = self.llista(arg)
            l.sort(key=lambda x: (0, float(x)) if es_numero(x) else (1, str(x)))
        elif cmd == "clearlist":
            self.llista(arg).clear()
        elif cmd == "searchlist":
            nom, _, terme = arg.partition(" ")
            trobats = [i for i, x in enumerate(self.llista(nom)) if terme.lower() in str(x).lower()]
            if not inline:
                self.print(f"'{terme}': " + (", ".join(f"[{i}]" for i in trobats) if trobats else "no trobat"))
            return self.retorna(trobats[0] if trobats else -1)
        elif cmd == "joinlist":
            nom, _, sep = arg.partition(" ")
            return self.retorna(sep.join(str(x) for x in self.llista(nom)))
        elif cmd == "reverse":
            self.llista(arg).reverse()
        elif cmd == "poplist":
            l = self.llista(arg)
            if not l:
                raise ChaufaError(f"la llista '{arg}' és buida")
            return self.retorna(l.pop())
        elif cmd == "duplicatelist":
            self.lists[a[0]] = list(self.llista(a[1]))
        elif cmd == "sumlist":
            return self.retorna(sum(num(x) for x in self.llista(arg)))

        # 4. Taules
        elif cmd == "createtable":
            self.table_headers = [h.strip() for h in arg.split(",")]
            self.table_rows = []
        elif cmd == "insertrow":
            cel = [c.strip() for c in arg.split(",")]
            if len(cel) != len(self.table_headers):
                raise ChaufaError(f"la fila té {len(cel)} valors però la taula té {len(self.table_headers)} columnes")
            self.table_rows.append(cel)
        elif cmd == "deleterow":
            self.table_rows.pop(self.fila(arg))
        elif cmd == "showtable":
            self.mostra_taula(self.table_rows)
        elif cmd == "filtertable":
            m = re.match(r"(\S+)\s*(==|!=|>=|<=|>|<)\s*(.+)", arg)
            if not m:
                raise ChaufaError(f"filtre no vàlid: {arg}")
            c, op, ref = self.col(m.group(1)), m.group(2), m.group(3).strip()
            def passa(cel):
                x, y = cel, ref
                if es_numero(x) and es_numero(y):
                    x, y = float(x), float(y)
                return {"==": x == y, "!=": x != y, ">": x > y, "<": x < y, ">=": x >= y, "<=": x <= y}[op]
            self.mostra_taula([r for r in self.table_rows if passa(r[c])])
        elif cmd == "countrows":
            return self.retorna(len(self.table_rows))
        elif cmd == "getcell":
            return self.retorna(self.table_rows[self.fila(a[0])][self.col(a[1])])
        elif cmd == "updatecell":
            self.table_rows[self.fila(a[0])][self.col(a[1])] = " ".join(a[2:])
        elif cmd == "cleartable":
            self.table_headers, self.table_rows = [], []
        elif cmd == "exporttable":
            with open("table.csv", "w", newline="", encoding="utf-8") as f:
                w = csv.writer(f)
                w.writerow(self.table_headers)
                w.writerows(self.table_rows)
            self.print("Taula exportada a table.csv")

        # 5. Text
        elif cmd == "uppercase":
            return self.retorna(str(self.valor(arg)).upper())
        elif cmd == "lowercase":
            return self.retorna(str(self.valor(arg)).lower())
        elif cmd == "len":
            return self.retorna(len(str(self.valor(arg))))
        elif cmd == "trim":
            return self.retorna(str(self.valor(arg)).strip())
        elif cmd == "replace":
            nom, vell, nou = a[0], a[1], " ".join(a[2:])
            if nom in self.locked:
                raise ChaufaError(f"la variable '{nom}' està bloquejada")
            v[nom] = str(v.get(nom, "")).replace(vell, nou)
            return self.retorna(v[nom])
        elif cmd == "substring":
            text, ini, llarg = str(self.valor(a[0])), int(num(a[1])), int(num(a[2]))
            return self.retorna(text[ini:ini + llarg])
        elif cmd == "concat":
            return self.retorna("".join(str(self.valor(x)) for x in a))
        elif cmd == "contains":
            return self.retorna("yes" if str(self.valor(a[1])) in str(self.valor(a[0])) else "no")
        elif cmd == "split":
            text, sep = str(self.valor(a[0])), (a[1] if len(a) > 1 else " ")
            nom = a[2] if len(a) > 2 else (a[0] + "_list")
            self.lists[nom] = text.split(sep)
            return self.retorna(len(self.lists[nom]))
        elif cmd == "capitalize":
            t = str(self.valor(arg))
            return self.retorna(t[:1].upper() + t[1:])
        elif cmd == "repeattext":
            return self.retorna(str(self.valor(a[0])) * int(num(a[1])))
        elif cmd == "padleft":
            farc = a[2] if len(a) > 2 else " "
            return self.retorna(str(self.valor(a[0])).rjust(int(num(a[1])), farc[0]))

        # 6. Aritmètica
        elif cmd == "math1x1":
            return self.retorna("OK" if 1 * 1 == 1 and 2 + 2 == 4 else "ERROR")
        elif cmd in ("add", "sub", "mult", "div", "mod", "max", "min"):
            x, y = num(self.valor(a[0])), num(self.valor(a[1]))
            if cmd in ("div", "mod") and y == 0:
                raise ChaufaError("divisió per zero")
            ops = {"add": x + y, "sub": x - y, "mult": x * y, "div": (x / y if cmd == "div" else 0),
                   "mod": (x % y if cmd == "mod" else 0), "max": max(x, y), "min": min(x, y)}
            return self.retorna(round(ops[cmd], 10))
        elif cmd == "round":
            return self.retorna(int(round(float(num(self.valor(arg))))))

        # 7. Data, hora i registre
        elif cmd == "gettime":
            return self.retorna(now.strftime("%H:%M:%S"))
        elif cmd == "getdate":
            return self.retorna(now.strftime("%d/%m/%Y"))
        elif cmd == "getyear":
            return self.retorna(now.year)
        elif cmd == "getmonth":
            return self.retorna(now.month)
        elif cmd == "getday":
            return self.retorna(now.day)
        elif cmd == "log":
            self.log_history.append(f"[{now.strftime('%H:%M:%S')}] {arg}")
        elif cmd == "showlog":
            self.print("--- LOG ---")
            for e in self.log_history:
                self.print(e)
            self.print("-----------")

        else:
            raise ChaufaError(pista_ordre(cmd))
        return None



# Ajuda integrada del mode interactiu (generada a partir de FUNCTIONS.md)
AJUDA = [
    ('Entrada, sortida i pantalla', [
        ('/', 'Mostra text a la pantalla del terminal', '/Display this message'),
        (':inserttext', "Demana a l'usuari que escrigui un text", ':inserttext'),
        (':saveinfo', "Desa l'últim valor escrit o calculat a la memòria temporal", '/Value: (:saveinfo)'),
        (':clearscreen', 'Neteja la pantalla del terminal', ':clearscreen'),
        (':printline', 'Dibuixa una línia horitzontal de separació', ':printline'),
        (':pause', "Atura l'execució fins que es prem una tecla", ':pause'),
        (':asknumber', "Demana un número a l'usuari", ':asknumber'),
        (':askdate', 'Demana una data', ':askdate'),
        (':confirm', 'Demana una confirmació de sí o no', ':confirm Are you sure?'),
        (':printspace', 'Escriu una línia en blanc', ':printspace'),
    ]),
    ('Memòria i variables', [
        (':savevar', 'Guarda el valor de la memòria temporal en una variable amb nom', ':savevar variable_name'),
        (':loadvar', "Recupera el valor d'una variable", '(:loadvar variable_name)'),
        (':deletevar', 'Esborra una variable de la memòria', ':deletevar variable_name'),
        (':showallvars', 'Mostra totes les variables i el seu contingut', ':showallvars'),
        (':clearallvars', 'Esborra totes les variables', ':clearallvars'),
        (':copyvar', "Copia el valor d'una variable en una de nova", ':copyvar target_var source_var'),
        (':renvar', "Canvia el nom d'una variable", ':renvar new_key old_key'),
        (':checkvar', 'Comprova si existeix una variable', ':checkvar key'),
        (':countvars', 'Retorna quantes variables hi ha guardades', '(:countvars)'),
        (':lockvar', 'Bloqueja una variable perquè només es pugui llegir', ':lockvar key'),
        (':unlockvar', 'Desbloqueja una variable', ':unlockvar key'),
        (':exportvars', 'Exporta les variables a un fitxer de text', ':exportvars'),
    ]),
    ('Llistes', [
        (':createlist', 'Crea una llista buida', ':createlist list_name'),
        (':addtolist', "Afegeix un valor al final d'una llista", ':addtolist list_name value'),
        (':removefromlist', "Treu un element d'una llista per la seva posició", ':removefromlist list_name 0'),
        (':getfromlist', "Obté un element d'una llista per la seva posició", '(:getfromlist list_name 0)'),
        (':countlist', 'Retorna quants elements té una llista', '(:countlist list_name)'),
        (':showlist', "Mostra tots els elements d'una llista", ':showlist list_name'),
        (':sortlist', 'Ordena la llista de més petit a més gran', ':sortlist list_name'),
        (':clearlist', 'Buida una llista', ':clearlist list_name'),
        (':searchlist', "Cerca un terme dins d'una llista", ':searchlist list_name term'),
        (':joinlist', "Uneix els elements d'una llista amb un separador", ':joinlist list_name ,'),
        (':reverse', "Inverteix l'ordre d'una llista", ':reverse list_name'),
        (':poplist', "Treu i retorna l'últim element d'una llista", '(:poplist list_name)'),
        (':duplicatelist', 'Duplica una llista amb un nom nou', ':duplicatelist target source'),
    ]),
    ('Taules', [
        (':createtable', "Defineix les columnes d'una taula", ':createtable Name,Age,Role'),
        (':insertrow', 'Afegeix una fila de dades separades per comes', ':insertrow Alice,28,Admin'),
        (':deleterow', 'Esborra una fila per la seva posició (comença per 0)', ':deleterow 0'),
        (':showtable', 'Mostra la taula ben formatada al terminal', ':showtable'),
        (':filtertable', 'Mostra les files que compleixen una condició', ':filtertable Age > 20'),
        (':countrows', 'Retorna quantes files té la taula', '(:countrows)'),
        (':getcell', 'Obté una cel·la per fila i columna', '(:getcell 0 Name)'),
        (':updatecell', "Canvia el valor d'una cel·la per fila i columna", ':updatecell 0 Age 29'),
        (':cleartable', 'Buida la taula, columnes incloses', ':cleartable'),
        (':exporttable', 'Exporta la taula a un fitxer CSV', ':exporttable'),
    ]),
    ('Text', [
        (':uppercase', 'Passa un text a majúscules', ':uppercase text'),
        (':lowercase', 'Passa un text a minúscules', ':lowercase text'),
        (':len', 'Retorna quants caràcters té un text', '(:len text)'),
        (':trim', 'Treu els espais del principi i del final', ':trim text'),
        (':replace', 'Substitueix un fragment de text per un altre', ':replace target_var old new'),
        (':substring', "Extreu un tros de text a partir d'una posició i una llargada", '(:substring text 0 5)'),
        (':concat', 'Uneix dos textos', ':concat str1 str2'),
        (':contains', 'Comprova si un text conté un fragment', ':contains text query'),
        (':split', 'Divideix un text en una llista amb un separador', ':split text ,'),
        (':capitalize', 'Posa en majúscula la primera lletra', ':capitalize text'),
        (':repeattext', 'Repeteix un text N vegades', ':repeattext text 3'),
        (':padleft', "Omple un text per l'esquerra fins a una llargada", ':padleft text 10 0'),
    ]),
    ('Aritmètica', [
        (':math1x1', 'Fa una comprovació interna del càlcul', '(:math1x1)'),
        (':add', 'Suma dos números', ':add 10 5'),
        (':sub', 'Resta el segon número del primer', ':sub 10 5'),
        (':mult', 'Multiplica dos números', ':mult 4 5'),
        (':div', 'Divideix el primer número pel segon', ':div 20 4'),
        (':mod', "Calcula el residu d'una divisió", ':mod 10 3'),
        (':round', "Arrodoneix un decimal a l'enter més proper", ':round 4.7'),
        (':max', 'Retorna el valor més gran', ':max 12 45'),
        (':min', 'Retorna el valor més petit', ':min 12 45'),
        (':sumlist', "Suma tots els números d'una llista", '(:sumlist list_name)'),
    ]),
    ('Data, hora i registre', [
        (':gettime', "Retorna l'hora actual (HH:MM:SS)", '(:gettime)'),
        (':getdate', 'Retorna la data actual (DD/MM/AAAA)', '(:getdate)'),
        (':getyear', "Retorna l'any actual", '(:getyear)'),
        (':getmonth', 'Retorna el número del mes actual', '(:getmonth)'),
        (':getday', 'Retorna el dia del mes', '(:getday)'),
        (':log', 'Afegeix una entrada amb hora al registre de la sessió', ':log System check complete'),
        (':showlog', 'Mostra tot el registre de la sessió', ':showlog'),
    ]),
    ('Control del programa', [
        (':if', 'Obre un bloc condicional', ':if variable == value'),
        (':else', 'Obre el bloc alternatiu', ':else'),
        (':endif', 'Tanca el bloc condicional', ':endif'),
        (':endprogram', 'Acaba el programa', ':endprogram'),
    ]),
]


def mostra_ajuda(arg, escriu=print):
    """:help sense res: llista per categories. :help nom: explica una funció."""
    arg = canonic(arg.strip().lstrip(":")) if arg.strip() else ""
    if not arg:
        escriu("Chaufa " + VERSIO + " — mode interactiu")
        escriu("  /text            mostra un text      :funció arguments   executa una funció")
        escriu("  (:funció)        dins d'un text, s'hi posa el resultat")
        escriu("  Cada funció té nom en anglès i en català: :addtolist o :afegeix, :if o :si…")
        escriu("  :help nom        explica una funció (p. ex. :help afegeix)")
        escriu("  :help paraula    cerca funcions (p. ex. :help llista)")
        escriu("  :reset           esborra variables, llistes i taula")
        escriu("  :exit            surt (també :surt o Ctrl+D)   :ajuda = :help")
        escriu("")
        for grup, funcions in AJUDA:
            noms = "  ".join(f + (f"/{NOM_CA[f[1:]]}" if f[1:] in NOM_CA else "") for f, _, _ in funcions)
            escriu(f"{grup}:")
            escriu("  " + noms)
        return
    trobades = []
    for grup, funcions in AJUDA:
        for f, desc, ex in funcions:
            nom = f.lstrip(":")
            if nom == arg:
                ca = NOM_CA.get(nom)
                escriu(f"{f}" + (f"  (en català: :{ca})" if ca else "") + f"  ·  {grup}")
                escriu(f"  {desc}")
                escriu(f"  Exemple: {ex}")
                return
            if arg in nom or arg in desc.lower():
                trobades.append((f, desc))
    if trobades:
        escriu(f"Funcions relacionades amb «{arg}»:")
        for f, desc in trobades[:12]:
            escriu(f"  {f:<16} {desc}")
    else:
        escriu(f"No conec cap funció «{arg}». Escriu :help per veure-les totes.")


def mode_interactiu(entrada=input, sortida=print):
    """Consola: cada línia s'executa en acabar-la; els blocs :if es tanquen amb :endif."""
    try:
        import readline  # noqa: F401  (historial amb les fletxes, si n'hi ha)
    except ImportError:
        pass
    interp = ChaufaInterpreter(entrada=entrada, sortida=sortida)
    sortida(f"Chaufa {VERSIO} — mode interactiu. Escriu :help per veure què pots fer, o :exit per sortir.")
    bloc = []
    nivell = 0
    while True:
        try:
            linia = entrada("...> " if nivell else "cha> ")
        except (EOFError, KeyboardInterrupt):
            sortida("")
            return 0
        net = linia.strip()
        ordre = canonic(net[1:].strip().split(" ", 1)[0]) if net.startswith(":") else ""
        ordre = {"ajuda": "help", "surt": "exit", "reinicia": "reset"}.get(ordre, ordre)
        if not nivell:
            if ordre in ("exit", "quit", "endprogram"):
                return 0
            if ordre == "help":
                mostra_ajuda(net[1:].strip().partition(" ")[2], sortida)
                continue
            if ordre == "reset":
                interp = ChaufaInterpreter(entrada=entrada, sortida=sortida)
                sortida("Memòria buidada.")
                continue
            if net and not net.startswith(("/", ":", "#")):
                sortida("Cada línia comença amb / (per mostrar text) o amb : (per a una funció). Escriu :help.")
                continue
        if ordre == "if":
            nivell += 1
        elif ordre == "endif" and nivell:
            nivell -= 1
        bloc.append(linia)
        if nivell == 0:
            interp.run_lines(bloc)
            bloc = []

def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-i", "--interactiu"):
        return mode_interactiu()
    if sys.argv[1] in ("-h", "--help"):
        print("Ús: python3 chaufa.py <fitxer.cha>   executa un programa")
        print("    python3 chaufa.py                mode interactiu (escriu :help)")
        print("    python3 chaufa.py --version      mostra la versió")
        return 0
    if sys.argv[1] in ("-v", "--version"):
        print(f"Chaufa {VERSIO}")
        return 0
    return ChaufaInterpreter().run_file(sys.argv[1])


if __name__ == "__main__":
    sys.exit(main())
