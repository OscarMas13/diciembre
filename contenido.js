/* ============================================================
   ✏️  ESTE ES EL ÚNICO ARCHIVO QUE TIENES QUE RELLENAR
   ============================================================

   Cada día es un bloque { ... }. Todos los campos son opcionales:
   pon solo los que quieras y se muestran en este orden:

     emoji      → lo que se ve dentro de la casilla una vez abierta
     titulo     → título de la sorpresa
     foto       → "fotos/dia05.jpg"  o varias: ["fotos/a.jpg", "fotos/b.jpg"]
     texto      → mensaje (puedes hacer saltos de línea con \n)
     vale       → texto de un "vale por..." (sale como un ticket)
     adivinanza → { pregunta: "...", respuesta: "...", foto: "fotos/x.jpg" }
                  (la foto es opcional y solo sale al pulsar "Ver respuesta")
     spotify    → enlace de compartir de Spotify (canción, álbum o playlist)
     youtube    → enlace de YouTube (normal, youtu.be o shorts)
     video      → "videos/dia10.mp4" (vídeo propio; mejor que pese poco)
     enlace     → { texto: "Abrir", url: "https://..." }

   Si un día NO está definido, sale un mensaje por defecto
   ("la sorpresa de hoy te la doy en persona"), así que nunca se rompe.

   Las fotos van en la carpeta fotos/ y los vídeos en videos/.
   ============================================================ */

const CONFIG = {
  nombre: "mi xiquinina",   // aparece como "Para mi xiquinina"
  firma: "tu gordito",      // aparece abajo: "Hecho con ❤️ por tu gordito"
  año: 2026,
};

