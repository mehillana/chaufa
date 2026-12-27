// Exemples i lliçons de la web de Chaufa. Cada programa hi és en català (ca) i en anglès (en).
window.CHAUFA_CONTINGUT = {
  heroi: {
    ca: `# Les línies amb # són notes
# 1. Pregunta el teu nom i el desa
/Com et dius?
:demanatext
:desa nom
# 2. Et saluda amb el nom i la data d'avui
/Hola, (:carrega nom)! Avui és (:data).
# 3. Fa una llista de fruita i la compta
:creallista fruita
:afegeix fruita poma
:afegeix fruita pera
/Tinc (:compta fruita) fruites a la llista.`,
    en: `# Lines with # are notes
# 1. Asks your name and saves it
/What's your name?
:inserttext
:savevar name
# 2. Greets you with your name and today's date
/Hello, (:loadvar name)! Today is (:getdate).
# 3. Makes a fruit list and counts it
:createlist fruit
:addtolist fruit apple
:addtolist fruit pear
/I have (:countlist fruit) fruits on the list.`,
    entrades: ["Etienne"],
  },

  exemples: [
    {
      id: "hola", titol: "Hola, món", nivell: "Inicial", etiquetes: ["text", "entrada"],
      desc: "Pregunta el nom i saluda amb la data i l'hora del moment.",
      entrades: ["Maahes"],
      ca: `# Hola, món
/Hola, món!
:printline
/Com et dius?
:demanatext
:desa nom
:majuscules (:carrega nom)
:desa crit
/Encantat, (:carrega nom). Ho dic més fort: (:carrega crit)!
/Són les (:hora) del (:data).`,
      en: `# Hello, world
/Hello, world!
:printline
/What's your name?
:inserttext
:savevar name
:uppercase (:loadvar name)
:savevar shout
/Nice to meet you, (:loadvar name). Louder: (:loadvar shout)!
/It's (:gettime) on (:getdate).`,
    },
    {
      id: "compra", titol: "Llista de la compra", nivell: "Inicial", etiquetes: ["llistes"],
      desc: "Afegeix productes, els ordena alfabèticament i en busca un.",
      ca: `# Llista de la compra
:creallista compra
:afegeix compra pa
:afegeix compra tomàquets
:afegeix compra oli
:afegeix compra formatge
:afegeix compra cafè
:ordena compra
/=== A COMPRAR ((:compta compra) coses) ===
:mostrallista compra
:espai
/En una línia: (:uneix compra , )
:cercallista compra oli
:treu compra 0
/Ja tinc el primer. Queden (:compta compra).`,
      en: `# Shopping list
:createlist shopping
:addtolist shopping bread
:addtolist shopping tomatoes
:addtolist shopping oil
:addtolist shopping cheese
:addtolist shopping coffee
:sortlist shopping
/=== TO BUY ((:countlist shopping) items) ===
:showlist shopping
:printspace
/On one line: (:joinlist shopping , )
:searchlist shopping oil
:removefromlist shopping 0
/Got the first one. (:countlist shopping) left.`,
    },
    {
      id: "notes", titol: "Notes de la classe", nivell: "Mitjà", etiquetes: ["taules", "càlcul"],
      desc: "Una taula d'alumnes: filtra els aprovats i calcula la mitjana.",
      ca: `# Notes de la classe
:creataula Alumne,Nota,Grup
:afegeixfila Arnau,7.5,A
:afegeixfila Berta,4,B
:afegeixfila Carla,9,A
:afegeixfila Dani,5.5,B
:mostrataula
:espai
/Aprovats (5 o més):
:filtra Nota >= 5
:creallista notes
:afegeix notes (:cella 0 Nota)
:afegeix notes (:cella 1 Nota)
:afegeix notes (:cella 2 Nota)
:afegeix notes (:cella 3 Nota)
:divideix (:sumallista notes) (:comptafiles)
:desa mitjana
/Mitjana de la classe: (:carrega mitjana)
:si mitjana >= 6
/La classe va bé.
:sino
/Cal reforçar.
:fisi`,
      en: `# Class grades
:createtable Student,Grade,Group
:insertrow Arnau,7.5,A
:insertrow Berta,4,B
:insertrow Carla,9,A
:insertrow Dani,5.5,B
:showtable
:printspace
/Passed (5 or more):
:filtertable Grade >= 5
:createlist grades
:addtolist grades (:getcell 0 Grade)
:addtolist grades (:getcell 1 Grade)
:addtolist grades (:getcell 2 Grade)
:addtolist grades (:getcell 3 Grade)
:div (:sumlist grades) (:countrows)
:savevar average
/Class average: (:loadvar average)
:if average >= 6
/The class is doing well.
:else
/Needs more practice.
:endif`,
    },
    {
      id: "propina", titol: "Calculadora de propines", nivell: "Inicial", etiquetes: ["càlcul", "entrada"],
      desc: "Demana el compte i el nombre de persones, i reparteix amb propina.",
      entrades: ["84.60", "3"],
      ca: `# Calculadora de propines
/Quant puja el compte (€)?
:demananumero
:desa compte
/Quantes persones sou?
:demananumero
:desa persones
:multiplica compte 0.10
:desa propina
:suma compte propina
:desa total
:divideix total persones
:desa cadascu
/Propina (10 %): (:carrega propina) €
/Total: (:carrega total) €
/Cada persona paga (:carrega cadascu) €`,
      en: `# Tip calculator
/How much is the bill (€)?
:asknumber
:savevar bill
/How many people?
:asknumber
:savevar people
:mult bill 0.10
:savevar tip
:add bill tip
:savevar total
:div total people
:savevar each
/Tip (10%): (:loadvar tip) €
/Total: (:loadvar total) €
/Each person pays (:loadvar each) €`,
    },
    {
      id: "inventari", titol: "Inventari del magatzem", nivell: "Mitjà", etiquetes: ["taules", "registre"],
      desc: "Controla l'estoc d'un magatzem i mostra el que s'està acabant.",
      ca: `# Inventari del magatzem
/=== CONTROL D'INVENTARI ===
:creataula ID,Article,Quantitat,Estat
:afegeixfila 101,Prestatgeria,12,Disponible
:afegeixfila 102,Cable_de_xarxa,150,Disponible
:afegeixfila 103,Servidor,2,Poc_estoc
:registra Inventari iniciat amb (:comptafiles) articles.
:mostrataula
:espai
/Articles amb poc estoc:
:filtra Estat == Poc_estoc
:canviacella 2 Quantitat 20
:canviacella 2 Estat Disponible
/Després de rebre la comanda:
:mostrataula
:mostraregistre`,
      en: `# Warehouse inventory
/=== WAREHOUSE INVENTORY CONTROL ===
:createtable ID,Item,Quantity,Status
:insertrow 101,Storage_Rack,12,Available
:insertrow 102,Network_Cable,150,Available
:insertrow 103,Server_Unit,2,Low_Stock
:log Initialized inventory table with (:countrows) records.
:showtable
:printspace
/Low stock items:
:filtertable Status == Low_Stock
:updatecell 2 Quantity 20
:updatecell 2 Status Available
/After the order arrives:
:showtable
:showlog`,
    },
    {
      id: "text", titol: "Analitzador de text", nivell: "Mitjà", etiquetes: ["text"],
      desc: "Compta paraules i lletres, canvia una paraula i busca'n una altra.",
      entrades: ["el gat menja peix i el gos dorm"],
      entrades_en: ["the cat eats fish and the dog sleeps"],
      ca: `# Analitzador de text
/Escriu una frase:
:demanatext
:desa frase
:trosseja frase
/Paraules: (:compta frase_list)
/Lletres i espais: (:llargada frase)
/En majúscules: (:majuscules frase)
/Primera paraula: (:capitalitza (:agafa frase_list 0))
:si (:conte frase gat) == sí
/Parla d'un gat!
:fisi
:substitueix frase gat tigre
/Ara: (:carrega frase)`,
      en: `# Text analyzer
/Type a sentence:
:inserttext
:savevar sentence
:split sentence
/Words: (:countlist sentence_list)
/Characters: (:len sentence)
/Uppercase: (:uppercase sentence)
/First word: (:capitalize (:getfromlist sentence_list 0))
:if (:contains sentence cat) == yes
/It mentions a cat!
:endif
:replace sentence cat tiger
/Now: (:loadvar sentence)`,
    },
    {
      id: "despeses", titol: "Despeses del mes", nivell: "Mitjà", etiquetes: ["llistes", "càlcul", "decisions"],
      desc: "Suma les despeses, compara-les amb el pressupost i avisa si te'n passes.",
      ca: `# Despeses del mes
:creallista despeses
:afegeix despeses 420
:afegeix despeses 65.30
:afegeix despeses 38
:afegeix despeses 120.75
:sumallista despeses
:desa gastat
:resta 700 gastat
:desa queda
/Has gastat (:carrega gastat) € de 700 €.
:si queda < 0
/Atenció: t'has passat (:resta 0 queda) €!
:sino
:si queda < 100
/Vas just: només et queden (:carrega queda) €.
:sino
/Tot bé: et queden (:carrega queda) €.
:fisi
:fisi
/La despesa més gran: (:maxim 420 120.75) €`,
      en: `# Monthly expenses
:createlist expenses
:addtolist expenses 420
:addtolist expenses 65.30
:addtolist expenses 38
:addtolist expenses 120.75
:sumlist expenses
:savevar spent
:sub 700 spent
:savevar left
/You spent (:loadvar spent) € of 700 €.
:if left < 0
/Warning: you went over by (:sub 0 left) €!
:else
:if left < 100
/Tight: only (:loadvar left) € left.
:else
/All good: (:loadvar left) € left.
:endif
:endif
/Biggest expense: (:max 420 120.75) €`,
    },
    {
      id: "estacio", titol: "Quina estació és?", nivell: "Mitjà", etiquetes: ["data", "decisions"],
      desc: "Mira el mes d'avui i diu en quina estació de l'any som.",
      ca: `# Quina estació és?
:mes
:desa m
/Som al mes (:carrega m) de (:any).
:si m >= 3
:si m <= 5
/És primavera.
:fisi
:fisi
:si m >= 6
:si m <= 8
/És estiu.
:fisi
:fisi
:si m >= 9
:si m <= 11
/És tardor.
:fisi
:fisi
:si m == 12
/És hivern. Bon Nadal!
:fisi
:si m <= 2
/És hivern.
:fisi`,
      en: `# Which season is it?
:getmonth
:savevar m
/It's month (:loadvar m) of (:getyear).
:if m >= 3
:if m <= 5
/It's spring.
:endif
:endif
:if m >= 6
:if m <= 8
/It's summer.
:endif
:endif
:if m >= 9
:if m <= 11
/It's autumn.
:endif
:endif
:if m == 12
/It's winter. Merry Christmas!
:endif
:if m <= 2
/It's winter.
:endif`,
    },
    {
      id: "qüestionari", titol: "Qüestionari", nivell: "Mitjà", etiquetes: ["entrada", "decisions"],
      desc: "Tres preguntes de sí o no que sumen punts.",
      entrades: ["s", "n", "s"],
      ca: `# Qüestionari
:suma 0 0
:desa punts
:confirma Barcelona és la capital de Catalunya?
:desa r
:si r == sí
:suma punts 1
:desa punts
:fisi
:confirma El Sol gira al voltant de la Terra?
:desa r
:si r == no
:suma punts 1
:desa punts
:fisi
:confirma L'aigua bull a 100 °C?
:desa r
:si r == sí
:suma punts 1
:desa punts
:fisi
/Resultat: (:carrega punts) de 3
:si punts == 3
/Perfecte!
:fisi`,
      en: `# Quiz
:add 0 0
:savevar points
:confirm Is Paris the capital of France?
:savevar r
:if r == yes
:add points 1
:savevar points
:endif
:confirm Does the Sun orbit the Earth?
:savevar r
:if r == no
:add points 1
:savevar points
:endif
:confirm Does water boil at 100 °C?
:savevar r
:if r == yes
:add points 1
:savevar points
:endif
/Score: (:loadvar points) out of 3
:if points == 3
/Perfect!
:endif`,
    },
    {
      id: "registre", titol: "Alta d'usuaris", nivell: "Inicial", etiquetes: ["entrada", "registre"],
      desc: "Recull el nom i el departament i en guarda un registre amb l'hora.",
      entrades: ["Anna Vidal", "Vendes"],
      ca: `# Alta d'usuaris
/=== ALTA D'USUARIS ===
/Nom complet:
:demanatext
:desa nom
/Departament:
:demanatext
:desa dept
:registra Alta de (:carrega nom) a (:carrega dept)
:linia
/Resum:
/Nom: (:carrega nom)
/Departament: (:carrega dept)
/Data: (:data) a les (:hora)
:espai
:mostraregistre`,
      en: `# User registration
/=== USER REGISTRATION SYSTEM ===
/Enter full name:
:inserttext
:savevar name
/Enter department:
:inserttext
:savevar dept
:log User (:loadvar name) registered in (:loadvar dept)
:printline
/Registration summary:
/Name: (:loadvar name)
/Department: (:loadvar dept)
/Registered on: (:getdate) at (:gettime)
:printspace
:showlog`,
    },
    {
      id: "lots", titol: "Processament per lots", nivell: "Inicial", etiquetes: ["llistes", "registre"],
      desc: "Suma un lot de mesures i en deixa constància al registre.",
      ca: `# Processament per lots
/=== LOTS DE MESURES ===
:creallista lot
:afegeix lot 120
:afegeix lot 240
:afegeix lot 360
/Entrades processades: (:compta lot)
/Suma del lot: (:sumallista lot)
/Mitjana: (:divideix (:sumallista lot) (:compta lot))
:registra (:compta lot) registres, suma (:sumallista lot)
:mostraregistre`,
      en: `# Batch processing
/=== BATCH METRICS PROCESSING ===
:createlist batch
:addtolist batch 120
:addtolist batch 240
:addtolist batch 360
/Total processed entries: (:countlist batch)
/Combined batch sum: (:sumlist batch)
/Average: (:div (:sumlist batch) (:countlist batch))
:log Processed (:countlist batch) records, sum (:sumlist batch)
:showlog`,
    },
    {
      id: "barreja", titol: "Català i anglès alhora", nivell: "Curiositat", etiquetes: ["idiomes"],
      desc: "Un mateix programa pot barrejar noms en català i en anglès.",
      ca: `# Pots barrejar els dos idiomes
:creallista colors
:addtolist colors vermell
:afegeix colors blau
:addtolist colors verd
:sortlist colors
/(:uneix colors , ) — (:countlist colors) colors
:si (:compta colors) == 3
/Tres colors, ni més ni menys.
:endif`,
      en: `# You can mix both languages
:createlist colors
:afegeix colors red
:addtolist colors blue
:afegeix colors green
:ordena colors
/(:joinlist colors , ) — (:compta colors) colors
:if (:countlist colors) == 3
/Three colours, no more, no less.
:fisi`,
    },
  ],

  llicons: [
    {
      id: "mostra", titol: "Mostrar text", resum: "La barra / escriu una línia a la pantalla.",
      text: `<p>Un programa de Chaufa és una llista de línies que s'executen d'una en una, de dalt a baix. Si una línia comença amb <code>/</code>, tot el que ve després es mostra tal qual.</p><p>No calen cometes ni punts i coma: el text acaba on acaba la línia.</p>`,
      repte: "Escriu tres línies que diguin el teu nom, la teva ciutat i el teu menjar preferit.",
      ca: `/Hola!
/Això és Chaufa.
/Cada línia que comença amb barra es mostra.`,
      en: `/Hi!
/This is Chaufa.
/Every line starting with a slash is shown.`,
    },
    {
      id: "comentaris", titol: "Comentaris i separadors", resum: "# per a notes, :printspace i :printline per respirar.",
      text: `<p>Les línies que comencen amb <code>#</code> són comentaris: Chaufa se les salta. Serveixen per explicar què fa el programa.</p><p>Les línies en blanc també s'ignoren. Per deixar un espai a la sortida fas servir <code>:espai</code> (<code>:printspace</code>), i per dibuixar una ratlla, <code>:linia</code> (<code>:printline</code>).</p>`,
      repte: "Fes una capçalera amb una ratlla a dalt i una a baix.",
      ca: `# Això no surt per pantalla
/Capítol 1
:linia
/Hi havia una vegada...
:espai
/Fi.`,
      en: `# This isn't printed
/Chapter 1
:printline
/Once upon a time...
:printspace
/The end.`,
    },
    {
      id: "funcions", titol: "Ordres", resum: "Els dos punts : donen una ordre.",
      text: `<p>Si una línia comença amb <code>:</code>, és una ordre: el nom de l'ordre i, després d'un espai, les dades que necessita, separades per espais.</p><p>Moltes ordres calculen un resultat i el deixen a la <strong>memòria temporal</strong>. El pots recuperar amb <code>(:resultat)</code> (<code>(:saveinfo)</code>).</p><p>Cada ordre té <strong>dos noms</strong>: un en anglès i un en català. <code>:add</code> i <code>:suma</code> fan exactament el mateix.</p>`,
      repte: "Calcula quants minuts té una setmana (7 × 24 × 60) amb dues multiplicacions.",
      ca: `:suma 15 27
/15 + 27 = (:resultat)
:multiplica 6 7
/6 × 7 = (:resultat)`,
      en: `:add 15 27
/15 + 27 = (:saveinfo)
:mult 6 7
/6 × 7 = (:saveinfo)`,
    },
    {
      id: "variables", titol: "Variables", resum: ":savevar guarda, (:loadvar) recupera.",
      text: `<p>Per no perdre un resultat, el guardes amb un nom: <code>:desa nom</code> (<code>:savevar nom</code>) copia la memòria temporal a una variable.</p><p>Dins d'un text, <code>(:carrega nom)</code> (<code>(:loadvar nom)</code>) s'hi substitueix pel valor. Això s'anomena <strong>interpolació</strong> i funciona amb qualsevol ordre: <code>(:getdate)</code>, <code>(:add 2 2)</code>…</p><p>A les ordres de càlcul pots passar directament el nom d'una variable: <code>:add preu 5</code>.</p>`,
      repte: "Guarda el preu d'un producte, suma-li el 21 % d'IVA i mostra el preu final.",
      ca: `:suma 0 30
:desa preu
:multiplica preu 1.21
:desa amb_iva
/Preu: (:carrega preu) €
/Amb IVA: (:carrega amb_iva) €
:mostravars`,
      en: `:add 0 30
:savevar price
:mult price 1.21
:savevar with_vat
/Price: (:loadvar price) €
/With VAT: (:loadvar with_vat) €
:showallvars`,
    },
    {
      id: "entrada", titol: "Preguntar", resum: ":inserttext, :asknumber, :confirm…",
      text: `<p>Un programa pot fer preguntes. <code>:demanatext</code> (<code>:inserttext</code>) espera que l'usuari escrigui alguna cosa; <code>:demananumero</code> (<code>:asknumber</code>) insisteix fins que rep un número; <code>:confirma</code> (<code>:confirm</code>) demana sí o no.</p><p>La resposta queda a la memòria temporal: guarda-la de seguida amb <code>:savevar</code>.</p><p>A l'editor, les preguntes apareixen dins de la mateixa consola.</p>`,
      repte: "Pregunta l'any de naixement i calcula quants anys es fan aquest any amb (:getyear).",
      entrades: ["Laia", "12"],
      ca: `/Com et dius?
:demanatext
:desa nom
/Quants anys tens, (:carrega nom)?
:demananumero
:desa edat
/D'aquí a deu anys en tindràs (:suma edat 10).`,
      en: `/What's your name?
:inserttext
:savevar name
/How old are you, (:loadvar name)?
:asknumber
:savevar age
/In ten years you'll be (:add age 10).`,
    },
    {
      id: "decisions", titol: "Decisions", resum: ":if, :else i :endif.",
      text: `<p>Per fer una cosa o una altra segons una condició, obres un bloc amb <code>:si</code> (<code>:if</code>), poses el que toca, opcionalment un <code>:sino</code> (<code>:else</code>) i el tanques amb <code>:fisi</code> (<code>:endif</code>).</p><p>Pots comparar amb <code>==</code>, <code>!=</code>, <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code> i <code>&lt;=</code>. Si els dos costats són números, es comparen com a números. Els blocs es poden posar uns dins dels altres.</p><p>Les ordres de sí o no retornen <code>yes</code> o <code>no</code>, i a les condicions <code>sí</code> i <code>yes</code> valen el mateix.</p>`,
      repte: "Pregunta una nota i digues si és un suspens, un aprovat o un excel·lent.",
      entrades: ["7"],
      ca: `/Quina temperatura fa?
:demananumero
:desa graus
:si graus >= 25
/Fa calor: porta aigua.
:sino
:si graus < 10
/Fa fred: abriga't.
:sino
/S'hi està bé.
:fisi
:fisi`,
      en: `/What's the temperature?
:asknumber
:savevar degrees
:if degrees >= 25
/It's hot: bring water.
:else
:if degrees < 10
/It's cold: wrap up.
:else
/It's nice out.
:endif
:endif`,
    },
    {
      id: "llistes", titol: "Llistes", resum: "Moltes coses sota un mateix nom.",
      text: `<p>Una llista guarda valors en ordre. La crees amb <code>:creallista</code> (<code>:createlist</code>) i hi afegeixes coses amb <code>:afegeix</code> (<code>:addtolist</code>).</p><p>Les posicions comencen per <strong>0</strong>. Pots ordenar, invertir, cercar, sumar i unir la llista en un sol text.</p>`,
      repte: "Fes una llista de cinc notes, ordena-la i mostra la més alta amb :poplist.",
      ca: `:creallista ciutats
:afegeix ciutats Vic
:afegeix ciutats Girona
:afegeix ciutats Lleida
:afegeix ciutats Tarragona
:ordena ciutats
:mostrallista ciutats
/La primera és (:agafa ciutats 0) i n'hi ha (:compta ciutats).
/Totes: (:uneix ciutats ,)`,
      en: `:createlist cities
:addtolist cities York
:addtolist cities Bath
:addtolist cities Leeds
:addtolist cities Oxford
:sortlist cities
:showlist cities
/The first one is (:getfromlist cities 0) and there are (:countlist cities).
/All: (:joinlist cities ,)`,
    },
    {
      id: "taules", titol: "Taules", resum: "Files i columnes, com un full de càlcul.",
      text: `<p>Per a dades amb diverses columnes, defineix una taula amb <code>:creataula</code> (<code>:createtable</code>) i els noms de les columnes separats per comes. Cada <code>:afegeixfila</code> (<code>:insertrow</code>) hi afegeix una fila.</p><p><code>:showtable</code> la dibuixa alineada, <code>:filtertable</code> mostra només les files que compleixen una condició i <code>:getcell</code> en llegeix una cel·la.</p>`,
      repte: "Fes una taula de pel·lícules amb any i puntuació, i mostra només les de més de 8.",
      ca: `:creataula Planeta,Llunes,Anells
:afegeixfila Terra,1,no
:afegeixfila Mart,2,no
:afegeixfila Júpiter,95,sí
:afegeixfila Saturn,146,sí
:mostrataula
/Planetes amb més de 10 llunes:
:filtra Llunes > 10
/Mart té (:cella 1 Llunes) llunes.`,
      en: `:createtable Planet,Moons,Rings
:insertrow Earth,1,no
:insertrow Mars,2,no
:insertrow Jupiter,95,yes
:insertrow Saturn,146,yes
:showtable
/Planets with more than 10 moons:
:filtertable Moons > 10
/Mars has (:getcell 1 Moons) moons.`,
    },
    {
      id: "text", titol: "Treballar amb text", resum: "Majúscules, trossos, substitucions…",
      text: `<p>Chaufa té una dotzena d'ordres de text: canviar majúscules, comptar caràcters, retallar espais, extreure'n un tros, substituir paraules, dividir una frase en una llista…</p><p>Totes accepten un text o el nom d'una variable.</p>`,
      repte: "Demana una paraula i mostra-la repetida tres vegades i en majúscules.",
      ca: `:minuscules CHAUFA ÉS FÀCIL
:desa frase
/(:carrega frase)
/Té (:llargada frase) caràcters.
/(:capitalitza frase)
/Tros: (:tros frase 0 6)
:substitueix frase fàcil divertit
/(:carrega frase)
/Codi: (:omple 42 6 0)`,
      en: `:lowercase CHAUFA IS EASY
:savevar sentence
/(:loadvar sentence)
/It has (:len sentence) characters.
/(:capitalize sentence)
/Slice: (:substring sentence 0 6)
:replace sentence easy fun
/(:loadvar sentence)
/Code: (:padleft 42 6 0)`,
    },
    {
      id: "temps", titol: "Data, hora i registre", resum: "(:getdate), (:gettime) i :log.",
      text: `<p>Les ordres de temps retornen la data i l'hora del moment: <code>(:getdate)</code>, <code>(:gettime)</code>, <code>(:getyear)</code>…</p><p><code>:registra</code> (<code>:log</code>) apunta un missatge amb l'hora en un registre intern, i <code>:mostraregistre</code> (<code>:showlog</code>) el mostra sencer. Ideal per a programes que processen dades i n'han de deixar rastre.</p>`,
      repte: "Fes un programa que registri tres passos i en acabar mostri el registre.",
      ca: `/Avui és (:data) i són les (:hora).
/Any (:any), mes (:mes), dia (:dia).
:registra Programa començat
:registra Dades carregades
:mostraregistre`,
      en: `/Today is (:getdate) and it's (:gettime).
/Year (:getyear), month (:getmonth), day (:getday).
:log Program started
:log Data loaded
:showlog`,
    },
    {
      id: "idiomes", titol: "Dos idiomes", resum: "Escriu en català, en anglès o barrejant.",
      text: `<p>Chaufa entén els noms de les ordres en <strong>català</strong> i en <strong>anglès</strong>. Pots triar-ne un, o barrejar-los dins d'un mateix programa: l'intèrpret els tradueix internament.</p><p>Els noms en català es poden escriure amb accents o sense: <code>:màxim</code> i <code>:maxim</code> són el mateix. A l'editor, el botó <em>Tradueix</em> converteix un programa d'un idioma a l'altre.</p>`,
      repte: "Agafa un exemple en anglès i tradueix-lo a mà al català. Després compara'l amb el botó Tradueix.",
      ca: `:suma 2 3
/català: (:resultat)
:add 2 3
/anglès: (:saveinfo)
/(:màxim 4 9) = (:max 4 9)`,
      en: `:add 2 3
/English: (:saveinfo)
:suma 2 3
/Catalan: (:resultat)
/(:max 4 9) = (:màxim 4 9)`,
    },
  ],
};
