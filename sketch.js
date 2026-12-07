let juego;
let pantallaActual = "inicio";

let imagenHercules;
let imagenLeon;
let imagenYolao;
let imagenCierva;
let imagenJabali;
let imagenCerbero;

let imagenArbusto1;
let imagenArbusto2;
let imagenArbol;

let Cinzel;
let imagenescenario = [];

async function setup() {
  createCanvas(windowWidth, windowHeight);

  noSmooth();
  imageMode(CENTER);

  imagenHercules = await loadImage("Hercules.png");
  imagenLeon = await loadImage("Leon.png");
  imagenYolao = await loadImage("Yolao.png");
  imagenCierva = await loadImage("Cierva.png");
  imagenJabali = await loadImage("Jabali.png");
  imagenCerbero = await loadImage("Cerbero.jpg");

  imagenArbusto1 = await loadImage("Arbusto.jpg");
  imagenArbusto2 = await loadImage("Arbusto2.jpg");
  imagenArbol = await loadImage("Arbol.jpg");

  imagenescenario[0] = await loadImage("Cueva.jpg");
  imagenescenario[1] = await loadImage("Trampa.jpg");
  imagenescenario[2] = await loadImage("Micenas.jpg");

  Cinzel = await loadFont("Cinzel-Regular.otf");

  juego = new Juego(
    imagenHercules,
    imagenLeon,
    imagenYolao,
    imagenCierva,
    imagenJabali,
    imagenCerbero,
    imagenArbusto1,
    imagenArbusto2,
    imagenArbol,
    imagenescenario
  );
}

function draw() {

  if (pantallaActual === "inicio") {

    dibujarPortada();

  } else if (pantallaActual === "juego") {

    background("#0d0e35");

    if (juego) {
      juego.dibujar();
    }
  }
}


// --------------------------------------------------
// PORTADA
// --------------------------------------------------

function dibujarPortada() {

  background("#151126");

  push();

  noFill();
  stroke("#8d704b");
  strokeWeight(2);

  circle(width / 2, height / 2, 800);
  circle(width / 2, height / 2, 870);

  noStroke();
  fill("#d8bd83");

  textFont(Cinzel);
  textAlign(CENTER, CENTER);
  textSize(40);


  textSize(55);
  text("LOS TRABAJOS", width / 2, height * 0.40);
  text("DE HÉRCULES", width / 2, height * 0.49);

  stroke("#8d704b");

  line(
    width / 2 - 130,
    height * 0.56,
    width / 2 + 130,
    height * 0.56
  );

  noStroke();
  fill("#e8d5b7");

  textSize(15);

  text(
    "Resuleve los trabajos impuestos por Euristeo",
    width / 2,
    height * 0.63
  );

  fill("#d8bd83");
  textSize(21);

  text(
    "ENTER PARA COMENZAR",
    width / 2,
    height * 0.77
  );

  pop();
}


function keyPressed() {

  if (pantallaActual === "inicio") {

    if (code === ENTER) {
      pantallaActual = "juego";
    }

    return;
  }

  if (!juego) return;

  if (juego.victoria) {
    if (key.toLowerCase() === "h") {
      juego.avanzarNivel();
    }
    return;
  }

  if (juego.juegoCompletado) return;

  if (code === UP_ARROW) {
    juego.moverHercules(-1, 0);
  } else if (code === DOWN_ARROW) {
    juego.moverHercules(1, 0);
  } else if (code === LEFT_ARROW) {
    juego.moverHercules(0, -1);
  } else if (code === RIGHT_ARROW) {
    juego.moverHercules(0, 1);
  }

  let tecla = key.toLowerCase();

  if (tecla === "w") {
    juego.moverYolao(-1, 0);
  } else if (tecla === "s") {
    juego.moverYolao(1, 0);
  } else if (tecla === "a") {
    juego.moverYolao(0, -1);
  } else if (tecla === "d") {
    juego.moverYolao(0, 1);
  }

  if (keyCode === 13) {
    juego.finalizarMovimientoYolao();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// --------------------------------------------------
// TABLERO
// --------------------------------------------------

class Tablero {

  constructor() {
    this.filas = 8;
    this.columnas = 8;

    this.colorClaro = "#e8d5b7";
    this.colorOscuro = "#6c4f33";

    this.cuadricula = createQuadrille(
      this.columnas,
      this.filas
    );

    this.cuadricula.fill(
      this.colorClaro,
      this.colorOscuro
    );

    this.actualizarDimensiones();
  }

  
actualizarDimensiones() {

  let espacioAncho = width * 0.83 - 10;
  let espacioAlto = height - 160;

  this.lado = min(
    espacioAncho,
    espacioAlto
  );

  this.tamanoCasilla = this.lado / this.filas;

  // El tablero queda ubicado a la izquierda.
  this.inicioX = width * 0.035;

  // Dejamos espacio para el encabezado.
  this.inicioY =
    140 + max(0, (espacioAlto - this.lado) / 2);
}


  dibujar() {

    this.actualizarDimensiones();

    drawQuadrille(this.cuadricula, {
      x: this.inicioX,
      y: this.inicioY,
      cellLength: this.tamanoCasilla,
      outlineWeight: 0
    });
  }

  cambiarColores(colorClaro, colorOscuro) {

    this.colorClaro = colorClaro;
    this.colorOscuro = colorOscuro;

    this.cuadricula.fill(
      this.colorClaro,
      this.colorOscuro
    );
  }

  obtenerCentroCasilla(fila, columna) {

    let x =
      this.inicioX +
      columna * this.tamanoCasilla +
      this.tamanoCasilla / 2;

    let y =
      this.inicioY +
      fila * this.tamanoCasilla +
      this.tamanoCasilla / 2;

    return {
      x: x,
      y: y,
      tamano: this.tamanoCasilla
    };
  }
}


// --------------------------------------------------
// ENTIDAD
// --------------------------------------------------

class Entidad {

  constructor(fila, columna, imagen) {
    this.fila = fila;
    this.columna = columna;
    this.imagen = imagen;
  }

  dibujar(tablero) {

    if (this.activo === false) return;

    let casilla = tablero.obtenerCentroCasilla(
      this.fila,
      this.columna
    );

    image(
      this.imagen,
      casilla.x,
      casilla.y,
      casilla.tamano * 0.85,
      casilla.tamano * 0.85
    );
  }

  ocupaCasilla(fila, columna) {

    if (this.activo === false) return false;

    return (
      this.fila === fila &&
      this.columna === columna
    );
  }
}


// --------------------------------------------------
// ELEMENTOS DEL ESCENARIO
// --------------------------------------------------

class ElementoEscenario extends Entidad {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);
  }
}