const DIAS = {
  1: {
    emoji: "🎄",
    titulo: "¡Empieza la cuenta atrás!",
    texto:
      "Bienvenida a tu calendario de adviento.\n\n" +
      "Cada día de aquí a Nochebuena se abre una casilla nueva con una sorpresa. " +
      "Nada de hacer trampas, ¿eh?\n\n" +
      "Te he hecho este calendario porque se me quedaba muy corto hacerte un regalo de un día, " +
      "y así pienses en mí todos los días, igual que hago yo. " +
      "Espero que lo disfrutes amor, te amoooo! ❤️",
  },

  2: {
    emoji: "💍",
    titulo: "Nuestra canción del futuro",
    texto:
      "Hay mil canciones que me recuerdan a ti, y luego está esta, " +
      "que me hace imaginarme contigo dentro de unos años. " +
      "Me encantaría que fuera la que sonara en nuestra boda.",
    youtube: "https://www.youtube.com/watch?v=4WTt69YO2VI",
    enlace: { texto: "▶ Abrir en YouTube", url: "https://www.youtube.com/watch?v=4WTt69YO2VI" },
  },

  3: {
    emoji: "📸",
    titulo: "Nuestra primera foto (en mi móvil)",
    foto: "fotos/dia03.jpg",
    texto:
      "La primera de verdad la tienes tú, pero esta fue la primera que me guardé de los dos.\n\n" +
      "Me lo sigo pasando igual de bien desde que tengo el privilegio de estar contigo.",
  },

  4: {
    emoji: "🍿",
    titulo: "Plan para mañana",
    vale: "Maratón de Los Juegos del Hambre en casita 🏹",
    texto:
      "Válido para mañana sábado 5.\n\n" +
      "Mantita, sushi 🍣, recetitas navideñas y todas las películas del tirón.\n\n" +
      "Planazo, aunque contigo siempre lo son.",
  },

  5: {
    emoji: "⚡",
    titulo: "¿Quién es ese Pokémon?",
    texto: "Hoy tu sorpresa no está en el móvil… ¡está en mis manos!",
    adivinanza: {
      pregunta: "Pista: es algo que tienes que abrir y de dentro puede salir algo brillante ✨",
      respuesta: "¡Un sobre de Pokémon! 🃏 Ven a pedírmelo y lo abrimos juntos. Ojalá te salga una buena 🤞",
      foto: "fotos/dia05.jpg",
    },
  },

  6: {
    emoji: "💋",
    titulo: "No te lo he dicho pero…",
    texto:
      "La primera vez que nos dimos un beso no perdí la sonrisa en 3 días.\n\n" +
      "Bueno, aún me sigue pasando cuando te beso…",
  },

  7: {
    emoji: "💌",
    titulo: "10 meses contigo",
    especial: true, // la casilla sale con un corazón en el calendario
    carta: {
      sobre: "10 meses",
      fecha: "7 de diciembre de 2026",
      texto:
        "No sabía lo que era la verdadera felicidad hasta que tuve la suerte de conocerte. " +
        "Y no me refiero solo a la sonrisa que me provocas cuando me miras con tus ojos castaños oscuros, " +
        "en los que soy capaz de ver al niño risueño e inocente que una vez fui.\n\n" +
        "Me refiero a cómo has sido capaz de hacer que vea la vida con otros ojos. " +
        "Has conseguido que sea más agradecido con las cosas y que luche por lo que quiero. " +
        "Gracias a ti soy capaz de ver la vida con alegría, sabiendo que hay cosas maravillosas " +
        "que me pueden pasar, como conocerte a ti, y eso es algo que no voy a olvidar en la vida.\n\n" +
        "Y todo esto en tan solo 10 meses, que no es nada de tiempo en comparación con el resto de una vida, " +
        "que es el tiempo que quiero estar contigo.\n\n" +
        "Me muero de emoción por ver qué es todo lo que nos depara el tiempo juntos.\n\n" +
        "Te amo muchísimo, mi xiquinina.",
      firma: "Tu gordito",
    },
  },

  8: {
    emoji: "🧩",
    titulo: "Puzzle sorpresa",
    texto: "Alguien muy especial quiere decirte algo… pero primero tienes que descubrir quién es.",
    puzzle: {
      foto: "fotos/dia08.jpg",
      columnas: 3,
      filas: 4,
      mensaje: "Hoy me toca a mí recordarte lo mucho que te queremos.",
    },
  },

  9: {
    emoji: "💐",
    titulo: "Unas flores para ti",
    ramo: {
      // una frase por flor (máximo 8)
      flores: [
        "Eres preciosa",
        "Me encanta tu risa",
        "Gracias por existir",
        "Contigo todo es mejor",
        "Eres mi lugar favorito",
        "Te quiero muchísimo",
      ],
      mensaje:
        "Como no puedo darte flores de verdad todos los días, hoy te las doy así.\n\n" +
        "Que tengas un día tan bonito como tú. Te quiero ❤️",
    },
  },

  10: {
    emoji: "⛸️",
    titulo: "Tenemos una cita",
    vale: "Una cita conmigo el día que tú elijas ✨",
    texto:
      "El plan:\n\n" +
      "⛸️ Patinaje sobre hielo\n" +
      "🍽️ Cenita en algún sitio rico\n" +
      "🎄 Paseo por Valencia para ver las luces de Navidad\n\n" +
      "Tú solo tienes que venir guapa, aunque eso ya lo eres siempre.",
  },

  11: {
    emoji: "🌙",
    titulo: "Un poema para ti",
    texto:
      "¿Te acuerdas de que te conté que, cuando dimos a Lorca en clase, me animé a escribir poemas? " +
      "He desempolvado uno de entonces.\n\n" +
      "Lo escribí hace años, pero ahora sé para quién era.",
    poema: {
      titulo: "Romance de la luna y el azahar",
      estrofas: [
        [
          "Luna de naranjo amargo",
          "se asoma por tu ventana,",
          "quiere aprender de tus ojos",
          "cómo se enciende la plata.",
        ],
        [
          "¡Ay, amor, amor moreno,",
          "de azahar y madrugada!",
          "Los ríos van preguntando",
          "por el rumor de tu falda.",
        ],
        [
          "Yo traigo un caballo oscuro",
          "galopando en la garganta,",
          "y no se duerme, mi niña,",
          "si tu nombre no lo calma.",
        ],
      ],
      firma: "Tu gordito",
    },
  },

  12: {
    emoji: "🏅",
    titulo: "¡Tienes un premio!",
    // la medalla se queda arriba en el calendario desde que abre este día
    premio: {
      premio: "Mejor Jugadora de Vóley del Mundo",
      corto: "Mejor jugadora del mundo",
      nombre: "mi xiquinina",
      dorsal: 21,
      posicion: "Líbero",
      colores: ["#7b3fa0", "#e85d9e"], // morado y rosa
      motivo: "no dejar que ningún balón toque el suelo… y por haber recogido también mi corazón",
      mensaje:
        "Hoy tienes partido, así que te lo doy justo a tiempo. " +
        "Sal a la pista sabiendo que eres la mejor. ¡Mucha suerte, campeona! 💜💗\n\n" +
        "Guarda tu medalla: a partir de ahora la tendrás siempre arriba en el calendario, " +
        "para cuando necesites recordarlo.",
      // frases que salen al tocar la medalla
      frases: [
        "Recuerda: eres la mejor jugadora de vóley del mundo 🏐",
        "No hay balón que se te escape",
        "La mejor líbero del mundo lleva el 21",
        "Hoy también vas a romperla 💪",
        "Tu fan número 1 siempre está contigo",
        "Orgulloso de ti, dentro y fuera de la pista",
        "Cada recepción tuya es una obra de arte",
        "Ganes o pierdas, para mí siempre eres la campeona 💜",
      ],
    },
  },

  13: {
    emoji: "🎅",
    titulo: "Mi lista para Papá Noel",
    texto: "Este año he escrito mi carta a Papá Noel y he pensado que tenías que verla…",
    lista: {
      titulo: "Querido Papá Noel:",
      intro: "Este año me he portado muy bien. Para estas Navidades te pido:",
      items: [
        "Ella",
        "Ella",
        "Más tiempo con ella",
        "Ella, en pijama y con mantita",
        "Uno de sus abrazos largos",
        "Ella (otra vez, por si acaso)",
        "Verla jugar con el 21",
        "Sus besos (muchos)",
        "Ella riéndose de mis tonterías",
        "Ella. Ella. Ella.",
      ],
      cierre:
        "Y si todo esto es mucho pedir… con ella me basta. " +
        "Ya me la trajiste una vez: ¿puede quedarse para siempre?",
      firma: "Tu gordito",
      sello: "CONCEDIDO",
    },
  },

  14: {
    emoji: "🧩",
    titulo: "Otro puzzle sorpresa",
    texto: "Esta vez es un poco más difícil… y alguien muy pequeñito te está esperando dentro.",
    puzzle: {
      foto: "fotos/dia14.jpg",
      columnas: 4,
      filas: 5,
      mensaje: "¡Lo conseguiste! Para que empieces la semana con algo bonito.",
    },
  },

  15: {
    emoji: "🫶",
    titulo: "La primera vez que te dije te quiero",
    texto:
      "Nunca he sido cariñoso con la gente, ni tampoco he sido de abrazos ni besos, " +
      "y mucho menos de decir te quiero. Siempre me ha sido algo incómodo.\n\n" +
      "Pero aún recuerdo la primera vez que te dije “te quiero”. Estábamos los dos tumbados " +
      "en tu cama dándonos besitos y, sin pensarlo, se me escaparon sin siquiera darme cuenta " +
      "esas palabras que tanto me había costado decir alguna vez.\n\n" +
      "Entonces me di cuenta: no es que no me gustasen los cariños, " +
      "es que nunca había encontrado a alguien a quien dárselos.",
  },

  16: {
    emoji: "🫙",
    titulo: "El bote de las razones",
    texto:
      "Te he llenado un bote con razones por las que eres la mejor novia del mundo.\n\n" +
      "Toca el bote y saca un papelito. A partir de hoy lo tienes guardado arriba en el calendario, " +
      "para sacar una razón cada vez que te haga falta (o cada vez que te apetezca).",
    bote: {
      titulo: "Razones por las que eres la mejor novia del mundo",
      corto: "Bote de razones", // lo que pone arriba en el calendario
      // salen en orden aleatorio, sin repetirse hasta que se acaben
      razones: [
        "Porque me haces reír hasta cuando no quiero",
        "Porque contigo hasta un día normal se convierte en un planazo",
        "Porque me miras con esos ojos castaños y se me olvida todo",
        "Porque me haces querer ser mejor persona",
        "Porque me cuidas aunque no te lo pida",
        "Porque tus abrazos lo arreglan todo",
        "Porque eres la mejor líbero del mundo (y la más guapa de la pista)",
        "Porque te ríes de mis tonterías, aunque no tengan gracia",
        "Porque me conquistaste sin darte ni cuenta",
        "Porque contigo me sale decir te quiero sin pensarlo",
        "Porque eres preciosa, por fuera y por dentro",
        "Porque me aguantas, y eso tiene mucho mérito",
        "Porque siempre sabes cómo animarme",
        "Porque eres mi persona favorita para no hacer nada",
        "Porque contigo una mantita y una peli son el mejor plan del mundo",
        "Porque me has enseñado a ver la vida con otros ojos",
        "Porque cuando te beso se me sigue quedando la sonrisa tonta",
        "Porque eres increíble y a veces ni te das cuenta",
        "Porque me escuchas de verdad",
        "Porque tienes la risa más bonita del mundo",
        "Porque cualquier sitio es mejor si estás tú",
        "Porque eres mi xiquinina",
        "Porque me apoyas en todo",
        "Porque eres la culpable de que me pase el día sonriendo al móvil",
        "Porque contigo me apetece pensar en el futuro",
      ],
      // esta sale siempre la última
      ultima: "Y la más importante de todas: porque eres tú ❤️",
    },
  },

  17: {
    emoji: "🎟️",
    titulo: "Rasca y gana",
    texto:
      "Hoy te toca probar suerte.\n\n" +
      "Aunque, para suerte, la mía: a mí ya me tocó la lotería contigo.",
    rasca: {
      titulo: "Rasca y gana",
      subtitulo: "Lotería navideña del amor",
      instrucciones: "Rasca las tres casillas: si salen 3 corazones, ¡hay premio!",
      simbolos: ["❤️", "❤️", "❤️"],
      premio: "Un masaje cuando tú quieras 💆‍♀️",
      letra: "Canjeable con tu gordito · No caduca nunca",
      mensaje:
        "¡Tres corazones! Lo raro habría sido que no salieran 😏\n\n" +
        "Cuando quieras cobrar el premio, solo tienes que enseñarme esto.",
    },
  },

  18: {
    emoji: "📷",
    titulo: "¿Te acuerdas de él?",
    texto:
      "Te he guardado una foto de un día muy especial para mí.\n\n" +
      "Todavía no se ve… tendrás que agitarla para que se revele.",
    polaroid: {
      foto: "fotos/dia18.jpg",
      pie: "El primer día ❤️", // lo que va escrito a mano debajo de la foto
      mensaje:
        "Puede parecer una tontería, pero esta foto es muy especial para mí: " +
        "la hice en tu casa la primera vez que quedamos.\n\n" +
        "¿Y por qué a él? Pues porque eras tú tal cual.\n\n" +
        "Pero creo que, sin saberlo, una parte de mí ya quería guardarse algo de ese día.",
    },
  },

  19: {
    emoji: "🐾",
    titulo: "Alguien te está esperando",
    texto:
      "Hoy te ha llegado un regalo un poco especial… y se mueve 👀\n\n" +
      "Cuídalo mucho, que a partir de hoy es tuyo.",
    mascota: {
      // {nombre} se cambia por el nombre que le ponga ella
      bienvenida:
        "¡{nombre} ya está en casa! 🐾\n\n" +
        "A partir de hoy vive arriba en el calendario. Acuérdate de darle de comer, " +
        "jugar con {nombre} y hacerle muchos mimos… que a lo mejor de vez en cuando " +
        "te trae algún mensajito mío.",
      // salen (de uno en uno, por orden) cuando le hace muchos mimos
      mensajes: [
        "Tu gordito dice que te quiere muchísimo 💜",
        "Tu gordito dice que eres la más guapa del mundo",
        "Tu gordito dice que te echa de menos",
        "Tu gordito dice que le debes un beso 😘",
        "Tu gordito dice que hoy lo vas a hacer genial",
        "Tu gordito dice que le encanta tu risa",
        "Tu gordito dice que quiere uno de tus abrazos largos",
        "Tu gordito dice que eres su persona favorita",
      ],
    },
  },

  /* ---------- PLANTILLA (copia, pega y cambia el número) ----------

  4: {
    emoji: "📸",
    titulo: "Nuestro primer viaje",
    foto: "fotos/dia04.jpg",
    texto: "¿Te acuerdas de este día?",
  },

  5: {
    emoji: "🎵",
    titulo: "Nuestra canción",
    spotify: "https://open.spotify.com/track/XXXXXXXXXXXXXXXX",
  },

  6: {
    emoji: "🎬",
    titulo: "Mira esto",
    youtube: "https://www.youtube.com/watch?v=XXXXXXXXXXX",
  },

  ------------------------------------------------------------------ */

  24: {
    emoji: "⭐",
    titulo: "¡Feliz Nochebuena!",
    texto: "El último día merece la mejor sorpresa…",
  },
};
