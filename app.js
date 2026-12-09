(() => {
  "use strict";

  const AÑO = CONFIG.año;
  const TOTAL = 24;
  const CLAVE = `adviento-${AÑO}-abiertos`;
  const params = new URLSearchParams(location.search);

  // Orden "desordenado" de las casillas (como los calendarios de verdad).
  // Las de DOBLES ocupan dos huecos.
  const ORDEN = [9, 17, 3, 22, 1, 14, 6, 19, 11, 24, 2, 15, 8, 20, 5, 12, 23, 4, 16, 10, 21, 7, 13, 18];
  const DOBLES = new Set([1, 8, 15, 24]);

  const POR_DEFECTO = {
    emoji: "💝",
    titulo: "Sorpresa en persona",
    texto: "La sorpresa de hoy no cabe en el móvil…\n\nPídemela con un beso 😘",
  };

  // ---------- Fechas ----------
  // Para probar: añade ?hoy=2026-12-10 a la dirección.
  function fechaHoy() {
    const p = params.get("hoy");
    if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) {
      const [y, m, d] = p.split("-").map(Number);
      return new Date(y, m - 1, d);
    }
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }
  const hoy = fechaHoy();
  const fechaDe = (dia) => new Date(AÑO, 11, dia);
  const diasHasta = (dia) => Math.round((fechaDe(dia) - hoy) / 86400000);
  const disponible = (dia) => diasHasta(dia) <= 0;

  // ---------- Guardado (qué casillas se han abierto) ----------
  // ?reset=1 lo deja todo como nuevo: casillas, puzzle, ramo…
  if (params.has("reset")) {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(`adviento-${AÑO}-`))
        .forEach((k) => localStorage.removeItem(k));
    } catch {}
  }
  function leerAbiertos() {
    try { return new Set(JSON.parse(localStorage.getItem(CLAVE)) || []); }
    catch { return new Set(); }
  }
  const abiertos = leerAbiertos();
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify([...abiertos])); } catch {}
  }
  const estaAbierto = (dia) => abiertos.has(dia) && disponible(dia);

  const infoDe = (dia) => DIAS[dia] || POR_DEFECTO;

  // ---------- Utilidades ----------
  const $ = (sel) => document.querySelector(sel);
  function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "style") n.style.cssText = v;
      else n.setAttribute(k, v);
    }
    for (const h of hijos) if (h) n.append(h);
    return n;
  }

  let temporizadorAviso;
  function avisar(msg) {
    const a = $("#aviso");
    a.textContent = msg;
    a.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => a.classList.remove("visible"), 2600);
  }

  // ---------- Cabecera y pie ----------
  function pintarTextos() {
    $("#para").textContent = `Para ${CONFIG.nombre}`;
    $("#firma").textContent = `Hecho con ❤️ por ${CONFIG.firma}`;

    const navidad = diasHasta(25);
    const empieza = diasHasta(1);
    let estado;
    if (empieza > 0) estado = empieza === 1 ? "Empieza mañana ✨" : `Empieza el 1 de diciembre · faltan ${empieza} días`;
    else if (navidad > 1) estado = `Faltan ${navidad} días para Navidad 🎅`;
    else if (navidad === 1) estado = "¡Hoy es Nochebuena! ⭐";
    else estado = "¡Feliz Navidad! 🎄";
    $("#estado").textContent = estado;

    const n = ORDEN.filter(estaAbierto).length;
    $("#progreso").textContent =
      n === 0 ? "Aún no has abierto ninguna casilla 🎁" :
      n === TOTAL ? "¡Has abierto las 24 casillas! 🎉" :
      `Has abierto ${n} de ${TOTAL} casillas 🎁`;
  }

  // ---------- Casillas ----------
  function crearCasilla(dia, i) {
    const estilo = dia === 24 ? "estilo-oro"
      : (DIAS[dia] && DIAS[dia].especial) ? "estilo-corazon"
      : `estilo-${i % 4}`;
    const b = el("button", {
      class: `casilla ${estilo}${DOBLES.has(dia) ? " doble" : ""}`,
      "data-dia": dia,
      "aria-label": `Día ${dia}`,
    });

    const interior = el("div", { class: "interior" },
      el("span", { class: "mini-dia", text: dia }),
      el("span", { class: "emoji" }),
    );
    const hoja = el("div", { class: "hoja" },
      el("div", { class: "frente" }, el("span", { class: "numero", text: dia })),
      el("div", { class: "dorso" }),
    );
    b.append(interior, hoja);
    actualizarCasilla(b, dia);
    b.addEventListener("click", () => pulsar(b, dia));
    return b;
  }

  function actualizarCasilla(b, dia) {
    const libre = disponible(dia);
    const abierta = estaAbierto(dia);
    b.classList.toggle("bloqueada", !libre);
    b.classList.toggle("disponible", libre);
    b.classList.toggle("abierta", abierta);
    if (abierta) b.querySelector(".emoji").textContent = infoDe(dia).emoji || "🎁";

    const esHoy = diasHasta(dia) === 0;
    const etiqueta = b.querySelector(".etiqueta-hoy");
    if (esHoy && !etiqueta) b.append(el("span", { class: "etiqueta-hoy", text: "Hoy" }));
    if (!esHoy && etiqueta) etiqueta.remove();
  }

  function pulsar(b, dia) {
    if (!disponible(dia)) {
      const faltan = diasHasta(dia);
      b.classList.remove("sacudir");
      void b.offsetWidth;
      b.classList.add("sacudir");
      avisar(faltan === 1
        ? "¡Paciencia! Esta se abre mañana 🤫"
        : `¡Paciencia! Se abre el ${dia} de diciembre (faltan ${faltan} días) 🤫`);
      if (navigator.vibrate) navigator.vibrate(60);
      return;
    }

    if (estaAbierto(dia)) {
      mostrarSorpresa(dia);
      return;
    }

    abiertos.add(dia);
    guardar();
    actualizarCasilla(b, dia);
    pintarTextos();
    pintarVitrina();
    destellos(b);
    setTimeout(() => mostrarSorpresa(dia), 950);
  }

  function destellos(b) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = b.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const simbolos = ["✨", "⭐", "❄️", "💛", "✨", "❤️"];
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * .4;
      const dist = 60 + Math.random() * 70;
      const s = el("span", {
        class: "destello",
        text: simbolos[i % simbolos.length],
        style:
          `left:${cx}px;top:${cy}px;` +
          `--x:${Math.cos(ang) * dist}px;--y:${Math.sin(ang) * dist}px;` +
          `--r:${(Math.random() * 120 - 60) | 0}deg;` +
          `animation-delay:${Math.random() * 150 + 250}ms`,
      });
      document.body.append(s);
      setTimeout(() => s.remove(), 1500);
    }
  }

  // ---------- Contenido de la sorpresa ----------
  function urlSpotify(url) {
    const m = String(url).match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/);
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null;
  }
  function urlYoutube(url) {
    const m = String(url).match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/);
    return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?playsinline=1&rel=0` : null;
  }

  function construirSorpresa(dia) {
    const d = infoDe(dia);
    const c = document.createDocumentFragment();

    c.append(
      el("div", { class: "emoji-grande", text: d.emoji || "🎁" }),
      el("p", { class: "fecha", text: `${dia} de diciembre` }),
      el("h2", { id: "titulo-sorpresa", text: d.titulo || `Día ${dia}` }),
    );

    if (d.carta) c.append(construirSobre(d.carta));

    const fotos = d.foto ? [].concat(d.foto) : [];
    for (const src of fotos) c.append(el("img", { src, alt: "", loading: "lazy" }));

    if (d.texto) c.append(el("p", { class: "texto", text: d.texto }));

    if (d.polaroid) c.append(construirPolaroid(dia, d.polaroid));

    if (d.puzzle) c.append(construirPuzzle(dia, d.puzzle));

    if (d.ramo) c.append(construirRamo(dia, d.ramo));

    if (d.premio) c.append(construirPremio(dia, d.premio));

    if (d.bote) c.append(construirBoteDelDia(dia, d.bote));

    if (d.rasca) c.append(construirRasca(dia, d.rasca));

    if (d.mascota) c.append(construirMascota(d.mascota));

    if (d.poema) c.append(construirPoema(d.poema));

    if (d.lista) c.append(construirLista(d.lista));

    if (d.vale) {
      c.append(el("div", { class: "vale" },
        el("small", { text: "Vale por" }),
        el("strong", { text: d.vale.replace(/^vale por\s*/i, "") }),
      ));
    }

    if (d.adivinanza) {
      const caja = el("div", { class: "adivinanza" },
        el("p", { class: "pregunta", text: d.adivinanza.pregunta }));
      const boton = el("button", { class: "boton", text: "Ver respuesta" });
      boton.addEventListener("click", () => {
        const r = el("div", { class: "respuesta" });
        if (d.adivinanza.respuesta) r.append(el("p", { text: d.adivinanza.respuesta }));
        for (const src of [].concat(d.adivinanza.foto || [])) r.append(el("img", { src, alt: "" }));
        boton.replaceWith(r);
      });
      caja.append(boton);
      c.append(caja);
    }

    if (d.spotify) {
      const src = urlSpotify(d.spotify);
      if (src) {
        const alto = /\/track\/|\/episode\//.test(src) ? 152 : 352;
        c.append(el("iframe", {
          src, height: alto, loading: "lazy",
          allow: "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture",
        }));
      }
    }

    if (d.youtube) {
      const src = urlYoutube(d.youtube);
      if (src) {
        c.append(el("iframe", {
          src, class: "youtube", loading: "lazy",
          allow: "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture",
          allowfullscreen: "",
        }));
      }
    }

    if (d.video) {
      c.append(el("video", { src: d.video, controls: "", playsinline: "", preload: "metadata" }));
    }

    if (d.enlace && d.enlace.url) {
      c.append(el("p", {}, el("a", {
        class: "boton", href: d.enlace.url, target: "_blank", rel: "noopener",
        text: d.enlace.texto || "Abrir",
      })));
    }

    return c;
  }

  // ---------- Puzzle (toca dos piezas para cambiarlas) ----------
  function construirPuzzle(dia, pz) {
    const cols = pz.columnas || 3;
    const filas = pz.filas || 4;
    const n = cols * filas;
    const clave = `adviento-${AÑO}-puzzle-${dia}`;
    let resuelto = false;
    try { resuelto = localStorage.getItem(clave) === "1"; } catch {}

    const orden = [...Array(n).keys()];
    if (!resuelto) {
      do {
        for (let i = n - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [orden[i], orden[j]] = [orden[j], orden[i]];
        }
      } while (orden.filter((p, i) => p === i).length > 1);
    }

    const tablero = el("div", {
      class: "puzzle",
      style: `--cols:${cols};--filas:${filas};aspect-ratio:${cols}/${filas};--foto:url("${pz.foto}")`,
    });
    const info = el("p", { class: "puzzle-info" });
    const pista = el("button", { class: "boton boton-suave", text: "👀 Ver la foto" });
    const mensaje = el("div", { class: "puzzle-mensaje" });
    let elegida = null;
    let movimientos = 0;

    function pintar(pieza, p) {
      const c = p % cols, f = Math.floor(p / cols);
      pieza.style.backgroundSize = `${cols * 100}% ${filas * 100}%`;
      pieza.style.backgroundPosition =
        `${cols > 1 ? (c / (cols - 1)) * 100 : 0}% ${filas > 1 ? (f / (filas - 1)) * 100 : 0}%`;
    }

    const piezas = orden.map((p, i) => {
      const b = el("button", { class: "pieza", "aria-label": `Pieza ${i + 1}` });
      b.style.backgroundImage = `url("${pz.foto}")`;
      pintar(b, p);
      b.addEventListener("click", () => tocar(i));
      return b;
    });
    tablero.append(...piezas);

    function tocar(i) {
      if (resuelto) return;
      if (elegida === null) {
        elegida = i;
        piezas[i].classList.add("elegida");
        return;
      }
      piezas[elegida].classList.remove("elegida");
      if (elegida !== i) {
        [orden[elegida], orden[i]] = [orden[i], orden[elegida]];
        for (const k of [elegida, i]) {
          pintar(piezas[k], orden[k]);
          piezas[k].classList.remove("cambio");
          void piezas[k].offsetWidth;
          piezas[k].classList.add("cambio");
        }
        movimientos++;
        info.textContent = `Movimientos: ${movimientos}`;
        if (orden.every((p, k) => p === k)) completar(true);
      }
      elegida = null;
    }

    function completar(celebrar) {
      resuelto = true;
      try { localStorage.setItem(clave, "1"); } catch {}
      tablero.classList.add("resuelto");
      pista.remove();
      info.textContent = celebrar
        ? `¡Conseguido en ${movimientos} movimientos! 🎉`
        : "¡Puzzle completado! 🎉";
      if (pz.mensaje) mensaje.replaceChildren(el("p", { class: "texto", text: pz.mensaje }));
      if (celebrar) setTimeout(() => destellos(tablero), 350);
    }

    pista.addEventListener("click", () => {
      tablero.classList.add("pista");
      setTimeout(() => tablero.classList.remove("pista"), 1500);
    });

    info.textContent = "Toca dos piezas para cambiarlas de sitio";
    const caja = el("div", { class: "puzzle-caja" }, tablero, info, pista, mensaje);
    if (resuelto) completar(false);
    return caja;
  }

  // ---------- Ramo de flores (toca los capullos) ----------
  const SVG = "http://www.w3.org/2000/svg";
  function svg(tag, attrs = {}, ...hijos) {
    const n = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...hijos.flat().filter(Boolean));
    return n;
  }

  const TIPOS_FLOR = [
    { capas: [[6, 11, 15, 11, "#e8466b"], [5, 8, 10, 5, "#c22a52"]], centro: [5, "#8e1630"] },  // rosa
    { capas: [[12, 4.5, 14, 15, "#ffffff"]], centro: [8, "#f4c430"] },                          // margarita
    { capas: [[5, 12, 14, 12, "#b07ad8"]], centro: [6, "#ffe08a"] },                            // lila
    { capas: [[8, 7, 14, 13, "#ff8a65"]], centro: [6, "#ffd54f"] },                             // coral
    { capas: [[6, 10, 15, 12, "#ffd54f"], [6, 6, 9, 6, "#ffb300"]], centro: [5, "#e65100"] },   // amarilla
    { capas: [[5, 13, 15, 11, "#f8bbd0"], [5, 8, 10, 5, "#f48fb1"]], centro: [5, "#fff59d"] },  // rosa clara
  ];
  const SITIOS_FLOR = [[150, 50], [92, 84], [208, 84], [62, 148], [238, 148], [150, 122], [110, 175], [190, 175]];

  function dibujarFlor(tipo) {
    const g = svg("g", { class: "flor" });
    tipo.capas.forEach(([n, rx, ry, dist, color], capa) => {
      for (let i = 0; i < n; i++) {
        const ang = (360 / n) * i + capa * (180 / n);
        g.append(svg("ellipse", {
          cx: 0, cy: -dist, rx, ry, fill: color,
          stroke: "rgba(0,0,0,.08)", "stroke-width": 1,
          transform: `rotate(${ang})`,
        }));
      }
    });
    g.append(svg("circle", { r: tipo.centro[0], fill: tipo.centro[1] }));
    return g;
  }

  function lluviaPetalos() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colores = ["#e8466b", "#f8bbd0", "#b07ad8", "#ff8a65", "#ffd54f", "#ffffff"];
    for (let i = 0; i < 36; i++) {
      const p = el("span", {
        class: "petalo",
        style:
          `left:${Math.random() * 100}vw;background:${colores[i % colores.length]};` +
          `animation-duration:${3 + Math.random() * 2.5}s;animation-delay:${Math.random() * 1.2}s;` +
          `--giro:${(Math.random() * 720 - 360) | 0}deg;--x:${(Math.random() * 120 - 60) | 0}px`,
      });
      document.body.append(p);
      setTimeout(() => p.remove(), 7000);
    }
  }

  function construirRamo(dia, ramo) {
    const frases = (ramo.flores || []).slice(0, SITIOS_FLOR.length);
    const clave = `adviento-${AÑO}-ramo-${dia}`;
    let completo = false;
    try { completo = localStorage.getItem(clave) === "1"; } catch {}

    const dibujo = svg("svg", { viewBox: "0 0 300 340", class: "ramo", role: "img", "aria-label": "Ramo de flores" });
    const base = [150, 300];

    // tallos y hojas
    const tallos = svg("g");
    frases.forEach((_, i) => {
      const [x, y] = SITIOS_FLOR[i];
      const cx = base[0] + (x - base[0]) * 0.25, cy = (y + base[1]) / 2;
      tallos.append(svg("path", {
        d: `M${base[0]},${base[1]} Q${cx},${cy} ${x},${y + 8}`,
        fill: "none", stroke: "#3f7d3a", "stroke-width": 3, "stroke-linecap": "round",
      }));
      if (i % 2 === 0) {
        const hx = (x + cx) / 2, hy = (y + cy) / 2 + 20;
        tallos.append(svg("ellipse", {
          cx: hx, cy: hy, rx: 5, ry: 12, fill: "#5a9e4b",
          transform: `rotate(${x < 150 ? -40 : 40} ${hx} ${hy})`,
        }));
      }
    });
    dibujo.append(tallos);

    // flores (capullo + flor abierta)
    const frase = el("p", { class: "ramo-frase" });
    const info = el("p", { class: "ramo-info" });
    const mensaje = el("div", { class: "ramo-mensaje" });
    let abiertas = 0;

    const flores = frases.map((texto, i) => {
      const [x, y] = SITIOS_FLOR[i];
      const capullo = svg("g", { class: "capullo" },
        svg("ellipse", { cx: 0, cy: 2, rx: 9, ry: 13, fill: "#4f9a46" }),
        svg("ellipse", { cx: 0, cy: -4, rx: 6, ry: 9, fill: TIPOS_FLOR[i % TIPOS_FLOR.length].capas[0][4] }),
        svg("ellipse", { cx: 0, cy: 6, rx: 9, ry: 8, fill: "#4f9a46" }),
      );
      const flor = dibujarFlor(TIPOS_FLOR[i % TIPOS_FLOR.length]);
      const zona = svg("circle", { r: 26, fill: "transparent" });
      const g = svg("g", { class: "flor-sitio", transform: `translate(${x} ${y})`, style: "cursor:pointer" },
        zona, flor, capullo);
      g.addEventListener("click", () => {
        if (g.classList.contains("abierta")) {
          mostrarFrase(texto);
          return;
        }
        g.classList.add("abierta");
        abiertas++;
        mostrarFrase(texto);
        actualizarInfo();
        if (abiertas === frases.length) setTimeout(() => terminar(true), 900);
      });
      dibujo.append(g);
      return g;
    });

    // papel del ramo y lazo
    dibujo.append(
      svg("polygon", { points: "78,212 222,212 174,332 126,332", fill: "#f3d9c4" }),
      svg("polygon", { points: "96,212 204,212 166,332 134,332", fill: "#e9c39f" }),
      svg("path", { d: "M150,212 L150,332", stroke: "rgba(120,70,30,.15)", "stroke-width": 2 }),
      svg("ellipse", { cx: 133, cy: 282, rx: 17, ry: 9, fill: "#c62b3e", transform: "rotate(-20 133 282)" }),
      svg("ellipse", { cx: 167, cy: 282, rx: 17, ry: 9, fill: "#c62b3e", transform: "rotate(20 167 282)" }),
      svg("path", { d: "M146,288 L136,312 M154,288 L164,312", stroke: "#c62b3e", "stroke-width": 5, "stroke-linecap": "round" }),
      svg("circle", { cx: 150, cy: 285, r: 7, fill: "#a81f30" }),
    );

    function mostrarFrase(texto) {
      frase.textContent = texto;
      frase.classList.remove("nueva");
      void frase.offsetWidth;
      frase.classList.add("nueva");
    }
    function actualizarInfo() {
      info.textContent = completo
        ? "Toca una flor para volver a leer su frase"
        : `Toca los capullos para que florezcan 🌷 (${abiertas}/${frases.length})`;
    }
    function terminar(celebrar) {
      completo = true;
      try { localStorage.setItem(clave, "1"); } catch {}
      dibujo.classList.add("completo");
      actualizarInfo();
      if (ramo.mensaje) mensaje.replaceChildren(el("p", { class: "texto", text: ramo.mensaje }));
      if (celebrar) lluviaPetalos();
    }

    if (completo) {
      flores.forEach((g) => g.classList.add("abierta"));
      abiertas = frases.length;
      terminar(false);
    } else {
      actualizarInfo();
    }

    return el("div", { class: "ramo-caja" }, dibujo, frase, info, mensaje);
  }

  // ---------- Premios (medallas que se quedan en el calendario) ----------
  let numMedalla = 0;
  function dibujarMedalla(pr) {
    const id = `medalla${++numMedalla}`;
    const [c1, c2] = pr.colores || ["#7b3fa0", "#e85d9e"];
    const texto = (txt, y, size, extra = {}) => {
      const t = svg("text", { x: 100, y, "text-anchor": "middle", "font-size": size, ...extra });
      t.textContent = txt;
      return t;
    };
    const s = svg("svg", { viewBox: "0 0 200 260", class: "medalla", "aria-hidden": "true" },
      svg("defs", {},
        svg("radialGradient", { id: `${id}-oro`, cx: "35%", cy: "30%", r: "75%" },
          svg("stop", { offset: "0", "stop-color": "#fff3c4" }),
          svg("stop", { offset: ".45", "stop-color": "#f1c74e" }),
          svg("stop", { offset: "1", "stop-color": "#b8862b" }))),
      // cinta con los colores del equipo
      svg("polygon", { points: "48,0 92,0 116,150 82,158", fill: c1 }),
      svg("polygon", { points: "64,0 76,0 101,154 92,156", fill: c2 }),
      svg("polygon", { points: "108,0 152,0 118,158 84,150", fill: c2 }),
      svg("polygon", { points: "124,0 136,0 109,156 100,154", fill: c1 }),
      // medalla
      svg("circle", { cx: 100, cy: 190, r: 64, fill: `url(#${id}-oro)`, stroke: "#9c6f1f", "stroke-width": 3 }),
      svg("circle", { cx: 100, cy: 190, r: 52, fill: "none", stroke: "#a87a25", "stroke-width": 2, "stroke-dasharray": "4 4" }),
    );
    if (pr.posicion) {
      s.append(texto(pr.posicion.toUpperCase(), 163, 13,
        { fill: "#6b4510", "font-weight": 800, "letter-spacing": 2, "font-family": "Nunito, sans-serif" }));
    }
    s.append(
      texto(pr.dorsal != null ? String(pr.dorsal) : "★", 214, 58,
        { fill: "#5a3a0c", "font-weight": 900, "font-family": "'Playfair Display', serif" }),
      texto("★ ★ ★", 233, 12, { fill: "#6b4510" }),
    );
    return s;
  }

  function medallaColgada(pr) {
    return el("div", { class: "medalla-colgada" },
      el("div", { class: "medalla-balanceo" }, dibujarMedalla(pr)));
  }

  function construirPremio(dia, pr) {
    const colgada = medallaColgada(pr);
    const dorsal = [pr.dorsal != null ? `Dorsal ${pr.dorsal}` : "", pr.posicion || ""].filter(Boolean).join(" · ");
    const diploma = el("div", { class: "diploma" },
      el("small", { text: "Premio a la" }),
      el("strong", { text: pr.premio || "Mejor Jugadora del Mundo" }),
      el("p", {}, el("span", { text: "Concedido a: " }), el("b", { text: pr.nombre || CONFIG.nombre })),
      dorsal ? el("p", { text: dorsal }) : null,
      pr.motivo ? el("p", { class: "diploma-motivo", text: `Por ${pr.motivo}` }) : null,
      el("p", { class: "diploma-firma", text: `Firmado: el jurado (${CONFIG.firma})` }),
    );
    const caja = el("div", { class: "premio-caja" }, colgada, diploma);
    if (pr.mensaje) caja.append(el("p", { class: "texto", text: pr.mensaje }));
    const boton = el("button", { class: "boton boton-oro", text: "🏅 Guardar mi medalla" });
    boton.addEventListener("click", () => guardarMedalla(dia, pr, colgada));
    caja.append(el("p", { class: "premio-boton" }, boton));
    return caja;
  }

  function guardarMedalla(dia, pr, origen) {
    guardarEnVitrina(dia, origen.querySelector("svg"), () => dibujarMedalla(pr));
  }

  // Cierra la sorpresa y hace volar el dibujo hasta su sitio arriba
  function guardarEnVitrina(dia, origen, dibujar) {
    const desde = origen.getBoundingClientRect();
    cerrarSorpresa();
    pintarVitrina();
    const chip = document.querySelector(`.premio-chip[data-dia="${dia}"]`);
    if (!chip || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    chip.classList.add("llegando");
    const clon = dibujar();
    clon.classList.add("medalla-volando");
    clon.style.cssText =
      `left:${desde.left}px;top:${desde.top}px;width:${desde.width}px;height:${desde.height}px`;
    document.body.append(clon);
    scrollTo({ top: 0, behavior: "smooth" });

    setTimeout(() => {
      const hasta = chip.querySelector("svg").getBoundingClientRect();
      const anim = clon.animate([
        { transform: "translate(0, 0) scale(1)" },
        { transform: `translate(${hasta.left - desde.left}px, ${hasta.top - desde.top}px) scale(${hasta.width / desde.width})` },
      ], { duration: 900, easing: "cubic-bezier(.5, 0, .3, 1)", fill: "forwards" });
      anim.onfinish = () => {
        clon.remove();
        chip.classList.remove("llegando");
        chip.classList.add("pop");
      };
    }, 500);
  }

  function pintarVitrina() {
    const v = $("#vitrina");
    v.replaceChildren();
    for (const [k, d] of Object.entries(DIAS)) {
      const dia = Number(k);
      if (!estaAbierto(dia)) continue;
      if (d.premio) {
        const chip = el("button", { class: "premio-chip", "data-dia": dia, "aria-label": "Ver mi medalla" },
          dibujarMedalla(d.premio),
          el("span", { text: d.premio.corto || "Mi premio" }));
        chip.addEventListener("click", () => verMedalla(d.premio));
        v.append(chip);
      } else if (d.bote) {
        const chip = el("button", { class: "premio-chip bote-chip", "data-dia": dia, "aria-label": "Abrir mi bote de razones" },
          dibujarBote(1),
          el("span", { text: d.bote.corto || "Razones" }));
        chip.addEventListener("click", () => verBote(dia, d.bote));
        v.append(chip);
      } else if (d.mascota) {
        const g = leerGato();
        if (!g) continue;
        const necesita = Math.min(...Object.keys(BAJADA_GATO).map((k) => pasarTiempo({ ...g })[k])) < 30;
        const chip = el("button", {
          class: `premio-chip gato-chip${necesita ? " necesita" : ""}`, "data-dia": dia, "aria-label": `Ver a ${g.nombre}`,
        }, dibujarGato(g.skin, { cara: true }), el("span", { text: g.nombre }));
        chip.addEventListener("click", () => verMascota(d.mascota));
        v.append(chip);
      }
    }
    v.hidden = v.children.length === 0;
  }

  let ultimaFrase = -1;
  function verMedalla(pr) {
    const frases = pr.frases && pr.frases.length ? pr.frases : ["Eres la mejor"];
    const frase = el("p", { class: "medalla-frase" });
    function otra() {
      let i;
      do { i = Math.floor(Math.random() * frases.length); }
      while (frases.length > 1 && i === ultimaFrase);
      ultimaFrase = i;
      frase.textContent = frases[i];
      frase.classList.remove("nueva");
      void frase.offsetWidth;
      frase.classList.add("nueva");
    }
    const colgada = medallaColgada(pr);
    colgada.addEventListener("click", otra);
    otra();
    const f = document.createDocumentFragment();
    f.append(
      el("p", { class: "fecha", text: "Tu medalla" }),
      el("h2", { id: "titulo-sorpresa", text: pr.premio || "Mi premio" }),
      el("div", { class: "premio-caja" }, colgada, frase,
        el("p", { class: "medalla-pista", text: "Toca la medalla para otra frase" })),
    );
    abrirModal(f);
  }

  // ---------- Bote de razones (se queda arriba en el calendario) ----------
  // Papelitos de abajo arriba: [x, y]
  const PAPELES = [
    [46, 214], [80, 216], [114, 213], [148, 215],
    [60, 197], [96, 198], [132, 196],
    [44, 179], [78, 180], [112, 178], [150, 180],
    [62, 161], [96, 162], [132, 160],
    [46, 143], [80, 144], [114, 142], [150, 144],
    [64, 125], [100, 126], [136, 124],
    [80, 108], [118, 107],
  ];
  const COLORES_PAPEL = ["#f7b6c8", "#ffe08a", "#b9e3c9", "#c9d7ff", "#ffd0a8", "#e8c6f2", "#fff1cf"];
  const FORMA_BOTE =
    "M66 52 L134 52 L134 64 C134 78 168 80 168 104 L168 212 C168 226 158 236 144 236 " +
    "L56 236 C42 236 32 226 32 212 L32 104 C32 80 66 78 66 64 Z";
  let numBote = 0;

  // quedan: de 0 a 1, cuántos papelitos se ven dentro
  function dibujarBote(quedan) {
    const id = `bote${++numBote}`;
    const visibles = quedan > 0 ? Math.max(1, Math.round(quedan * PAPELES.length)) : 0;
    const papeles = svg("g", { "clip-path": `url(#${id}-dentro)` });
    PAPELES.forEach(([x, y], i) => {
      const giro = ((i * 37) % 56) - 28;
      const papel = svg("g", { class: "bote-papel", "data-i": i },
        svg("rect", {
          x: -16, y: -8, width: 32, height: 16, rx: 3,
          fill: COLORES_PAPEL[i % COLORES_PAPEL.length], stroke: "rgba(0,0,0,.14)",
        }),
        svg("line", { x1: -16, y1: -1, x2: 16, y2: -1, stroke: "rgba(0,0,0,.1)" }));
      if (i >= visibles) papel.style.display = "none";
      papeles.append(svg("g", { transform: `translate(${x} ${y}) rotate(${giro})` }, papel));
    });

    const etiqueta = svg("text", {
      x: 100, y: 161, "text-anchor": "middle", "font-size": 27, "font-weight": 700,
      "font-family": "Caveat, cursive", fill: "#a81e32",
    });
    etiqueta.textContent = "Razones";
    const corazon = (x, y, s) => svg("path", {
      d: "M0 3 C-4 -2 -9 1 -6 6 L0 11 L6 6 C9 1 4 -2 0 3 Z",
      transform: `translate(${x} ${y}) scale(${s})`, fill: "#e0566f",
    });

    return svg("svg", { viewBox: "0 0 200 250", class: "bote-svg", "aria-hidden": "true" },
      svg("defs", {},
        svg("clipPath", { id: `${id}-dentro` }, svg("path", { d: FORMA_BOTE })),
        svg("linearGradient", { id: `${id}-tapa`, x1: 0, y1: 0, x2: 0, y2: 1 },
          svg("stop", { offset: "0", "stop-color": "#f6d77e" }),
          svg("stop", { offset: "1", "stop-color": "#b8862b" }))),
      // cristal (fondo), papelitos y cristal (brillos)
      svg("path", { d: FORMA_BOTE, fill: "rgba(190, 225, 240, .28)" }),
      papeles,
      svg("path", { d: FORMA_BOTE, fill: "none", stroke: "#8db3c4", "stroke-width": 3.5 }),
      svg("path", { d: "M45 112 C42 145 42 185 47 214", fill: "none", stroke: "#fff", "stroke-width": 7, "stroke-linecap": "round", opacity: .6 }),
      svg("path", { d: "M156 120 C158 140 158 160 157 175", fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round", opacity: .45 }),
      // etiqueta
      svg("rect", { x: 56, y: 132, width: 88, height: 42, rx: 8, fill: "#fffaf0", stroke: "#c9a24a", "stroke-width": 2 }),
      etiqueta,
      corazon(68, 142, .7), corazon(132, 160, .7),
      // tapa con lazo
      svg("rect", { x: 58, y: 28, width: 84, height: 26, rx: 6, fill: `url(#${id}-tapa)`, stroke: "#9c6f1f", "stroke-width": 2 }),
      svg("line", { x1: 62, y1: 36, x2: 138, y2: 36, stroke: "rgba(120, 80, 20, .35)", "stroke-width": 2 }),
      svg("line", { x1: 62, y1: 44, x2: 138, y2: 44, stroke: "rgba(120, 80, 20, .35)", "stroke-width": 2 }),
      svg("rect", { x: 64, y: 56, width: 72, height: 9, rx: 2, fill: "#c8233c" }),
      svg("path", { d: "M100 60 C86 46 70 52 76 62 C80 70 92 66 100 60 Z", fill: "#e03a52", stroke: "#a81e32", "stroke-width": 1.5 }),
      svg("path", { d: "M100 60 C114 46 130 52 124 62 C120 70 108 66 100 60 Z", fill: "#e03a52", stroke: "#a81e32", "stroke-width": 1.5 }),
      svg("path", { d: "M97 62 L88 82 L95 80 L99 86 Z M103 62 L112 82 L105 80 L101 86 Z", fill: "#c8233c" }),
      svg("circle", { cx: 100, cy: 60, r: 5, fill: "#a81e32" }),
    );
  }

  function construirBote(dia, b) {
    const razones = b.razones && b.razones.length ? b.razones : ["Porque sí"];
    const total = razones.length + (b.ultima ? 1 : 0);
    const clave = `adviento-${AÑO}-bote-${dia}`;

    // orden aleatorio sin repetir; la "ultima" siempre sale la última
    function barajar() {
      const o = razones.map((_, i) => i);
      for (let i = o.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [o[i], o[j]] = [o[j], o[i]];
      }
      if (b.ultima) o.push(-1);
      return o;
    }
    let estado;
    try { estado = JSON.parse(localStorage.getItem(clave)); } catch {}
    if (!estado || !Array.isArray(estado.orden) || estado.orden.length !== total) estado = { orden: barajar(), n: 0 };
    const guardarBote = () => { try { localStorage.setItem(clave, JSON.stringify(estado)); } catch {} };

    const quedan = () => (total - estado.n) / total;
    let dibujo = dibujarBote(quedan());
    const bote = el("button", { class: "bote", "aria-label": "Sacar un papelito del bote" }, dibujo);
    const zona = el("div", { class: "bote-zona" },
      el("p", { class: "bote-pista", text: "Toca el bote para sacar un papelito 💌" }));
    const info = el("p", { class: "bote-info" });

    function pintarInfo() {
      info.textContent = estado.n >= total
        ? "¡Los has sacado todos! Toca el bote y te lo vuelvo a llenar"
        : estado.n === 0 ? `Hay ${total} papelitos dentro` : `Llevas ${estado.n} de ${total}`;
    }

    function verPapeles(antes) {
      const visibles = Math.round(quedan() * PAPELES.length);
      const ahora = estado.n < total ? Math.max(1, visibles) : 0;
      dibujo.querySelectorAll(".bote-papel").forEach((p) => {
        const i = Number(p.dataset.i);
        p.classList.remove("sale", "vuelve");
        if (i < ahora) {
          p.style.display = "";
          if (i >= antes) { p.style.setProperty("--r", `${(i - antes) * 40}ms`); p.classList.add("vuelve"); }
        } else if (i < antes) {
          p.classList.add("sale");
          setTimeout(() => { p.style.display = "none"; }, 700);
        } else {
          p.style.display = "none";
        }
      });
      return ahora;
    }
    let enBote = estado.n < total ? Math.max(1, Math.round(quedan() * PAPELES.length)) : 0;

    function nota(titulo, texto, color) {
      return el("div", { class: "bote-nota", style: `--c:${color}` },
        el("small", { text: titulo }), el("p", { text: texto }));
    }

    bote.addEventListener("click", () => {
      bote.classList.remove("agitar");
      void bote.offsetWidth;
      bote.classList.add("agitar");

      if (estado.n >= total) {
        estado = { orden: barajar(), n: 0 };
        guardarBote();
        zona.replaceChildren(nota("Bote vacío",
          b.relleno || "Se han acabado los papelitos, pero las razones no. Te lo vuelvo a llenar 💛",
          "#fff1cf"));
        enBote = verPapeles(0);
        pintarInfo();
        return;
      }
      const idx = estado.orden[estado.n];
      estado.n++;
      guardarBote();
      const texto = idx === -1 ? b.ultima : razones[idx];
      zona.replaceChildren(nota(`Razón nº ${estado.n}`, texto, COLORES_PAPEL[(estado.n - 1) % COLORES_PAPEL.length]));
      enBote = verPapeles(enBote);
      pintarInfo();
    });

    pintarInfo();
    const caja = el("div", { class: "bote-caja" }, bote, zona, info);
    caja.dibujo = () => dibujo;
    caja.quedan = quedan;
    return caja;
  }

  function construirBoteDelDia(dia, b) {
    const caja = construirBote(dia, b);
    const boton = el("button", { class: "boton boton-oro", text: "🫙 Guardar el bote arriba" });
    boton.addEventListener("click", () =>
      guardarEnVitrina(dia, caja.dibujo(), () => dibujarBote(caja.quedan())));
    caja.append(el("p", { class: "premio-boton" }, boton));
    return caja;
  }

  function verBote(dia, b) {
    const f = document.createDocumentFragment();
    f.append(
      el("p", { class: "fecha", text: "Tu bote" }),
      el("h2", { id: "titulo-sorpresa", text: b.titulo || "Razones" }),
      construirBote(dia, b),
    );
    abrirModal(f);
  }

  // ---------- Polaroid que se revela al agitarla ----------
  function construirPolaroid(dia, pol) {
    const clave = `adviento-${AÑO}-polaroid-${dia}`;
    let revelada = false;
    try { revelada = localStorage.getItem(clave) === "1"; } catch {}

    const marco = el("button", { class: "polaroid", "aria-label": "Revelar la foto" },
      el("div", { class: "polaroid-foto" },
        el("img", { src: pol.foto, alt: "" }),
        el("div", { class: "polaroid-velo" })),
      el("span", { class: "polaroid-pie", text: pol.pie || "" }));
    const pista = el("p", { class: "polaroid-pista", text: pol.pista || "Agítala (tócala) para que se revele 📷" });
    const mensaje = el("div", { class: "polaroid-mensaje" });
    const caja = el("div", { class: "polaroid-caja" }, marco, pista, mensaje);
    const mostrarMensaje = () => {
      if (pol.mensaje) mensaje.replaceChildren(el("p", { class: "texto", text: pol.mensaje }));
    };

    if (revelada) {
      marco.classList.add("revelada", "sin-anim");
      pista.remove();
      mostrarMensaje();
      return caja;
    }

    const PASOS = ["¡Más fuerte! 😄", "Un poquito más…"];
    let toques = 0;
    marco.addEventListener("click", () => {
      if (marco.classList.contains("revelando")) return;
      marco.classList.remove("agitar");
      void marco.offsetWidth;
      marco.classList.add("agitar");
      if (toques < PASOS.length) { pista.textContent = PASOS[toques++]; return; }
      marco.classList.add("revelando");
      pista.textContent = "Revelándose…";
      try { localStorage.setItem(clave, "1"); } catch {}
      const rapido = matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => {
        marco.classList.add("revelada");
        pista.remove();
        mostrarMensaje();
      }, rapido ? 0 : 4300);
    });
    return caja;
  }

  // ---------- Mascota: gatito virtual ----------
  const SKINS_GATO = {
    gris: { nombre: "Atigrado", pelo: "#a3a3aa", barriga: "#e4e4e7", oreja: "#f0b3c0", ojos: "#8cc46a", nariz: "#e0899a", rayas: "#62626c" },
    negro: { nombre: "Negro", pelo: "#2d2c31", barriga: "#3c3b41", oreja: "#6b5260", ojos: "#f2c230", nariz: "#5a4650", linea: "#ece6ee", bigotes: "#d8d2da" },
    naranja: { nombre: "Naranja", pelo: "#f2a24e", barriga: "#fde6c8", oreja: "#f7b8a6", ojos: "#62a85e", nariz: "#e07a7a", rayas: "#c9701f" },
    blanco: { nombre: "Blanco", pelo: "#fcfbf8", barriga: "#ffffff", oreja: "#f6b9c6", ojos: "#5aa9e6", nariz: "#f29bab" },
    tricolor: { nombre: "Tricolor", pelo: "#fcf8f1", barriga: "#ffffff", oreja: "#f6b9c6", ojos: "#d9a53a", nariz: "#f29bab", manchas: ["#ea913a", "#3b3436"] },
    siames: { nombre: "Siamés", pelo: "#f4e8d6", barriga: "#fcf5ea", oreja: "#6a5142", ojos: "#4a90d9", nariz: "#5a4436", puntas: "#5e4739" },
  };
  const CLAVE_GATO = `adviento-${AÑO}-gato`;
  const BAJADA_GATO = { hambre: 3, mimos: 2.5, juego: 2.5 }; // puntos que pierde por hora
  // Para probar: ?hora=23 hace como si fueran las 23:00
  function horaReal() {
    const h = parseInt(params.get("hora"), 10);
    return h >= 0 && h < 24 ? h : new Date().getHours();
  }
  const gatoDuerme = () => horaReal() < 8;
  const gatoConGorro = () => hoy >= new Date(AÑO, 11, 24);

  function leerGato() {
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE_GATO));
      return g && g.nombre && SKINS_GATO[g.skin] ? g : null;
    } catch { return null; }
  }
  function guardarGato(g) {
    g.t = Date.now();
    try { localStorage.setItem(CLAVE_GATO, JSON.stringify(g)); } catch {}
  }
  function pasarTiempo(g) {
    const horas = Math.max(0, (Date.now() - (g.t || Date.now())) / 3600000);
    for (const [k, v] of Object.entries(BAJADA_GATO)) {
      g[k] = Math.max(0, Math.min(100, (g[k] ?? 80) - v * horas));
    }
    g.t = Date.now();
    return g;
  }

  let numGato = 0;
  function dibujarGato(skinId, { cara = false } = {}) {
    const s = SKINS_GATO[skinId] || SKINS_GATO.gris;
    const id = `gato${++numGato}`;
    const L = "#3b2a22";
    const linea = s.linea || L;
    const contorno = { fill: "none", stroke: L, "stroke-width": 2.5 };
    const trazo = (d, color, ancho) => svg("path", {
      d, fill: "none", stroke: color, "stroke-width": ancho, "stroke-linecap": "round", "stroke-linejoin": "round",
    });
    const puntas = s.puntas || s.pelo;
    const [mancha1, mancha2] = s.manchas || [];
    const CUERPO = { cx: 100, cy: 150, rx: 46, ry: 38 };
    const CABEZA = { cx: 100, cy: 92, rx: 57, ry: 46 };
    const COLA = "M136 170 C172 170 184 140 172 110";

    const defs = svg("defs", {},
      svg("clipPath", { id: `${id}-cuerpo` }, svg("ellipse", CUERPO)),
      svg("clipPath", { id: `${id}-cabeza` }, svg("ellipse", CABEZA)),
      s.puntas ? svg("radialGradient", { id: `${id}-mascara` },
        svg("stop", { offset: "0", "stop-color": puntas, "stop-opacity": .95 }),
        svg("stop", { offset: ".6", "stop-color": puntas, "stop-opacity": .7 }),
        svg("stop", { offset: "1", "stop-color": puntas, "stop-opacity": 0 })) : null,
    );

    const cola = svg("g", { class: "gato-cola" },
      trazo(COLA, L, 19),
      trazo(COLA, mancha2 || puntas, 14),
      s.rayas ? svg("path", { d: COLA, fill: "none", stroke: s.rayas, "stroke-width": 14, "stroke-dasharray": "5 9" }) : null,
    );

    const cuerpo = svg("g", { class: "gato-cuerpo" },
      svg("ellipse", { ...CUERPO, fill: s.pelo }),
      svg("g", { "clip-path": `url(#${id}-cuerpo)` },
        mancha1 && [
          svg("ellipse", { cx: 130, cy: 140, rx: 22, ry: 17, fill: mancha1 }),
          svg("ellipse", { cx: 66, cy: 166, rx: 15, ry: 11, fill: mancha2 }),
        ],
        s.rayas && [
          trazo("M56 142 Q66 140 70 150", s.rayas, 4),
          trazo("M56 156 Q64 155 67 163", s.rayas, 4),
          trazo("M144 142 Q134 140 130 150", s.rayas, 4),
          trazo("M144 156 Q136 155 133 163", s.rayas, 4),
        ]),
      svg("ellipse", { cx: 100, cy: 160, rx: 24, ry: 22, fill: s.barriga }),
      svg("ellipse", { ...CUERPO, ...contorno }),
      // collar con el 21
      trazo("M64 129 Q100 146 136 129", "#7b3fa0", 7),
      svg("circle", { cx: 100, cy: 141, r: 7.5, fill: "#f1c74e", stroke: "#9c6f1f", "stroke-width": 1.5 }),
      (() => {
        const t = svg("text", {
          x: 100, y: 144, "text-anchor": "middle", "font-size": 8, "font-weight": 900,
          "font-family": "Nunito, sans-serif", fill: "#5a3a0c",
        });
        t.textContent = "21";
        return t;
      })(),
      svg("ellipse", { cx: 83, cy: 184, rx: 13, ry: 8, fill: puntas, stroke: L, "stroke-width": 2.5 }),
      svg("ellipse", { cx: 117, cy: 184, rx: 13, ry: 8, fill: puntas, stroke: L, "stroke-width": 2.5 }),
    );

    const ojo = (x) => svg("g", {},
      svg("ellipse", { cx: x, cy: 94, rx: 10.5, ry: 12.5, fill: s.ojos, stroke: L, "stroke-width": 2 }),
      svg("g", { class: "gato-pupila" },
        svg("ellipse", { cx: x, cy: 95, rx: 4.5, ry: 9, fill: "#1b1512" }),
        svg("circle", { cx: x + 3.5, cy: 89, r: 3, fill: "#fff" })));

    const cabeza = svg("g", { class: "gato-cabeza" },
      // orejas
      svg("path", { d: "M52 80 L46 24 L94 54 Z", fill: mancha1 || puntas, stroke: L, "stroke-width": 2.5, "stroke-linejoin": "round" }),
      svg("path", { d: "M148 80 L154 24 L106 54 Z", fill: mancha2 || puntas, stroke: L, "stroke-width": 2.5, "stroke-linejoin": "round" }),
      svg("path", { d: "M58 68 L54 36 L82 55 Z", fill: s.oreja }),
      svg("path", { d: "M142 68 L146 36 L118 55 Z", fill: s.oreja }),
      // cara
      svg("ellipse", { ...CABEZA, fill: s.pelo }),
      svg("g", { "clip-path": `url(#${id}-cabeza)` },
        mancha1 && [
          svg("ellipse", { cx: 60, cy: 70, rx: 30, ry: 24, fill: mancha1 }),
          svg("ellipse", { cx: 142, cy: 64, rx: 24, ry: 18, fill: mancha2 }),
        ],
        s.puntas && svg("ellipse", { cx: 100, cy: 108, rx: 36, ry: 30, fill: `url(#${id}-mascara)` }),
        s.rayas && [
          trazo("M100 48 L100 64", s.rayas, 4.5),
          trazo("M87 50 L90 63", s.rayas, 4),
          trazo("M113 50 L110 63", s.rayas, 4),
          trazo("M44 90 L57 93", s.rayas, 4),
          trazo("M45 101 L57 101", s.rayas, 4),
          trazo("M156 90 L143 93", s.rayas, 4),
          trazo("M155 101 L143 101", s.rayas, 4),
        ]),
      svg("ellipse", { ...CABEZA, ...contorno }),
      svg("ellipse", { cx: 64, cy: 111, rx: 8, ry: 5, fill: "#ff8fa3", opacity: .5 }),
      svg("ellipse", { cx: 136, cy: 111, rx: 8, ry: 5, fill: "#ff8fa3", opacity: .5 }),
      svg("g", { class: "ojos-abiertos" }, ojo(78), ojo(122)),
      svg("g", { class: "ojos-felices" },
        trazo("M67 97 Q78 84 89 97", linea, 3.5), trazo("M111 97 Q122 84 133 97", linea, 3.5)),
      svg("g", { class: "ojos-dormidos" },
        trazo("M67 94 Q78 102 89 94", linea, 3.5), trazo("M111 94 Q122 102 133 94", linea, 3.5)),
      svg("g", { class: "cejas-tristes" },
        trazo("M66 82 L86 76", linea, 3), trazo("M134 82 L114 76", linea, 3)),
      svg("path", { d: "M94 106 L106 106 L100 112 Z", fill: s.nariz, stroke: L, "stroke-width": 1.5, "stroke-linejoin": "round" }),
      svg("g", { class: "boca-cerrada" }, trazo("M100 112 Q96 119 89 115 M100 112 Q104 119 111 115", linea, 2.5)),
      svg("ellipse", { class: "boca-abierta", cx: 100, cy: 119, rx: 6, ry: 6, fill: "#c0465a", stroke: L, "stroke-width": 2 }),
      svg("g", { opacity: .8 },
        trazo("M70 108 L42 103", s.bigotes || L, 1.6), trazo("M70 113 L42 117", s.bigotes || L, 1.6),
        trazo("M130 108 L158 103", s.bigotes || L, 1.6), trazo("M130 113 L158 117", s.bigotes || L, 1.6)),
      // gorrito de Navidad desde el 24
      gatoConGorro() && svg("g", { class: "gato-gorro" },
        svg("path", { d: "M58 58 C66 22 110 0 152 16 C140 26 142 40 144 52 Z", fill: "#d62839", stroke: L, "stroke-width": 2.5, "stroke-linejoin": "round" }),
        trazo("M54 60 Q100 38 148 54", L, 16),
        trazo("M54 60 Q100 38 148 54", "#fff", 11),
        svg("circle", { cx: 154, cy: 16, r: 9, fill: "#fff", stroke: L, "stroke-width": 2 })),
    );

    return svg("svg", {
      viewBox: cara ? "36 4 128 128" : "0 0 200 200",
      class: cara ? "gato gato-cara" : "gato",
      "aria-hidden": "true",
    }, defs, svg("g", { class: "gato-todo" }, cola, cuerpo, cabeza));
  }

  function construirSelectorGato(inicial, textoBoton, alGuardar) {
    let skin = inicial.skin || "gris";
    const vista = el("div", { class: "gato-vista" }, dibujarGato(skin));
    const opciones = el("div", { class: "gato-opciones" });
    for (const [id, s] of Object.entries(SKINS_GATO)) {
      const b = el("button", { class: `gato-opcion${id === skin ? " elegida" : ""}`, "aria-label": s.nombre },
        dibujarGato(id, { cara: true }), el("span", { text: s.nombre }));
      b.addEventListener("click", () => {
        skin = id;
        opciones.querySelectorAll(".gato-opcion").forEach((o) => o.classList.toggle("elegida", o === b));
        vista.replaceChildren(dibujarGato(skin));
      });
      opciones.append(b);
    }
    const input = el("input", {
      class: "gato-input", type: "text", maxlength: 16, placeholder: "Escribe su nombre…",
      autocomplete: "off", autocapitalize: "words", enterkeyhint: "done",
    });
    input.value = inicial.nombre || "";
    const boton = el("button", { class: "boton boton-oro", text: textoBoton });
    const revisar = () => { boton.disabled = !input.value.trim(); };
    input.addEventListener("input", revisar);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });
    revisar();
    boton.addEventListener("click", () => {
      const nombre = input.value.trim().slice(0, 16);
      if (nombre) alGuardar({ skin, nombre });
    });
    return el("div", { class: "gato-selector" },
      el("p", { class: "gato-paso", text: "Elige cómo es" }), vista, opciones,
      el("p", { class: "gato-paso", text: "¿Cómo se va a llamar?" }), input,
      el("p", { class: "premio-boton" }, boton));
  }

  function construirCasita(m, alCambiar) {
    const g = pasarTiempo(leerGato());
    guardarGato(g);
    const dormido = gatoDuerme();
    const mensajes = m.mensajes || [];
    const gato = dibujarGato(g.skin);
    const sitio = el("div", { class: "gato-sitio" }, gato);
    const bocadillo = el("div", { class: "gato-bocadillo" });
    const casa = el("div", { class: `gato-casa${dormido ? " noche" : ""}` },
      el("div", { class: "gato-ventana" }),
      el("div", { class: "gato-alfombra" }),
      el("span", { class: "gato-arbol", text: "🎄" }),
      sitio, bocadillo,
      dormido ? el("div", { class: "gato-zzz" }, el("span", { text: "z" }), el("span", { text: "z" }), el("span", { text: "Z" })) : null);

    const NECESIDADES = [["hambre", "🍣 Comida"], ["mimos", "💜 Mimos"], ["juego", "🧶 Juego"]];
    const barras = {};
    const panel = el("div", { class: "gato-barras" }, ...NECESIDADES.map(([k, t]) => {
      barras[k] = el("i");
      return el("div", { class: "gato-barra" }, el("span", { text: t }), el("b", {}, barras[k]));
    }));
    function pintarBarras() {
      for (const [k] of NECESIDADES) {
        const v = Math.round(g[k]);
        barras[k].style.width = `${v}%`;
        barras[k].className = v > 55 ? "bien" : v > 25 ? "regular" : "mal";
      }
    }
    function humor() {
      gato.classList.toggle("dormido", dormido);
      gato.classList.toggle("triste", !dormido && Math.min(g.hambre, g.mimos, g.juego) < 30);
    }
    let tDecir, tFeliz;
    function decir(txt, ms = 3200) {
      bocadillo.textContent = txt;
      bocadillo.classList.remove("visible");
      void bocadillo.offsetWidth;
      bocadillo.classList.add("visible");
      clearTimeout(tDecir);
      tDecir = setTimeout(() => bocadillo.classList.remove("visible"), ms);
    }
    function feliz(ms = 1200) {
      if (dormido) return;
      gato.classList.add("feliz");
      clearTimeout(tFeliz);
      tFeliz = setTimeout(() => gato.classList.remove("feliz"), ms);
    }
    function sumar(k, n) {
      g[k] = Math.min(100, g[k] + n);
      guardarGato(g);
      pintarBarras();
      humor();
    }
    function saludo() {
      if (dormido) return "Zzz… 😴";
      if (g.hambre < 30) return "¡Miau! Tengo hambre 🍣";
      if (g.mimos < 30) return "Quiero mimos… 🥺";
      if (g.juego < 30) return "¿Jugamos? 🧶";
      return ["¡Hola! Te echaba de menos 💜", "¡Miau! 💜", "Prrr… 💜"][Math.floor(Math.random() * 3)];
    }
    function mirar(x, y) {
      const pupilas = gato.querySelectorAll(".gato-pupila");
      if (x == null) { pupilas.forEach((p) => p.removeAttribute("transform")); return; }
      const r = gato.getBoundingClientRect();
      const c = casa.getBoundingClientRect();
      const ang = Math.atan2(y - (r.top - c.top + r.height * .47), x - (r.left - c.left + r.width / 2));
      pupilas.forEach((p) => p.setAttribute("transform",
        `translate(${(Math.cos(ang) * 4).toFixed(1)} ${(Math.sin(ang) * 3).toFixed(1)})`));
    }
    function corazon(x, y) {
      const c = casa.getBoundingClientRect();
      const h = el("span", {
        class: "gato-corazon", text: Math.random() < .5 ? "💜" : "❤️",
        style: `left:${x - c.left}px;top:${y - c.top}px;--x:${(Math.random() * 40 - 20) | 0}px`,
      });
      casa.append(h);
      setTimeout(() => h.remove(), 1300);
    }

    // Caricias (pasar el dedo) y maullido (tocar)
    let tocando = false, ultimo = null, recorrido = 0, movido = 0, corazones = 0, hastaMensaje = 0;
    sitio.addEventListener("pointerdown", (e) => {
      tocando = true;
      ultimo = [e.clientX, e.clientY];
      movido = 0;
      try { sitio.setPointerCapture(e.pointerId); } catch {}
    });
    sitio.addEventListener("pointermove", (e) => {
      if (!tocando) return;
      const d = Math.hypot(e.clientX - ultimo[0], e.clientY - ultimo[1]);
      ultimo = [e.clientX, e.clientY];
      recorrido += d;
      movido += d;
      if (recorrido < 90) return;
      recorrido = 0;
      corazon(e.clientX, e.clientY);
      sumar("mimos", 5);
      feliz();
      corazones++;
      if (dormido) return;
      if (corazones === 8 && mensajes.length) {
        g.msg = ((g.msg ?? -1) + 1) % mensajes.length;
        guardarGato(g);
        decir(mensajes[g.msg], 5500);
        hastaMensaje = Date.now() + 5500;
      } else if (corazones % 4 === 0 && Date.now() > hastaMensaje) {
        decir("Prrr… 💜", 1500);
      }
    });
    sitio.addEventListener("pointerup", () => {
      if (tocando && movido < 8) {
        if (dormido) decir("Zzz… 😴", 1500);
        else {
          gato.classList.add("maullando");
          setTimeout(() => gato.classList.remove("maullando"), 600);
          decir("¡Miau!", 1200);
        }
      }
      tocando = false;
    });
    sitio.addEventListener("pointercancel", () => { tocando = false; });

    // Comida
    let comiendo = false, ovillo = null;
    const bComer = el("button", { class: "boton", text: "🍣 Comer" });
    bComer.addEventListener("click", () => {
      if (dormido) return decir("Shh… está durmiendo 😴");
      if (comiendo) return;
      if (g.hambre > 92) return decir("Estoy llenito… 😋");
      comiendo = true;
      const plato = el("div", { class: "gato-comedero" }, el("span", { text: "🐟" }));
      casa.append(plato);
      gato.classList.add("comiendo");
      decir("Ñam, ñam…", 2400);
      setTimeout(() => {
        gato.classList.remove("comiendo");
        plato.classList.add("vacio");
        sumar("hambre", 100);
        feliz(1800);
        decir("¡Gracias! 💜");
      }, 2600);
      setTimeout(() => { plato.remove(); comiendo = false; }, 3400);
    });

    // Juego con el ovillo
    const bJugar = el("button", { class: "boton", text: "🧶 Jugar" });
    function acabarJuego() {
      if (!ovillo) return;
      ovillo.remove();
      ovillo = null;
      mirar(null);
    }
    bJugar.addEventListener("click", () => {
      if (dormido) return decir("Shh… está durmiendo 😴");
      if (ovillo) return acabarJuego();
      ovillo = el("button", { class: "gato-ovillo", text: "🧶", "aria-label": "Lanzar el ovillo" });
      casa.append(ovillo);
      let lanzamientos = 0;
      const mover = () => {
        const w = casa.clientWidth, h = casa.clientHeight;
        const x = 12 + Math.random() * (w - 60);
        const y = h * .5 + Math.random() * (h * .35);
        ovillo.style.left = `${x}px`;
        ovillo.style.top = `${y}px`;
        const c = casa.getBoundingClientRect();
        mirar(c.left + x + 20, c.top + y + 20);
      };
      requestAnimationFrame(mover);
      decir("¡Tócalo para lanzármelo! 🧶", 2600);
      ovillo.addEventListener("click", () => {
        mover();
        sitio.classList.remove("saltar");
        void sitio.offsetWidth;
        sitio.classList.add("saltar");
        sumar("juego", 16);
        feliz(900);
        if (++lanzamientos >= 6) {
          decir("¡Qué bien lo hemos pasado! 💜");
          setTimeout(acabarJuego, 700);
        }
      });
    });

    const bCambiar = el("button", { class: "boton boton-suave gato-cambiar", text: "🎨 Cambiar nombre o aspecto" });
    bCambiar.addEventListener("click", alCambiar);

    const caja = el("div", { class: "gato-casita" },
      casa, panel,
      el("div", { class: "gato-acciones" }, bComer, bJugar),
      el("p", { class: "gato-pista", text: "✋ Pásale el dedo por encima para acariciarlo" }),
      el("p", { class: "premio-boton" }, bCambiar));

    pintarBarras();
    humor();
    setTimeout(() => decir(saludo(), 4000), 500);
    const intervalo = setInterval(() => {
      if (!caja.isConnected) return clearInterval(intervalo);
      pasarTiempo(g);
      guardarGato(g);
      pintarBarras();
      humor();
    }, 30000);
    return caja;
  }

  function construirMascota(m, alRenombrar) {
    const caja = el("div", { class: "mascota" });
    const casita = () => construirCasita(m, () => caja.replaceChildren(cambiar()));
    const cambiar = () => construirSelectorGato(leerGato(), "Guardar cambios", (nuevo) => {
      const g = Object.assign(pasarTiempo(leerGato()), nuevo);
      guardarGato(g);
      pintarVitrina();
      if (alRenombrar) alRenombrar(g.nombre);
      caja.replaceChildren(casita());
    });

    if (leerGato()) {
      caja.append(casita());
      return caja;
    }

    // Adopción: caja de regalo → elegir aspecto y nombre
    const regalo = el("button", { class: "gato-regalo", "aria-label": "Abrir el regalo" },
      el("span", { class: "regalo-miau", text: "miau…" }),
      el("span", { class: "regalo-cuerpo" }),
      el("span", { class: "regalo-tapa" }));
    const pista = el("p", { class: "gato-pista", text: "Toca la caja para abrirla 🎁" });
    caja.append(regalo, pista);
    regalo.addEventListener("click", () => {
      regalo.classList.add("abierto");
      pista.remove();
      setTimeout(() => {
        caja.replaceChildren(
          el("p", { class: "gato-sorpresa", text: "¡Es un gatito! 🐾" }),
          construirSelectorGato({ skin: "gris" }, "🐾 Adoptar", (nuevo) => {
            guardarGato({ ...nuevo, hambre: 80, mimos: 80, juego: 80, adoptado: Date.now() });
            pintarVitrina();
            lluviaPetalos();
            const texto = (m.bienvenida || "¡{nombre} ya está en casa! 🐾").replaceAll("{nombre}", nuevo.nombre);
            caja.replaceChildren(el("p", { class: "texto gato-bienvenida", text: texto }), casita());
            caja.scrollIntoView({ behavior: "smooth", block: "start" });
          }));
      }, 750);
    }, { once: true });
    return caja;
  }

  function verMascota(m) {
    const g = leerGato();
    if (!g) return;
    const titulo = el("h2", { id: "titulo-sorpresa", text: g.nombre });
    const f = document.createDocumentFragment();
    f.append(el("p", { class: "fecha", text: "Tu gatito" }), titulo,
      construirMascota(m, (nombre) => { titulo.textContent = nombre; }));
    abrirModal(f);
  }

  // ---------- Rasca y gana ----------
  // Pone una capa plateada encima de "zona" que se quita rascando con el dedo
  function rascable(zona, texto, alTerminar) {
    const cv = el("canvas", { class: "rasca-capa", "aria-label": "Rasca aquí" });
    zona.append(cv);
    const ctx = cv.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let w = 0, h = 0, listo = false, hecho = false, rascando = false, ultimo = null, trazos = 0;

    function pintar() {
      w = zona.clientWidth; h = zona.clientHeight;
      if (!w || !h) return false;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#e2e5e9"); g.addColorStop(.5, "#a9b0b8"); g.addColorStop(1, "#e8ebee");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < (w * h) / 40; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * .45})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
      }
      ctx.fillStyle = "rgba(70, 76, 84, .8)";
      ctx.font = `800 ${h > 80 ? 16 : 12}px Nunito, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(texto, w / 2, h / 2);
      return true;
    }
    const ro = new ResizeObserver(() => { if (!listo && pintar()) { listo = true; ro.disconnect(); } });
    ro.observe(zona);

    const punto = (e) => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    function rascar(p) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = Math.max(24, Math.min(w, h) * .32);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(...(ultimo || p));
      ctx.lineTo(p[0] + .01, p[1]);
      ctx.stroke();
      ultimo = p;
      if (++trazos % 5 === 0) comprobar();
    }
    function comprobar() {
      if (hecho || !cv.width) return;
      const datos = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let quitado = 0, total = 0;
      for (let i = 3; i < datos.length; i += 4 * 12) { total++; if (datos[i] < 128) quitado++; }
      if (quitado / total > .5) terminar();
    }
    function terminar() {
      hecho = true;
      cv.classList.add("fuera");
      setTimeout(() => cv.remove(), 600);
      alTerminar();
    }
    cv.addEventListener("pointerdown", (e) => {
      if (hecho) return;
      rascando = true;
      ultimo = null;
      try { cv.setPointerCapture(e.pointerId); } catch {}
      rascar(punto(e));
    });
    cv.addEventListener("pointermove", (e) => { if (rascando && !hecho) rascar(punto(e)); });
    for (const ev of ["pointerup", "pointercancel"]) {
      cv.addEventListener(ev, () => { rascando = false; ultimo = null; comprobar(); });
    }
  }

  function construirRasca(dia, r) {
    const simbolos = r.simbolos && r.simbolos.length ? r.simbolos : ["❤️", "❤️", "❤️"];
    const clave = `adviento-${AÑO}-rasca-${dia}`;
    const n = simbolos.length + 1; // casillas + premio
    let hechas;
    try { hechas = JSON.parse(localStorage.getItem(clave)); } catch {}
    if (!Array.isArray(hechas) || hechas.length !== n) hechas = Array(n).fill(false);

    const casillas = el("div", { class: "rasca-casillas" });
    const zonas = simbolos.map((s) => {
      const z = el("div", { class: "rasca-casilla" }, el("span", { text: s }));
      casillas.append(z);
      return z;
    });
    const zonaPremio = el("div", { class: "rasca-premio" },
      el("small", { text: "Has ganado" }),
      el("strong", { text: r.premio || "Un beso enorme" }));
    zonas.push(zonaPremio);

    const tarjeta = el("div", { class: "rasca" },
      el("p", { class: "rasca-cabecera", text: r.titulo || "Rasca y gana" }),
      r.subtitulo ? el("p", { class: "rasca-sub", text: r.subtitulo }) : null,
      r.instrucciones ? el("p", { class: "rasca-instrucciones", text: r.instrucciones }) : null,
      casillas, zonaPremio,
      r.letra ? el("p", { class: "rasca-letra", text: r.letra }) : null,
    );
    const mensaje = el("div", { class: "rasca-mensaje" });
    const caja = el("div", { class: "rasca-caja" }, tarjeta, mensaje);

    function completar(celebrar) {
      tarjeta.classList.add("ganadora");
      if (r.mensaje) mensaje.replaceChildren(el("p", { class: "texto", text: r.mensaje }));
      if (celebrar) lluviaPetalos();
    }

    zonas.forEach((z, i) => {
      if (hechas[i]) return;
      rascable(z, i === zonas.length - 1 ? "✦  RASCA AQUÍ  ✦" : "RASCA", () => {
        hechas[i] = true;
        try { localStorage.setItem(clave, JSON.stringify(hechas)); } catch {}
        if (hechas.every(Boolean)) setTimeout(() => completar(true), 500);
      });
    });
    if (hechas.every(Boolean)) completar(false);
    return caja;
  }

  // ---------- Poema (noche, luna y azahar) ----------
  function construirPoema(poema) {
    const caja = el("div", { class: "poema" },
      el("div", { class: "poema-luna", "aria-hidden": "true" }));

    for (let i = 0; i < 9; i++) {
      caja.append(el("span", {
        class: "azahar",
        "aria-hidden": "true",
        text: "✿",
        style:
          `left:${(i * 11 + 4) % 100}%;animation-duration:${9 + (i % 4) * 2}s;` +
          `animation-delay:${-i * 1.7}s;font-size:${10 + (i % 3) * 3}px`,
      }));
    }

    if (poema.titulo) caja.append(el("h3", { class: "poema-titulo", text: poema.titulo }));

    let n = 0;
    for (const estrofa of poema.estrofas || []) {
      const e = el("div", { class: "estrofa" });
      for (const verso of estrofa) {
        e.append(el("span", {
          class: "verso",
          text: verso,
          style: `animation-delay:${0.4 + n * 0.55}s`,
        }));
        n++;
      }
      caja.append(e);
      n += 1; // pausa entre estrofas
    }

    if (poema.firma) {
      caja.append(el("p", {
        class: "poema-firma verso",
        text: `— ${poema.firma}`,
        style: `animation-delay:${0.6 + n * 0.55}s`,
      }));
    }
    return caja;
  }

  // ---------- Lista para Papá Noel (pergamino) ----------
  function construirLista(lista) {
    const papel = el("div", { class: "pergamino-papel" });
    if (lista.titulo) papel.append(el("p", { class: "pergamino-titulo", text: lista.titulo }));
    if (lista.intro) papel.append(el("p", { class: "pergamino-intro", text: lista.intro }));

    const ol = el("ol", { class: "pergamino-lista" });
    const items = lista.items || [];
    items.forEach((item, i) => {
      ol.append(el("li", { style: `animation-delay:${1.2 + i * 0.45}s`, text: item }));
    });
    papel.append(ol);

    const fin = 1.6 + items.length * 0.45;
    if (lista.cierre) papel.append(el("p", { class: "pergamino-cierre aparece", text: lista.cierre, style: `animation-delay:${fin}s` }));
    if (lista.firma) papel.append(el("p", { class: "pergamino-firma aparece", text: lista.firma, style: `animation-delay:${fin + 0.4}s` }));
    if (lista.sello) {
      papel.append(el("div", { class: "sello-concedido", style: `animation-delay:${fin + 1.2}s` },
        el("span", { text: lista.sello }),
        el("small", { text: "Papá Noel 🎅" })));
    }

    return el("div", { class: "pergamino" },
      el("div", { class: "rollo", "aria-hidden": "true" }),
      papel,
      el("div", { class: "rollo", "aria-hidden": "true" }));
  }

  // ---------- Carta dentro de un sobre ----------
  function construirCarta(carta) {
    const hoja = el("div", { class: "carta" });
    if (carta.fecha) hoja.append(el("p", { class: "carta-fecha", text: carta.fecha }));
    for (const parrafo of String(carta.texto || "").split(/\n\s*\n/)) {
      hoja.append(el("p", { text: parrafo.trim() }));
    }
    if (carta.firma) hoja.append(el("p", { class: "carta-firma", text: `${carta.firma} ❤️` }));
    return hoja;
  }

  function construirSobre(carta) {
    const sobre = el("button", { class: "sobre", "aria-label": "Abrir la carta" },
      el("div", { class: "sobre-fondo" }),
      el("div", { class: "sobre-papel" }),
      el("div", { class: "sobre-frente" }),
      el("span", { class: "sobre-etiqueta", text: carta.sobre || "" }),
      el("div", { class: "sobre-solapa" }),
      el("div", { class: "sobre-sello", text: "♥" }),
    );
    const pista = el("p", { class: "sobre-pista", text: "Toca el sobre para abrirlo" });
    const caja = el("div", { class: "sobre-caja" }, sobre, pista);
    sobre.addEventListener("click", () => {
      sobre.classList.add("abierto");
      pista.remove();
      const rapido = matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => caja.replaceWith(construirCarta(carta)), rapido ? 0 : 1800);
    }, { once: true });
    return caja;
  }

  function mostrarSorpresa(dia) {
    abrirModal(construirSorpresa(dia));
  }

  function abrirModal(fragmento) {
    const cont = $("#contenido");
    cont.replaceChildren(fragmento);
    const modal = $("#modal");
    modal.hidden = false;
    modal.querySelector(".tarjeta").scrollTop = 0;
    document.body.style.overflow = "hidden";
  }

  function cerrarSorpresa() {
    const modal = $("#modal");
    modal.hidden = true;
    // Para la música/vídeo al cerrar
    $("#contenido").replaceChildren();
    document.body.style.overflow = "";
    pintarVitrina();
  }

  $("#modal").addEventListener("click", (e) => {
    if (e.target.closest("[data-cerrar]")) cerrarSorpresa();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#modal").hidden) cerrarSorpresa();
  });

  // ---------- Guirnalda ----------
  function pintarGuirnalda() {
    const g = document.querySelector(".guirnalda");
    const colores = ["#ff4d5e", "#ffd35c", "#4de38a", "#5cc8ff", "#ff9a3d"];
    const n = Math.max(9, Math.round(Math.min(innerWidth, 900) / 34));
    g.replaceChildren();
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n;
      const y = Math.sin(t * Math.PI) * 14 + 4; // sigue la curva del cable
      g.append(el("span", {
        class: "bombilla",
        style: `--c:${colores[i % colores.length]};--d:${(i % 5) * .45}s;--y:${y}px`,
      }));
    }
  }

  // ---------- Nieve ----------
  function nieve() {
    const cv = $("#nieve");
    const ctx = cv.getContext("2d");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w, h, copos;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    function medir() {
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, (w * h) / 7000));
      copos = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + .6,
        v: Math.random() * .6 + .3,
        f: Math.random() * Math.PI * 2,
      }));
    }
    medir();
    addEventListener("resize", medir);
    function paso() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (const c of copos) {
        c.y += c.v;
        c.f += .01;
        c.x += Math.sin(c.f) * .35;
        if (c.y > h + 5) { c.y = -5; c.x = Math.random() * w; }
        ctx.globalAlpha = .35 + c.r / 4;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(paso);
    }
    paso();
  }

  // ---------- Arranque ----------
  const rejilla = $("#rejilla");
  ORDEN.forEach((dia, i) => rejilla.append(crearCasilla(dia, i)));
  pintarTextos();
  pintarVitrina();

  // Para probar: ?hoy=2026-12-05&abrir=5 abre directamente esa casilla
  const abrir = parseInt(params.get("abrir"), 10);
  if (abrir >= 1 && abrir <= TOTAL) {
    const b = rejilla.querySelector(`[data-dia="${abrir}"]`);
    if (b) setTimeout(() => pulsar(b, abrir), 600);
  }

  pintarGuirnalda();
  addEventListener("resize", pintarGuirnalda);
  nieve();

  // Si la app se queda abierta y cambia el día, se actualiza sola.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && !params.get("hoy")) {
      const ahora = new Date();
      if (ahora.getDate() !== hoy.getDate() || ahora.getMonth() !== hoy.getMonth()) location.reload();
    }
  });

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    // Cuando llega una versión nueva, se recarga sola una vez
    const habiaVersion = !!navigator.serviceWorker.controller;
    let recargado = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (habiaVersion && !recargado) { recargado = true; location.reload(); }
    });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then((reg) => {
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") reg.update().catch(() => {});
        });
      })
      .catch(() => {});
  }
})();