class Obstaculo extends Entidad {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);
  }
}


// --------------------------------------------------
// YOLAO
// --------------------------------------------------

class Yolao extends Entidad {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);
  }

  mover(deltaFila, deltaColumna, tablero) {

    let nuevaFila = this.fila + deltaFila;
    let nuevaColumna = this.columna + deltaColumna;

    if (
      tablero.cuadricula.isValid(
        nuevaFila,
        nuevaColumna
      )
    ) {
      this.fila = nuevaFila;
      this.columna = nuevaColumna;

      return true;
    }

    return false;
  }
}


// --------------------------------------------------
// HÉRCULES
// --------------------------------------------------

class Hercules extends Entidad {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);
  }

  mover(deltaFila, deltaColumna, tablero) {

    let nuevaFila = this.fila + deltaFila;
    let nuevaColumna = this.columna + deltaColumna;

    if (
      tablero.cuadricula.isValid(
        nuevaFila,
        nuevaColumna
      )
    ) {
      this.fila = nuevaFila;
      this.columna = nuevaColumna;

      return true;
    }

    return false;
  }
}


// --------------------------------------------------
// ENEMIGOS
// --------------------------------------------------

class Enemigo extends Entidad {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);
    this.activo = true;
  }
}

class Animales extends Enemigo {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);
  }
}


// --------------------------------------------------
// LEÓN DE NEMEA
// --------------------------------------------------

class Leon extends Animales {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);
  }

  obtenerCasillasDisponibles(tablero, nivel) {

    let casillasValidas = [];

    for (let deltaFila = -1; deltaFila <= 1; deltaFila++) {

      for (let deltaColumna = -1; deltaColumna <= 1; deltaColumna++) {

        if (deltaFila !== 0 || deltaColumna !== 0) {

          let nuevaFila = this.fila + deltaFila;
          let nuevaColumna = this.columna + deltaColumna;

          if (
            tablero.cuadricula.isValid(
              nuevaFila,
              nuevaColumna
            ) &&
            !nivel.casillaOcupada(
              nuevaFila,
              nuevaColumna
            ) &&
            !nivel.casillaAmenazadaPorYolao(
              nuevaFila,
              nuevaColumna
            ) &&
            nivel.distanciaChebyshev(
              nuevaFila,
              nuevaColumna,
              nivel.hercules.fila,
              nivel.hercules.columna
            ) > 1
          ) {
            casillasValidas.push({
              fila: nuevaFila,
              columna: nuevaColumna
            });
          }
        }
      }
    }

    return casillasValidas;
  }

  mover(tablero, personaje, nivel) {

    let casillasValidas = this.obtenerCasillasDisponibles(
      tablero,
      nivel
    );

    let casillasMejores = [];
    let mayorDistancia = -1;

    for (let i = 0; i < casillasValidas.length; i++) {

      let distanciaC = Math.max(
        Math.abs(
          casillasValidas[i].fila - personaje.fila
        ),
        Math.abs(
          casillasValidas[i].columna - personaje.columna
        )
      );

      if (distanciaC > mayorDistancia) {

        mayorDistancia = distanciaC;
        casillasMejores = [casillasValidas[i]];

      } else if (distanciaC === mayorDistancia) {

        casillasMejores.push(casillasValidas[i]);
      }
    }

    if (casillasMejores.length > 0) {

      let indice = floor(
        random(casillasMejores.length)
      );

      let casillaNueva = casillasMejores[indice];

      this.fila = casillaNueva.fila;
      this.columna = casillaNueva.columna;

      return true;
    }

    return false;
  }
}


// --------------------------------------------------
// CIERCA DE CERINEA
// --------------------------------------------------

class Cierva extends Animales {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);
  }

  obtenerCasillasDisponibles(tablero, nivel) {

    let direcciones = [
      [-1, 0],
      [0, 1],
      [1, 0],
      [0, -1]
    ];

    let casillasValidas = [];

    for (let i = 0; i < direcciones.length; i++) {

      let nuevaFila = this.fila + direcciones[i][0];
      let nuevaColumna = this.columna + direcciones[i][1];

      if (
        tablero.cuadricula.isValid(
          nuevaFila,
          nuevaColumna
        ) &&
        !nivel.casillaOcupada(
          nuevaFila,
          nuevaColumna
        ) &&
        !nivel.casillaAmenazadaPorHercules(
          nuevaFila,
          nuevaColumna
        ) &&
        !nivel.casillaAmenazadaPorYolao(
          nuevaFila,
          nuevaColumna
        )
      ) {
        casillasValidas.push({
          fila: nuevaFila,
          columna: nuevaColumna
        });
      }
    }

    return casillasValidas;
  }

  mover(tablero, personaje, nivel) {

    let casillasValidas = this.obtenerCasillasDisponibles(
      tablero,
      nivel
    );

    if (casillasValidas.length === 0) {
      return false;
    }

    let casillasMejores = [];
    let mayorDistancia = -1;

    for (let i = 0; i < casillasValidas.length; i++) {

      let distancia = Math.abs(
        casillasValidas[i].fila - personaje.fila
      ) + Math.abs(
        casillasValidas[i].columna - personaje.columna
      );

      if (distancia > mayorDistancia) {

        mayorDistancia = distancia;
        casillasMejores = [casillasValidas[i]];

      } else if (distancia === mayorDistancia) {

        casillasMejores.push(casillasValidas[i]);
      }
    }

    let indice = floor(
      random(casillasMejores.length)
    );

    let casillaNueva = casillasMejores[indice];

    this.fila = casillaNueva.fila;
    this.columna = casillaNueva.columna;

    return true;
  }
}


// --------------------------------------------------
// JABALÍ DE ERIMANTO
// --------------------------------------------------

class Jabali extends Animales {

  constructor(fila, columna, imagen) {

    super(fila, columna, imagen);

    this.estado = "normal";

    this.objetivo = null;

    this.direccionEmbestida = null;
    this.trayectoria = [];

    this.alcanceEmbestida = 3;
  }


  // --------------------------------------------------
  // DISTANCIA
  // --------------------------------------------------

  distancia(fila1, columna1, fila2, columna2) {

    return Math.max(
      Math.abs(fila1 - fila2),
      Math.abs(columna1 - columna2)
    );
  }


  // --------------------------------------------------
  // SELECCIONAR OBJETIVO
  // --------------------------------------------------

  seleccionarObjetivo(nivel) {

    let distanciaHercules = this.distancia(
      this.fila,
      this.columna,
      nivel.hercules.fila,
      nivel.hercules.columna
    );

    let distanciaYolao = this.distancia(
      this.fila,
      this.columna,
      nivel.yolao.fila,
      nivel.yolao.columna
    );

    // Hércules tiene prioridad cuando hay empate.

    if (distanciaHercules <= distanciaYolao) {

      this.objetivo = nivel.hercules;

    } else {

      this.objetivo = nivel.yolao;
    }

    return this.objetivo;
  }


  // --------------------------------------------------
  // CASILLAS DISPONIBLES PARA PERSEGUIR
  // --------------------------------------------------

  obtenerCasillasDisponibles(tablero, nivel) {

    let direcciones = [
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 0],
      [1, 1]
    ];

    let casillasValidas = [];

    let distanciaActual = this.distancia(
      this.fila,
      this.columna,
      this.objetivo.fila,
      this.objetivo.columna
    );

    for (let i = 0; i < direcciones.length; i++) {

      let nuevaFila = this.fila + direcciones[i][0];
      let nuevaColumna = this.columna + direcciones[i][1];

      let casillaValida = tablero.cuadricula.isValid(
        nuevaFila,
        nuevaColumna
      );

      let ocupadaPorHercules = nivel.hercules.ocupaCasilla(
        nuevaFila,
        nuevaColumna
      );

      let ocupadaPorYolao = nivel.yolao.ocupaCasilla(
        nuevaFila,
        nuevaColumna
      );

      let distanciaNueva = this.distancia(
        nuevaFila,
        nuevaColumna,
        this.objetivo.fila,
        this.objetivo.columna
      );

      if (
        casillaValida &&
        !ocupadaPorHercules &&
        !ocupadaPorYolao &&
        distanciaNueva < distanciaActual
      ) {

        casillasValidas.push({
          fila: nuevaFila,
          columna: nuevaColumna
        });
      }
    }

    return casillasValidas;
  }


  // --------------------------------------------------
  // MOVIMIENTO NORMAL
  // --------------------------------------------------

  moverNormal(tablero, nivel) {

    this.seleccionarObjetivo(nivel);

    let casillasValidas = this.obtenerCasillasDisponibles(
      tablero,
      nivel
    );

    if (casillasValidas.length === 0) {
      return false;
    }

    // Escoge aleatoriamente una casilla que lo acerque.

    let indice = floor(
      random(casillasValidas.length)
    );

    let casillaElegida = casillasValidas[indice];

    this.fila = casillaElegida.fila;
    this.columna = casillaElegida.columna;

    return true;
  }


  // --------------------------------------------------
  // DETECTAR PERSONAJES PARA EMBESTIR
  // --------------------------------------------------

  detectarEmbestida(tablero, nivel) {

    let direcciones = [
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 0],
      [1, 1]
    ];

    let direccionesDisponibles = [];

    for (let i = 0; i < direcciones.length; i++) {

      let deltaFila = direcciones[i][0];
      let deltaColumna = direcciones[i][1];

      let trayectoria = [];
      let personajesDetectados = [];

      for (
        let paso = 1;
        paso <= this.alcanceEmbestida;
        paso++
      ) {

        let nuevaFila = this.fila + deltaFila * paso;
        let nuevaColumna = this.columna + deltaColumna * paso;

        if (
          !tablero.cuadricula.isValid(
            nuevaFila,
            nuevaColumna
          )
        ) {
          break;
        }

        // Los obstáculos bloquean la embestida.

        let obstaculo = nivel.obstaculos.some(
          elemento => elemento.ocupaCasilla(
            nuevaFila,
            nuevaColumna
          )
        );

        if (obstaculo) {
          break;
        }

        trayectoria.push({
          fila: nuevaFila,
          columna: nuevaColumna
        });

        if (
          nivel.hercules.ocupaCasilla(
            nuevaFila,
            nuevaColumna
          )
        ) {

          personajesDetectados.push("hercules");
        }

        if (
          nivel.yolao.ocupaCasilla(
            nuevaFila,
            nuevaColumna
          )
        ) {

          personajesDetectados.push("yolao");
        }
      }

      if (personajesDetectados.length > 0) {

        direccionesDisponibles.push({
          deltaFila: deltaFila,
          deltaColumna: deltaColumna,
          trayectoria: trayectoria,
          personajes: personajesDetectados
        });
      }
    }

    return direccionesDisponibles;
  }


  // --------------------------------------------------
  // PREPARAR EMBESTIDA
  // --------------------------------------------------

  prepararEmbestida(direccion) {

    this.direccionEmbestida = {
      deltaFila: direccion.deltaFila,
      deltaColumna: direccion.deltaColumna
    };

    this.trayectoria = direccion.trayectoria;

    this.estado = "preparando";
  }


  // --------------------------------------------------
  // EJECUTAR EMBESTIDA
  // --------------------------------------------------

  ejecutarEmbestida(nivel) {

    let impacto = false;

    for (let i = 0; i < this.trayectoria.length; i++) {

      let casilla = this.trayectoria[i];

      // Si encuentra un obstáculo, se detiene.

      let obstaculo = nivel.obstaculos.some(
        elemento => elemento.ocupaCasilla(
          casilla.fila,
          casilla.columna
        )
      );

      if (obstaculo) {
        break;
      }

      let golpeHercules = nivel.hercules.ocupaCasilla(
        casilla.fila,
        casilla.columna
      );

      let golpeYolao = nivel.yolao.ocupaCasilla(
        casilla.fila,
        casilla.columna
      );

      if (golpeHercules || golpeYolao) {

        impacto = true;

      } else {

        this.fila = casilla.fila;
        this.columna = casilla.columna;
      }
    }

    // Limpiamos los datos del ataque.

    this.trayectoria = [];
    this.direccionEmbestida = null;

    this.estado = "normal";

    if (impacto) {
      return "capturado";
    }

    return "movido";
  }


  // --------------------------------------------------
  // TURNO COMPLETO DEL JABALÍ
  // --------------------------------------------------

  mover(tablero, personaje, nivel) {

    // Si ya había anunciado una embestida,
    // ahora debe ejecutarla.

    if (this.estado === "preparando") {

      return this.ejecutarEmbestida(nivel);
    }

    // Primero revisamos si puede embestir
    // desde su posición actual.

    let direccionesDisponibles = this.detectarEmbestida(
      tablero,
      nivel
    );

    if (direccionesDisponibles.length > 0) {

      // Si hay varias direcciones posibles,
      // escoge una aleatoriamente.

      let indice = floor(
        random(direccionesDisponibles.length)
      );

      let direccionElegida = direccionesDisponibles[indice];

      this.prepararEmbestida(direccionElegida);

      return "preparando";
    }

    // Si no puede embestir, persigue al objetivo.

    this.moverNormal(tablero, nivel);

    // Después de moverse, vuelve a comprobar
    // si tiene una oportunidad de embestida.

    direccionesDisponibles = this.detectarEmbestida(
      tablero,
      nivel
    );

    if (direccionesDisponibles.length > 0) {

      let indice = floor(
        random(direccionesDisponibles.length)
      );

      let direccionElegida = direccionesDisponibles[indice];

      this.prepararEmbestida(direccionElegida);

      return "preparando";
    }

    return "movido";
  }


  // --------------------------------------------------
  // VISUALIZAR EMBESTIDA ANUNCIADA
  // --------------------------------------------------

  dibujarAdvertencia(tablero) {

    if (this.estado !== "preparando") return;

    push();

    // Dibujamos una advertencia sobre las casillas
    // que recorrerá el jabalí.

    for (let i = 0; i < this.trayectoria.length; i++) {

      let casilla = tablero.obtenerCentroCasilla(
        this.trayectoria[i].fila,
        this.trayectoria[i].columna
      );

      noStroke();
      fill(220, 40, 30, 90);

      circle(
        casilla.x,
        casilla.y,
        casilla.tamano * 0.55
      );
    }

    // Dibujamos una línea que indica la dirección.

    if (this.trayectoria.length > 0) {

      let inicio = tablero.obtenerCentroCasilla(
        this.fila,
        this.columna
      );

      let final = tablero.obtenerCentroCasilla(
        this.trayectoria[0].fila,
        this.trayectoria[0].columna
      );

      stroke("#c62828");
      strokeWeight(4);

      line(
        inicio.x,
        inicio.y,
        final.x,
        final.y
      );
    }

    pop();
  }
}


// --------------------------------------------------
// CERBERO
// --------------------------------------------------


class Cerbero extends Animales {

  constructor(fila, columna, imagen) {
    super(fila, columna, imagen);

    // Secuencia fija de movimientos en L.
    this.patron = [
      [2, 1],
      [1, 2],
      [-1, 2],
      [-2, 1],
      [-2, -1],
      [-1, -2],
      [1, -2],
      [2, -1]
    ];

    this.indicePatron = 0;
  }

  mover(tablero, personaje, nivel) {

    // Cerbero siempre sigue su patrón.
    // No consulta la posición de Hércules para decidir.

    for (let intento = 0; intento < this.patron.length; intento++) {

      let indice = (
        this.indicePatron + intento
      ) % this.patron.length;

      let movimiento = this.patron[indice];

      let nuevaFila = this.fila + movimiento[0];
      let nuevaColumna = this.columna + movimiento[1];

      // No puede salir del tablero.
      if (
        !tablero.cuadricula.isValid(
          nuevaFila,
          nuevaColumna
        )
      ) {
        continue;
      }

      // No puede aterrizar sobre obstáculos.
      let obstaculo = nivel.obstaculos.some(elemento =>
        elemento.ocupaCasilla(nuevaFila, nuevaColumna)
      );

      if (obstaculo) {
        continue;
      }

      // No puede aterrizar sobre Yolao.
      if (
        nivel.yolao.ocupaCasilla(
          nuevaFila,
          nuevaColumna
        )
      ) {
        continue;
      }

      // Si Hércules ocupa el destino,
      // ha logrado interceptar a Cerbero.
      if (
        nivel.hercules.ocupaCasilla(
          nuevaFila,
          nuevaColumna
        )
      ) {
        this.indicePatron = (
          indice + 1
        ) % this.patron.length;

        return "victoria";
      }

      // Ejecutamos el movimiento.
      this.fila = nuevaFila;
      this.columna = nuevaColumna;

      // El siguiente turno comienza en el movimiento siguiente.
      this.indicePatron = (
        indice + 1
      ) % this.patron.length;

      return "movido";
    }

    // Si no tiene ningún movimiento válido,
    // también queda atrapado.
    return "victoria";
  }
}


// --------------------------------------------------
// NIVEL
// --------------------------------------------------

class Nivel {

  constructor(
    tablero,
    hercules,
    enemigo,
    yolao,
    obstaculos = [],
    trampa = null
  ) {

    this.tablero = tablero;
    this.hercules = hercules;
    this.yolao = yolao;
    this.enemigo = enemigo;

    this.obstaculos = obstaculos;
    this.trampa = trampa;

    this.cueva = null;
    this.micenas = null;

    this.movimientoYolaoPendiente = false;
    this.direccionYolao = null;
  }


  movimientoPermitidoRey(deltaFila, deltaColumna) {

    return (
      Math.abs(deltaFila) +
      Math.abs(deltaColumna) === 1
    );
  }

  distanciaChebyshev(
    fila1,
    columna1,
    fila2,
    columna2
  ) {

    return Math.max(
      Math.abs(fila1 - fila2),
      Math.abs(columna1 - columna2)
    );
  }


  // --------------------------------------------------
  // OCUPACIÓN DE CASILLAS
  // --------------------------------------------------

  casillaOcupada(fila, columna) {

    let personajeEnCasilla = (
      this.hercules.ocupaCasilla(fila, columna) ||
      this.yolao.ocupaCasilla(fila, columna) ||
      this.enemigo.ocupaCasilla(fila, columna)
    );

    let obstaculoEnCasilla = this.obstaculos.some(
      obstaculo => obstaculo.ocupaCasilla(fila, columna)
    );

    return personajeEnCasilla || obstaculoEnCasilla;
  }


  // --------------------------------------------------
  // AMENAZAS DE HÉRCULES
  // --------------------------------------------------

  casillaAmenazadaPorHercules(fila, columna) {

    return (
      this.distanciaChebyshev(
        fila,
        columna,
        this.hercules.fila,
        this.hercules.columna
      ) <= 1
    );
  }


  // --------------------------------------------------
  // AMENAZAS DE YOLAO
  // --------------------------------------------------

  casillaAmenazadaPorYolao(fila, columna) {

    let direcciones = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ];

    for (let i = 0; i < direcciones.length; i++) {

      let deltaFila = direcciones[i][0];
      let deltaColumna = direcciones[i][1];

      let filaActual = this.yolao.fila + deltaFila;
      let columnaActual = this.yolao.columna + deltaColumna;

      while (
        this.tablero.cuadricula.isValid(
          filaActual,
          columnaActual
        )
      ) {

        if (
          filaActual === fila &&
          columnaActual === columna
        ) {
          return true;
        }

        let bloqueada = (
          this.hercules.ocupaCasilla(
            filaActual,
            columnaActual
          ) ||
          this.obstaculos.some(
            obstaculo => obstaculo.ocupaCasilla(
              filaActual,
              columnaActual
            )
          )
        );

        if (bloqueada) {
          break;
        }

        filaActual += deltaFila;
        columnaActual += deltaColumna;
      }
    }

    return false;
  }


  // --------------------------------------------------
  // MOVIMIENTO DEL ENEMIGO
  // --------------------------------------------------

  moverEnemigo(personaje) {

    let movimiento = this.enemigo.mover(
      this.tablero,
      personaje,
      this
    );

    // Cerbero es capturado cuando Hércules lo intercepta
    // o consigue dejarlo sin una salida válida.

    if (this.enemigo instanceof Cerbero) {
      if (movimiento === "victoria") {
        return "victoria";
      }
      return "movido";
    }

    // El jabalí no pierde una vida por quedarse
    // sin casillas para perseguir.

    if (this.enemigo instanceof Jabali) {

      if (movimiento === "capturado") {
        return "capturado";
      }

      return "movido";
    }

    if (!movimiento) {

      if (this.enemigo instanceof Leon) {

        let leonEnCueva = (
          this.cueva &&
          this.enemigo.fila === this.cueva.fila &&
          this.enemigo.columna === this.cueva.columna
        );

        if (leonEnCueva) {
          return "victoria";
        }
      }

      return "sinSalida";
    }

    if (
      this.enemigo instanceof Cierva &&
      this.trampa &&
      this.enemigo.ocupaCasilla(
        this.trampa.fila,
        this.trampa.columna
      )
    ) {
      return "victoria";
    }

    if (this.enemigo instanceof Leon) {

      let distancia = this.distanciaChebyshev(
        this.hercules.fila,
        this.hercules.columna,
        this.enemigo.fila,
        this.enemigo.columna
      );

      if (distancia <= 1) {
        return "capturado";
      }
    }

    return "movido";
  }


  // --------------------------------------------------
  // MOVIMIENTO DE HÉRCULES
  // --------------------------------------------------

  moverHercules(deltaFila, deltaColumna) {

    if (this.movimientoYolaoPendiente) {
      return "invalido";
    }

    if (
      !this.movimientoPermitidoRey(
        deltaFila,
        deltaColumna
      )
    ) {
      return "invalido";
    }

    let nuevaFila = this.hercules.fila + deltaFila;
    let nuevaColumna = this.hercules.columna + deltaColumna;

    if (
      !this.tablero.cuadricula.isValid(
        nuevaFila,
        nuevaColumna
      )
    ) {
      return "invalido";
    }

    if (this.casillaOcupada(nuevaFila, nuevaColumna)) {
      return "invalido";
    }

    if (this.enemigo instanceof Leon) {

      let distancia = this.distanciaChebyshev(
        nuevaFila,
        nuevaColumna,
        this.enemigo.fila,
        this.enemigo.columna
      );

      if (distancia <= 1) {
        return "capturado";
      }
    }

    let movimientoHercules = this.hercules.mover(
      deltaFila,
      deltaColumna,
      this.tablero
    );

    if (movimientoHercules) {

      return this.moverEnemigo(this.hercules);
    }

    return "invalido";
  }


  // --------------------------------------------------
  // MOVIMIENTO DE YOLAO
  // --------------------------------------------------

  moverYolao(deltaFila, deltaColumna) {

    if (
      !this.movimientoPermitidoRey(
        deltaFila,
        deltaColumna
      )
    ) {
      return "invalido";
    }

    if (this.movimientoYolaoPendiente) {

      if (
        deltaFila !== this.direccionYolao.deltaFila ||
        deltaColumna !== this.direccionYolao.deltaColumna
      ) {
        return "invalido";
      }
    }

    let nuevaFila = this.yolao.fila + deltaFila;
    let nuevaColumna = this.yolao.columna + deltaColumna;

    if (
      !this.tablero.cuadricula.isValid(
        nuevaFila,
        nuevaColumna
      )
    ) {
      return "invalido";
    }

    if (this.casillaOcupada(nuevaFila, nuevaColumna)) {
      return "invalido";
    }

    if (!this.movimientoYolaoPendiente) {

      this.direccionYolao = {
        deltaFila,
        deltaColumna
      };
    }

    this.yolao.mover(
      deltaFila,
      deltaColumna,
      this.tablero
    );

    this.movimientoYolaoPendiente = true;

    return "movido";
  }


  // --------------------------------------------------
  // FINALIZAR MOVIMIENTO DE YOLAO
  // --------------------------------------------------

  finalizarMovimientoYolao() {

    if (!this.movimientoYolaoPendiente) {
      return "invalido";
    }

    let resultado = this.moverEnemigo(this.yolao);

    this.movimientoYolaoPendiente = false;
    this.direccionYolao = null;

    return resultado;
  }


  // --------------------------------------------------
  // COMPROBAR SI LA TRAMPA ES ALCANZABLE
  // --------------------------------------------------

  trampaAlcanzable(filaDestino, columnaDestino) {

    let pendientes = [
      {
        fila: this.enemigo.fila,
        columna: this.enemigo.columna
      }
    ];

    let visitadas = new Set();

    let direcciones = [
      [-1, 0],
      [0, 1],
      [1, 0],
      [0, -1]
    ];

    while (pendientes.length > 0) {

      let actual = pendientes.shift();

      let clave = actual.fila + "," + actual.columna;

      if (visitadas.has(clave)) {
        continue;
      }

      visitadas.add(clave);

      if (
        actual.fila === filaDestino &&
        actual.columna === columnaDestino
      ) {
        return true;
      }

      for (let i = 0; i < direcciones.length; i++) {

        let nuevaFila = actual.fila + direcciones[i][0];
        let nuevaColumna = actual.columna + direcciones[i][1];

        let nuevaClave = nuevaFila + "," + nuevaColumna;

        if (
          this.tablero.cuadricula.isValid(
            nuevaFila,
            nuevaColumna
          ) &&
          !visitadas.has(nuevaClave) &&
          (
            !this.casillaOcupada(nuevaFila, nuevaColumna) ||
            (
              nuevaFila === filaDestino &&
              nuevaColumna === columnaDestino
            )
          ) &&
          !this.casillaAmenazadaPorHercules(
            nuevaFila,
            nuevaColumna
          ) &&
          !this.casillaAmenazadaPorYolao(
            nuevaFila,
            nuevaColumna
          )
        ) {
          pendientes.push({
            fila: nuevaFila,
            columna: nuevaColumna
          });
        }
      }
    }

    return false;
  }

}


// --------------------------------------------------
// HUD
// --------------------------------------------------


class HUD {

  dibujar(vidas, nivelActual) {
    push();

    // ENCABEZADO
    fill("#f5e9dc");
    noStroke();
    textFont(Cinzel);
    textAlign(LEFT, CENTER);
    textSize(22);
    text("TRABAJO " + (nivelActual + 1), width * 0.48, 55);

    // TÍTULOS DE LOS NIVELES
    let titulos = [
      "LEÓN DE NEMEA",
      "CIERVA DE CERINEA",
      "JABALÍ DE ERIMANTO",
      "CERBERO"
    ];

    textSize(17);
    text(titulos[nivelActual], width * 0.48, 95);

    // VIDAS
    textAlign(RIGHT, CENTER);
    textSize(20);
    fill("#ff8585");
    text("♥ ".repeat(vidas), width * 0.91, 55);

    // CONTROLES
    this.dibujarControles();

    // ADVERTENCIAS SEGÚN EL NIVEL
    let advertencias = [
      {
        titulo: "⚠ NO TE ACERQUES",
        mensaje: "El león es agresivo si se siente amenazado. Mantén tu distancia. Dejalo sin escape con ayuda de Yolao"
      },
      {
        titulo: "⚠ NO LE CIERRES EL PASO",
        mensaje: "La cierva es ágil y siempre buscará alejarse. Anticipa sus movimientos y condúcela hacia la trampa. No la dejes sin movimientos, la necesitas sana y salva."
      },
      {
        titulo: "⚠ CUIDADO CON LA EMBESTIDA",
        mensaje: "El jabalí puede embestir en línea recta. Observa su trayectoria y evita quedar en su camino."
      },
      {
        titulo: "⚠ OBSERVA SU PATRÓN",
        mensaje: "Cerbero sigue una secuencia de movimientos en L. Estudia sus desplazamientos y calcula dónde interceptarlo."
      }
    ];

    this.dibujarAdvertencia(
      advertencias[nivelActual].titulo,
      advertencias[nivelActual].mensaje
    );

    pop();
  }

  dibujarControles() {
    let x = width * 0.48;
    let y = 160;
    let w = width * 0.43;

    push();

    fill("#f5e9dc");
    stroke("#b48d8d");
    strokeWeight(2);
    rect(x, y, w, 350, 10);

    noStroke();
    fill("#29202f");
    textFont(Cinzel);
    textAlign(LEFT, CENTER);
    textSize(17);
    text("CONTROLES", x + 18, y + 30);

    textSize(14);
    text("HÉRCULES", x + 18, y + 85);
    text("Flechas del teclado para moverte", x + 18, y + 115);

    text("YOLAO", x + 18, y + 175);
    text("W A S D para seleccionar movimiento", x + 18, y + 205);

    text("ENTER", x + 18, y + 265);
    text("Confirmar movimiento de Yolao", x + 18, y + 295);

    pop();
  }

  dibujarAdvertencia(titulo, mensaje) {
    let x = width * 0.48;
    let y = 530;
    let w = width * 0.43;

    push();

    fill("#3a2027");
    stroke("#b94d52");
    strokeWeight(2);
    rect(x, y, w, 125, 8);

    noStroke();
    fill("#ff8585");
    textFont(Cinzel);
    textAlign(LEFT, CENTER);
    textSize(16);
    text(titulo, x + 18, y + 27);

    fill("#f5e9dc");
    textSize(13);
    text(mensaje, x + 18, y + 65, w - 36, 48);

    pop();
  }
}



// --------------------------------------------------
// JUEGO
// --------------------------------------------------

class Juego {

  constructor(
    imagenHercules,
    imagenLeon,
    imagenYolao,
    imagenCierva,
    imagenJabali,
    imagenCerbero,
    imagenArbusto1,
    imagenArbusto2,
    imagenArbol,
    imagenescenario
  ) {

    this.nivelActual = 0;
    this.vidas = 3;

    this.victoria = false;
    this.juegoCompletado = false;

    this.imagenescenario = imagenescenario;

    this.imagenArbusto1 = imagenArbusto1;
    this.imagenArbusto2 = imagenArbusto2;
    this.imagenArbol = imagenArbol;

    this.imagenHercules = imagenHercules;
    this.imagenLeon = imagenLeon;
    this.imagenYolao = imagenYolao;
    this.imagenCierva = imagenCierva;
    this.imagenJabali = imagenJabali;
    this.imagenCerbero = imagenCerbero;

    this.hud = new HUD();
    this.tablero = new Tablero();

    this.hercules = new Hercules(
      3, 3, imagenHercules
    );

    this.yolao = new Yolao(
      7, 7, imagenYolao
    );

    this.leon = new Leon(
      0, 0, imagenLeon
    );

    this.cierva = new Cierva(
      0, 0, imagenCierva
    );

    this.jabali = new Jabali(
      0, 7, imagenJabali
    );

    this.cerbero = new Cerbero(
      0, 0, imagenCerbero
    );

    this.obstaculos = [];

    this.cueva = null;
    this.trampa = null;
    this.micenas = null;

    this.crearNivelLeon();
  }


  // --------------------------------------------------
  // CREAR NIVEL DEL LEÓN
  // --------------------------------------------------

  crearNivelLeon() {

    this.tablero.cambiarColores(
      "#e8d5b7",
      "#6c4f33"
    );

    this.hercules.fila = 3;
    this.hercules.columna = 3;

    this.yolao.fila = 7;
    this.yolao.columna = 7;

    this.leon.fila = 0;
    this.leon.columna = 0;

    this.enemigo = this.leon;

    this.obstaculos = [];
    this.trampa = null;
    this.micenas = null;

    this.cueva = this.generarCueva();

    this.nivel = new Nivel(
      this.tablero,
      this.hercules,
      this.enemigo,
      this.yolao
    );

    this.nivel.cueva = this.cueva;
  }


  generarCueva() {

    let posiciones = [
      { fila: 0, columna: 0 },
      { fila: 0, columna: 7 },
      { fila: 7, columna: 0 },
      { fila: 7, columna: 7 }
    ];

    let posicionesDisponibles = posiciones.filter(posicion => {

      return (
        !this.hercules.ocupaCasilla(
          posicion.fila,
          posicion.columna
        ) &&
        !this.leon.ocupaCasilla(
          posicion.fila,
          posicion.columna
        ) &&
        !this.yolao.ocupaCasilla(
          posicion.fila,
          posicion.columna
        )
      );
    });

    let indice = floor(
      random(posicionesDisponibles.length)
    );

    let posicionElegida = posicionesDisponibles[indice];

    return new ElementoEscenario(
      posicionElegida.fila,
      posicionElegida.columna,
      this.imagenescenario[0]
    );
  }


  verificarVictoriaLeon() {

    let leonEnCueva = (
      this.leon.fila === this.cueva.fila &&
      this.leon.columna === this.cueva.columna
    );

    let casillasDisponibles =
      this.leon.obtenerCasillasDisponibles(
        this.tablero,
        this.nivel
      );

    if (
      leonEnCueva &&
      casillasDisponibles.length === 0
    ) {
      this.victoria = true;
    }
  }


  // --------------------------------------------------
  // CREAR NIVEL DE LA CIERVA
  // --------------------------------------------------

  crearNivelCierva() {

    this.tablero.cambiarColores(
      "#dcebcf",
      "#527a46"
    );

    this.hercules.fila = 3;
    this.hercules.columna = 3;

    this.yolao.fila = 7;
    this.yolao.columna = 7;

    this.cierva.fila = 0;
    this.cierva.columna = 0;

    this.enemigo = this.cierva;

    this.generarObstaculos();

    this.trampa = null;

    this.nivel = new Nivel(
      this.tablero,
      this.hercules,
      this.enemigo,
      this.yolao,
      this.obstaculos
    );

    this.trampa = this.generarTrampa();

    this.nivel.trampa = this.trampa;
  }


  // --------------------------------------------------
  // CREAR NIVEL DEL JABALÍ
  // --------------------------------------------------

  crearNivelJabali() {

    this.tablero.cambiarColores(
      "#e8d5b7",
      "#8b6848"
    );

    this.hercules.fila = 3;
    this.hercules.columna = 3;

    this.yolao.fila = 7;
    this.yolao.columna = 7;

    this.jabali.fila = 0;
    this.jabali.columna = 7;

    this.jabali.estado = "normal";
    this.jabali.objetivo = null;
    this.jabali.direccionEmbestida = null;
    this.jabali.trayectoria = [];

    this.enemigo = this.jabali;

    this.generarObstaculos();

    this.micenas = new ElementoEscenario(
      7,
      0,
      this.imagenescenario[2]
    );

    this.nivel = new Nivel(
      this.tablero,
      this.hercules,
      this.enemigo,
      this.yolao,
      this.obstaculos
    );

    this.nivel.micenas = this.micenas;
  }


  // --------------------------------------------------
  // CREAR NIVEL DE CERBERO
  // --------------------------------------------------

  crearNivelCerbero() {

    this.tablero.cambiarColores(
      "#d9d0e8",
      "#51436b"
    );

    this.hercules.fila = 3;
    this.hercules.columna = 3;

    this.yolao.fila = 7;
    this.yolao.columna = 7;

    this.cerbero.fila = 0;
    this.cerbero.columna = 0;
    this.cerbero.indicePatron = 0;
    this.enemigo = this.cerbero;

    this.generarObstaculos();

    this.nivel = new Nivel(
      this.tablero,
      this.hercules,
      this.enemigo,
      this.yolao,
      this.obstaculos
    );
  }


  // --------------------------------------------------
  // GENERAR OBSTÁCULOS
  // --------------------------------------------------

  generarObstaculos() {

    let posicionesObstaculos = [
      [1, 3],
      [1, 4],
      [3, 1],
      [3, 6],
      [4, 1],
      [4, 6],
      [6, 3],
      [6, 4]
    ];

    let imagenes = [
      this.imagenArbusto1,
      this.imagenArbusto2,
      this.imagenArbol
    ];

    this.obstaculos = [];

    for (let i = 0; i < posicionesObstaculos.length; i++) {

      let posicion = posicionesObstaculos[i];

      let indiceImagen = floor(
        random(imagenes.length)
      );

      let obstaculo = new Obstaculo(
        posicion[0],
        posicion[1],
        imagenes[indiceImagen]
      );

      this.obstaculos.push(obstaculo);
    }
  }


  // --------------------------------------------------
  // GENERAR TRAMPA
  // --------------------------------------------------

  generarTrampa() {

    let posicionesDisponibles = [];

    for (let fila = 0; fila < 8; fila++) {

      for (let columna = 0; columna < 8; columna++) {

        if (
          !this.nivel.casillaOcupada(fila, columna) &&
          !this.nivel.casillaAmenazadaPorHercules(fila, columna) &&
          !this.nivel.casillaAmenazadaPorYolao(fila, columna) &&
          this.nivel.trampaAlcanzable(fila, columna)
        ) {

          posicionesDisponibles.push({
            fila: fila,
            columna: columna
          });
        }
      }
    }

    if (posicionesDisponibles.length === 0) {

      this.generarObstaculos();

      this.nivel.obstaculos = this.obstaculos;

      return this.generarTrampa();
    }

    let indice = floor(
      random(posicionesDisponibles.length)
    );

    let posicionElegida = posicionesDisponibles[indice];

    return new ElementoEscenario(
      posicionElegida.fila,
      posicionElegida.columna,
      this.imagenescenario[1]
    );
  }


  // --------------------------------------------------
  // VERIFICAR VICTORIA
  // --------------------------------------------------

  verificarVictoria() {

    if (this.enemigo instanceof Leon) {

      this.verificarVictoriaLeon();

    } else if (this.enemigo instanceof Cierva) {

      let ciervaEnTrampa = (
        this.cierva.fila === this.trampa.fila &&
        this.cierva.columna === this.trampa.columna
      );

      if (ciervaEnTrampa) {
        this.victoria = true;
      }

    } else if (this.enemigo instanceof Jabali) {

      let jabaliEnMicenas = (
        this.jabali.fila === this.micenas.fila &&
        this.jabali.columna === this.micenas.columna
      );

      if (jabaliEnMicenas) {
        this.victoria = true;
      }
    }
  }


  // --------------------------------------------------
  // DIBUJAR
  // --------------------------------------------------

  dibujar() {

    this.tablero.dibujar();

    if (this.nivelActual === 0) {

      this.cueva.dibujar(this.tablero);

    } else if (this.nivelActual === 1) {

      this.trampa.dibujar(this.tablero);

      for (let obstaculo of this.obstaculos) {
        obstaculo.dibujar(this.tablero);
      }

    } else if (this.nivelActual === 2) {

      this.micenas.dibujar(this.tablero);

      for (let obstaculo of this.obstaculos) {
        obstaculo.dibujar(this.tablero);
      }

    } else if (this.nivelActual === 3) {

      for (let obstaculo of this.obstaculos) {
        obstaculo.dibujar(this.tablero);
      }
    }

    // Dibujamos la advertencia de la embestida
    // antes de dibujar las entidades.

    if (this.enemigo instanceof Jabali) {
      this.jabali.dibujarAdvertencia(this.tablero);
    }

    this.hercules.dibujar(this.tablero);
    this.enemigo.dibujar(this.tablero);
    this.yolao.dibujar(this.tablero);

    this.hud.dibujar(
      this.vidas,
      this.nivelActual
    );

    if (this.victoria) {
      this.dibujarVictoria();
    }
  }


  dibujarVictoria() {

    push();

    fill(0, 0, 0, 170);
    noStroke();
    rect(0, 0, width, height);

    fill("#f5e9dc");
    textAlign(CENTER, CENTER);
    textFont(Cinzel);
    textSize(34);

    if (this.juegoCompletado) {

      text(
        "Completaste los trabajos disponibles",
        width / 2,
        height / 2
      );

    } else {

      let mensaje = "";

      if (this.nivelActual === 0) {

        mensaje = "Derrotaste al León de Nemea";

      } else if (this.nivelActual === 1) {

        mensaje = "Atrapaste a la Cierva de Cerinea";

      } else if (this.nivelActual === 2) {

        mensaje = "Condujiste al Jabalí hasta Micenas";

      } else if (this.nivelActual === 3) {

        mensaje = "Interceptaste a Cerbero";
      }

      text(
        mensaje,
        width / 2,
        height / 2
      );

      textSize(14);

      text(
        "Presiona H para continuar",
        width / 2,
        height / 2 + 45
      );
    }

    pop();
  }


  // --------------------------------------------------
  // MOVIMIENTO DE HÉRCULES
  // --------------------------------------------------

  moverHercules(deltaFila, deltaColumna) {

    if (this.victoria || this.juegoCompletado) return;

    let resultado = this.nivel.moverHercules(
      deltaFila,
      deltaColumna
    );

    if (
      resultado === "capturado" ||
      resultado === "sinSalida"
    ) {

      this.perderVida();

    } else if (resultado === "victoria") {

      this.victoria = true;

    } else {

      this.verificarVictoria();
    }
  }


  // --------------------------------------------------
  // MOVIMIENTO DE YOLAO
  // --------------------------------------------------

  moverYolao(deltaFila, deltaColumna) {

    if (this.victoria || this.juegoCompletado) return;

    this.nivel.moverYolao(
      deltaFila,
      deltaColumna
    );
  }


  finalizarMovimientoYolao() {

    if (this.victoria || this.juegoCompletado) return;

    let resultado = this.nivel.finalizarMovimientoYolao();

    if (
      resultado === "capturado" ||
      resultado === "sinSalida"
    ) {

      this.perderVida();

    } else if (resultado === "victoria") {

      this.victoria = true;

    } else {

      this.verificarVictoria();
    }
  }


  // --------------------------------------------------
  // PERDER VIDA
  // --------------------------------------------------

  perderVida() {

    this.vidas--;

    if (this.vidas > 0) {

      this.reiniciarNivel();

    } else {

      this.reiniciarJuego();
    }
  }


  // --------------------------------------------------
  // REINICIAR NIVEL
  // --------------------------------------------------

  reiniciarNivel() {

    this.victoria = false;

    if (this.nivelActual === 0) {

      this.crearNivelLeon();

    } else if (this.nivelActual === 1) {

      this.crearNivelCierva();

    } else if (this.nivelActual === 2) {

      this.crearNivelJabali();

    } else if (this.nivelActual === 3) {

      this.crearNivelCerbero();
    }
  }


  // --------------------------------------------------
  // REINICIAR JUEGO
  // --------------------------------------------------

  reiniciarJuego() {

    this.nivelActual = 0;
    this.vidas = 3;

    this.victoria = false;
    this.juegoCompletado = false;

    this.crearNivelLeon();
  }


  // --------------------------------------------------
  // AVANZAR NIVEL
  // --------------------------------------------------

  avanzarNivel() {

    if (!this.victoria) return;

    if (this.nivelActual === 0) {

      this.nivelActual = 1;
      this.victoria = false;

      this.crearNivelCierva();

    } else if (this.nivelActual === 1) {

      this.nivelActual = 2;
      this.victoria = false;

      this.crearNivelJabali();

    } else if (this.nivelActual === 2) {

      this.nivelActual = 3;
      this.victoria = false;
      this.crearNivelCerbero();

    } else if (this.nivelActual === 3) {

      this.juegoCompletado = true;
    }
  }

}
