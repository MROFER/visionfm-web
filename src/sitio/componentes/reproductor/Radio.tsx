'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

import { alAire, type Emision, type ExcepcionEnGrilla } from '../../lib/grilla'
import type { ProgramaGrilla } from '../../datos/tipos'

// Un solo audio para todo el sitio (design/LEEME.md, sección 8). Vive en el layout, que no se vuelve a
// montar al navegar, así la radio no se corta al cambiar de página. Pasa la radio en vivo o una
// entrevista grabada, nunca las dos a la vez. Si el vivo se corta, se reconecta solo; Media Session
// muestra qué suena en la pantalla bloqueada y deja pausar desde ahí o desde los auriculares.

/** Una entrevista lista para sonar. `src` es la ruta pública del audio (/api/entrevistas/…/audio). */
export type PistaEntrevista = {
  id: number
  titulo: string
  src: string
  /** Para que la barra de abajo lleve a la página de la entrevista. */
  slug?: string
  /** Programa y foto (URL chica) para la barra de abajo. */
  programa?: string
  imagen?: string
}

type Pista = { tipo: 'vivo' } | ({ tipo: 'entrevista' } & PistaEntrevista)

type EstadoEntrevista = PistaEntrevista & {
  sonando: boolean
  cargando: boolean
  error: boolean
  /** Segundos escuchados y duración total (0 hasta que el navegador la conoce). */
  actual: number
  duracion: number
}

type EstadoRadio = {
  /** Estado de la radio en vivo: con una entrevista cargada, el vivo figura en pausa. */
  sonando: boolean
  cargando: boolean
  /** Se cortó el vivo y está volviendo a conectar solo. */
  reconectando: boolean
  error: boolean
  /** Escuchar o pausar el vivo. Si sonaba una entrevista, la corta y pasa al vivo. */
  alternar: () => void
  /** La entrevista cargada en el reproductor, si hay una. */
  entrevista: EstadoEntrevista | null
  /** Pone una entrevista, o la pausa y la retoma si ya era esa. */
  reproducirEntrevista: (pista: PistaEntrevista) => void
  /** Corta la entrevista cargada y saca la barra de abajo. */
  cerrarEntrevista: () => void
  /** Salta a ese segundo de la entrevista cargada. */
  buscar: (segundos: number) => void
  /** Velocidad de las entrevistas: 1, 1,25, 1,5 o 2. El vivo va siempre a 1. */
  velocidad: number
  /** Pasa a la velocidad que sigue; después de la más rápida vuelve a 1. */
  cambiarVelocidad: () => void
  /** De 0 a 1. Los celulares con iOS no dejan cambiarlo desde la página: ahí manda el botón del equipo. */
  volumen: number
  cambiarVolumen: (diferencia: number) => void
  alAire: Emision<ProgramaGrilla> | null
  grilla: ProgramaGrilla[]
  /** Cambios de grilla de hoy y la semana que viene. */
  excepciones: ExcepcionEnGrilla[]
  ahora: Date
}

const ContextoRadio = createContext<EstadoRadio | null>(null)

export function useRadio() {
  const radio = useContext(ContextoRadio)
  if (!radio) throw new Error('useRadio va dentro de <Radio>')
  return radio
}

/** Cada cuánto se recalcula qué programa está al aire. */
const CADA_MINUTO = 30_000
/**
 * Esperas entre reintentos cuando se corta el vivo; después del último, se avisa el error. El primero
 * es enseguida: casi siempre es una conexión colgada y una nueva arranca al toque.
 */
const REINTENTOS = [0, 1000, 2000, 4000, 8000, 15_000, 30_000]
/**
 * Si el vivo queda cargando más que esto, se da por cortado y se abre otra conexión. A veces el
 * servidor del stream deja colgada la primera conexión; una nueva arranca enseguida. No puede ser corto:
 * el servidor tarda unos segundos en mandar el primer audio, y con 3 s cortaba conexiones que estaban
 * por sonar y el play tardaba más (15/12/2026). Cada reintento espera un poco más que el anterior.
 */
const ESPERA_MAXIMA = 5000
const ESPERA_EXTRA_POR_REINTENTO = 2500
/** Cuántos segundos antes de que termine una entrevista se prepara la conexión para volver al vivo. */
const ANTES_DEL_FIN = 10
// La imagen del reproductor del teléfono (pantalla bloqueada, notificaciones): el logo redondo
const PORTADA = [
  { src: '/marca/icono-circular-256.png', sizes: '256x256', type: 'image/png' },
  { src: '/marca/icono-circular-512.png', sizes: '512x512', type: 'image/png' },
]
/** Cada cuánto se vuelve a pedir la grilla, por si cargaron un cambio con la página abierta. */
const CADA_DIEZ_MINUTOS = 10 * 60_000
/** Cuánto tarda el vivo en bajar o subir el volumen al dar paso a una entrevista y al volver. */
const FUNDIDO = 500
/** Con la página a la vista, cada cuánto se revisa que el vivo avance de verdad. */
const CONTROL_VIVO = 2000
/** Velocidades de las entrevistas, en el orden en que pasa el botón. */
const VELOCIDADES = [1, 1.25, 1.5, 2]

/**
 * Abre de antemano la conexión con el servidor del stream (nombre, conexión y cifrado), así el play
 * del vivo no espera eso. El navegador la guarda unos segundos: se vuelve a pedir cuando hace falta.
 */
function calentarVivo(url: string) {
  let origen: string
  try {
    origen = new URL(url).origin
  } catch {
    return
  }
  const enlace = document.createElement('link')
  enlace.rel = 'preconnect'
  enlace.href = origen
  document.head.append(enlace)
  setTimeout(() => enlace.remove(), 15_000)
}

/** Al cambiar de fuente el navegador vuelve a la velocidad por defecto: se fijan las dos. */
function fijarVelocidad(a: HTMLAudioElement, valor: number) {
  a.defaultPlaybackRate = valor
  a.playbackRate = valor
}

/**
 * Lleva el volumen del audio de `desde` a `hasta` de a poco. En iPhone el volumen no se puede tocar
 * desde la página: ahí el cambio es directo.
 */
function fundir(a: HTMLAudioElement, desde: number, hasta: number) {
  return new Promise<void>((listo) => {
    const inicio = performance.now()
    const paso = (t: number) => {
      const avance = Math.min(1, (t - inicio) / FUNDIDO)
      a.volume = desde + (hasta - desde) * avance
      if (avance < 1) requestAnimationFrame(paso)
      else listo()
    }
    requestAnimationFrame(paso)
  })
}

export function Radio({
  streamUrl,
  grilla: grillaInicial,
  excepciones: excepcionesIniciales,
  ahoraInicial,
  children,
}: {
  streamUrl: string
  grilla: ProgramaGrilla[]
  excepciones: ExcepcionEnGrilla[]
  /** Hora del servidor al armar la página: el primer render coincide en el servidor y el navegador. */
  ahoraInicial: number
  children: React.ReactNode
}) {
  const audio = useRef<HTMLAudioElement>(null)
  const [pista, setPista] = useState<Pista | null>(null)
  const [reproduciendo, setReproduciendo] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(false)
  const [actual, setActual] = useState(0)
  const [duracion, setDuracion] = useState(0)
  const [volumen, setVolumen] = useState(1)
  const [velocidad, setVelocidad] = useState(1)
  const velocidadElegida = useRef(1)
  const [reconectando, setReconectando] = useState(false)
  // Si la persona quiere escuchar el vivo: un corte de red no es una pausa
  const quiereVivo = useRef(false)
  // El vivo sonaba cuando se puso una entrevista: al terminar la entrevista, vuelve
  const volverAlVivo = useRef(false)
  const subirAlSonar = useRef(false)
  // El vivo llegó a sonar en esta conexión: si ahora no avanza, quedó mudo
  const vivoAndando = useRef(false)
  // El vivo ya sonó desde el último play: recién ahí un corte dice «Reconectando…»; antes es «Conectando…»
  const yaSono = useRef(false)
  // El sistema pausó el vivo (un audio de WhatsApp, una llamada) sin que la persona lo pidiera
  const pausaAjena = useRef(false)
  const reintentos = useRef(0)
  // Ya se preparó la conexión para volver al vivo al final de esta entrevista
  const vivoCalentado = useRef(false)
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined)
  // El HTML puede venir de la caché: apenas carga, el navegador recalcula con su reloj
  const [ahora, setAhora] = useState(() => new Date(ahoraInicial))
  const [{ grilla, excepciones }, setGrilla] = useState({
    grilla: grillaInicial,
    excepciones: excepcionesIniciales,
  })

  // La grilla del HTML también puede venir de la caché: /api/grilla trae las excepciones al día
  useEffect(() => {
    const control = new AbortController()
    const pedir = () =>
      fetch('/api/grilla', { signal: control.signal })
        .then((r) =>
          r.ok
            ? (r.json() as Promise<{
                programas: ProgramaGrilla[]
                excepciones: ExcepcionEnGrilla[]
              }>)
            : null,
        )
        .then(
          (datos) =>
            datos && setGrilla({ grilla: datos.programas, excepciones: datos.excepciones }),
        )
        .catch(() => null)
    pedir()
    const intervalo = setInterval(pedir, CADA_DIEZ_MINUTOS)
    return () => {
      control.abort()
      clearInterval(intervalo)
    }
  }, [])

  useEffect(() => {
    const tic = () => setAhora(new Date())
    const primero = setTimeout(tic, 0)
    const intervalo = setInterval(tic, CADA_MINUTO)
    return () => {
      clearTimeout(primero)
      clearInterval(intervalo)
    }
  }, [])

  // Al abrir la página se deja lista la conexión con el stream para el primer play
  useEffect(() => {
    if (streamUrl) calentarVivo(streamUrl)
  }, [streamUrl])

  const arrancar = useCallback((a: HTMLAudioElement, src: string, nueva: Pista) => {
    vivoCalentado.current = false
    yaSono.current = false
    setPista(nueva)
    setError(false)
    setCargando(true)
    setActual(0)
    setDuracion(0)
    a.src = src
    fijarVelocidad(a, nueva.tipo === 'entrevista' ? velocidadElegida.current : 1)
    a.play().catch((e: unknown) => {
      const bloqueado = e instanceof DOMException && e.name === 'NotAllowedError'
      // En el vivo, un corte lo resuelve la reconexión (evento error), salvo que el navegador no deje sonar
      if (quiereVivo.current && !bloqueado) return
      quiereVivo.current = false
      setCargando(false)
      setError(true)
    })
  }, [])

  const olvidarReintentos = useCallback(() => {
    clearTimeout(temporizador.current)
    reintentos.current = 0
    setReconectando(false)
  }, [])

  const cortarVivo = useCallback(
    (a: HTMLAudioElement) => {
      quiereVivo.current = false
      pausaAjena.current = false
      olvidarReintentos()
      setCargando(false)
      a.pause()
      // Soltar la conexión: al volver a escuchar arranca desde el vivo y no desde lo que quedó en memoria
      a.removeAttribute('src')
      a.load()
    },
    [olvidarReintentos],
  )

  const escucharVivo = useCallback(
    (a: HTMLAudioElement) => {
      quiereVivo.current = true
      pausaAjena.current = false
      olvidarReintentos()
      arrancar(a, streamUrl, { tipo: 'vivo' })
    },
    [streamUrl, arrancar, olvidarReintentos],
  )

  /** El vivo se cortó sin que nadie lo pausara: vuelve a conectar, cada vez esperando un poco más. */
  const reconectar = useCallback(() => {
    const a = audio.current
    if (!a || !quiereVivo.current) return
    clearTimeout(temporizador.current)
    if (reintentos.current >= REINTENTOS.length) {
      quiereVivo.current = false
      setReconectando(false)
      setCargando(false)
      setError(true)
      return
    }
    const espera = REINTENTOS[reintentos.current++]
    // Si todavía no sonó, para la persona sigue conectando: «Reconectando…» confunde (16/12/2026)
    setReconectando(yaSono.current)
    setCargando(true)
    setError(false)
    temporizador.current = setTimeout(() => {
      if (!quiereVivo.current) return
      a.src = streamUrl
      a.play().catch((e: unknown) => {
        // Si el navegador ya no deja sonar sin un toque, no tiene sentido seguir probando
        if (e instanceof DOMException && e.name === 'NotAllowedError') {
          quiereVivo.current = false
          setReconectando(false)
          setCargando(false)
          setError(true)
        }
      })
    }, espera)
  }, [streamUrl])

  /** Al conectar o quedarse sin audio: si el vivo no suena en ESPERA_MAXIMA, probar de nuevo. */
  const esperarVivo = useCallback(() => {
    if (!quiereVivo.current) return
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(
      reconectar,
      ESPERA_MAXIMA + reintentos.current * ESPERA_EXTRA_POR_REINTENTO,
    )
  }, [reconectar])

  // Cuando vuelve la conexión del equipo, no esperar al próximo reintento
  useEffect(() => {
    const alVolver = () => {
      if (!quiereVivo.current) return
      reintentos.current = 0
      reconectar()
    }
    window.addEventListener('online', alVolver)
    return () => {
      window.removeEventListener('online', alVolver)
      clearTimeout(temporizador.current)
    }
  }, [reconectar])

  // Un audio de WhatsApp, una llamada o el sistema pueden pausar el vivo o dejarlo mudo sin que la
  // persona lo pida, y el navegador no siempre lo avisa. Si el vivo suena pero no avanza, se conecta
  // de nuevo, aunque la página no esté a la vista. Si quedó en pausa, se retoma al volver a la página:
  // con la página escondida, arrancarlo le cortaría el audio a la otra app.
  useEffect(() => {
    let marca = -1
    const revisar = () => {
      const a = audio.current
      if (!a || !quiereVivo.current) return void (marca = -1)
      if (a.paused && !document.hidden && a.getAttribute('src') && reintentos.current === 0) {
        marca = -1
        return escucharVivo(a)
      }
      if (!vivoAndando.current || a.paused) return void (marca = -1)
      if (a.currentTime === marca) {
        marca = -1
        return escucharVivo(a)
      }
      marca = a.currentTime
    }
    const alVer = () => {
      marca = -1
      revisar()
    }
    const intervalo = setInterval(revisar, CONTROL_VIVO)
    document.addEventListener('visibilitychange', alVer)
    return () => {
      clearInterval(intervalo)
      document.removeEventListener('visibilitychange', alVer)
    }
  }, [escucharVivo])

  const alternar = useCallback(() => {
    const a = audio.current
    if (!a || !streamUrl) return
    volverAlVivo.current = false
    if (pista?.tipo === 'vivo' && (!a.paused || quiereVivo.current)) return cortarVivo(a)
    escucharVivo(a)
  }, [streamUrl, pista, cortarVivo, escucharVivo])

  const reproducirEntrevista = useCallback(
    (nueva: PistaEntrevista) => {
      const a = audio.current
      if (!a) return
      const vivoSonando = pista?.tipo === 'vivo' && (!a.paused || quiereVivo.current)
      quiereVivo.current = false
      olvidarReintentos()
      if (pista?.tipo === 'entrevista' && pista.id === nueva.id && a.getAttribute('src')) {
        if (a.paused) {
          setError(false)
          a.play().catch(() => setError(true))
        } else {
          a.pause()
        }
        return
      }
      if (!vivoSonando) return arrancar(a, nueva.src, { tipo: 'entrevista', ...nueva })
      // El vivo baja suave, suena la entrevista y, cuando termina, el vivo vuelve solo
      volverAlVivo.current = true
      const nivel = a.volume
      void fundir(a, nivel, 0).then(() => {
        a.volume = nivel
        arrancar(a, nueva.src, { tipo: 'entrevista', ...nueva })
      })
    },
    [pista, arrancar, olvidarReintentos],
  )

  const cerrarEntrevista = useCallback(() => {
    const a = audio.current
    if (!a || pista?.tipo !== 'entrevista') return
    volverAlVivo.current = false
    subirAlSonar.current = false
    a.pause()
    a.removeAttribute('src')
    a.load()
    setPista(null)
    setError(false)
    setCargando(false)
    setActual(0)
    setDuracion(0)
  }, [pista])

  const buscar = useCallback((segundos: number) => {
    const a = audio.current
    if (!a || !Number.isFinite(a.duration)) return
    a.currentTime = Math.min(Math.max(0, segundos), a.duration)
    setActual(a.currentTime)
  }, [])

  const cambiarVelocidad = useCallback(() => {
    const nueva =
      VELOCIDADES[(VELOCIDADES.indexOf(velocidadElegida.current) + 1) % VELOCIDADES.length]
    velocidadElegida.current = nueva
    setVelocidad(nueva)
    const a = audio.current
    if (a && pista?.tipo === 'entrevista') fijarVelocidad(a, nueva)
  }, [pista])

  const cambiarVolumen = useCallback((diferencia: number) => {
    const a = audio.current
    if (!a) return
    const nuevo = Math.min(1, Math.max(0, Math.round((a.volume + diferencia) * 10) / 10))
    a.volume = nuevo
    setVolumen(nuevo)
  }, [])

  const enVivo = pista?.tipo === 'vivo'
  const programa = alAire(grilla, ahora, excepciones)

  // Pantalla bloqueada, auriculares y centro de control (Media Session)
  const titulo =
    pista?.tipo === 'entrevista' ? pista.titulo : (programa?.programa.nombre ?? 'Visión FM 96.5')
  const artista =
    pista?.tipo === 'entrevista'
      ? 'Entrevista · Visión FM 96.5'
      : programa?.programa.conduccion || 'En vivo · FM 96.5'
  useEffect(() => {
    if (!pista || !('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: titulo,
      artist: artista,
      album: 'Visión FM 96.5',
      artwork: PORTADA,
    })
  }, [pista, titulo, artista])

  useEffect(() => {
    const a = audio.current
    if (!pista || !a || !('mediaSession' in navigator)) return
    const sesion = navigator.mediaSession
    const vivo = pista.tipo === 'vivo'
    const acciones: [MediaSessionAction, MediaSessionActionHandler | null][] = [
      ['play', () => (vivo ? escucharVivo(a) : void a.play().catch(() => setError(true)))],
      ['pause', () => (vivo ? cortarVivo(a) : a.pause())],
      ['stop', () => (vivo ? cortarVivo(a) : a.pause())],
      // En el vivo no hay para dónde adelantar
      ['seekbackward', vivo ? null : (d) => buscar(a.currentTime - (d.seekOffset ?? 10))],
      ['seekforward', vivo ? null : (d) => buscar(a.currentTime + (d.seekOffset ?? 30))],
      ['seekto', vivo ? null : (d) => d.seekTime !== undefined && buscar(d.seekTime)],
    ]
    for (const [accion, manejo] of acciones) {
      try {
        sesion.setActionHandler(accion, manejo)
      } catch {
        // Algunos navegadores no conocen todas las acciones
      }
    }
  }, [pista, escucharVivo, cortarVivo, buscar])

  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    navigator.mediaSession.playbackState = !pista ? 'none' : reproduciendo ? 'playing' : 'paused'
  }, [pista, reproduciendo])

  useEffect(() => {
    if (pista?.tipo !== 'entrevista' || !duracion || !('mediaSession' in navigator)) return
    try {
      navigator.mediaSession.setPositionState({
        duration: duracion,
        position: Math.min(actual, duracion),
        playbackRate: velocidad,
      })
    } catch {
      // Safari viejo no tiene setPositionState
    }
  }, [pista, actual, duracion, velocidad])
  const entrevista: EstadoEntrevista | null =
    pista?.tipo === 'entrevista'
      ? {
          id: pista.id,
          titulo: pista.titulo,
          src: pista.src,
          slug: pista.slug,
          programa: pista.programa,
          imagen: pista.imagen,
          sonando: reproduciendo,
          cargando,
          error,
          actual,
          duracion,
        }
      : null

  return (
    <ContextoRadio.Provider
      value={{
        // Mientras reconecta sigue contando como sonando: los botones ofrecen cortar, no volver a escuchar
        sonando: enVivo && (reproduciendo || reconectando),
        cargando: enVivo && cargando,
        reconectando: enVivo && reconectando,
        error: enVivo && error,
        alternar,
        entrevista,
        reproducirEntrevista,
        cerrarEntrevista,
        buscar,
        velocidad,
        cambiarVelocidad,
        volumen,
        cambiarVolumen,
        alAire: programa,
        grilla,
        excepciones,
        ahora,
      }}
    >
      {children}
      <audio
        ref={audio}
        preload="none"
        onPlaying={(e) => {
          if (subirAlSonar.current) {
            subirAlSonar.current = false
            void fundir(e.currentTarget, 0, volumen)
          }
          clearTimeout(temporizador.current)
          reintentos.current = 0
          vivoAndando.current = quiereVivo.current
          if (quiereVivo.current) yaSono.current = true
          setReconectando(false)
          setReproduciendo(true)
          setCargando(false)
        }}
        onLoadStart={esperarVivo}
        // Mientras llegan datos la conexión está viva aunque el servidor tarde en arrancar: no se corta para
        // abrir otra, que volvería a empezar de cero y demoraría más el play (16/12/2026)
        onProgress={() => {
          if (quiereVivo.current && !vivoAndando.current) esperarVivo()
        }}
        onWaiting={() => {
          vivoAndando.current = false
          esperarVivo()
        }}
        onPause={(e) => {
          vivoAndando.current = false
          // Cambiar de fuente también pausa, pero vuelve a cero; una pausa del sistema es a mitad del vivo
          if (quiereVivo.current && e.currentTarget.currentTime > 0) pausaAjena.current = true
          setReproduciendo(false)
        }}
        onPlay={(e) => {
          // El celular devuelve el audio al terminar el de la otra app: lo que quedó en memoria ya
          // es viejo o la conexión se cortó, así que se engancha de nuevo al vivo
          if (!pausaAjena.current) return
          pausaAjena.current = false
          if (quiereVivo.current) escucharVivo(e.currentTarget)
        }}
        onEmptied={() => {
          vivoAndando.current = false
          setReproduciendo(false)
        }}
        onEnded={(e) => {
          setReproduciendo(false)
          // Un vivo no termina: si terminó, el servidor cortó la conexión
          if (quiereVivo.current) return reconectar()
          if (volverAlVivo.current && streamUrl) {
            volverAlVivo.current = false
            subirAlSonar.current = true
            e.currentTarget.volume = 0
            escucharVivo(e.currentTarget)
          }
        }}
        // Solo las entrevistas muestran el tiempo. Con el vivo, actualizarlo varias veces por segundo volvía a
        // dibujar todo lo que usa la radio (en el Inicio, el hero entero) y trababa el deslizar de costado
        onTimeUpdate={(e) => {
          if (pista?.tipo !== 'entrevista') return
          const a = e.currentTarget
          setActual(a.currentTime)
          // Cerca del final, si después vuelve el vivo, se abre la conexión para que entre enseguida
          if (
            volverAlVivo.current &&
            !vivoCalentado.current &&
            streamUrl &&
            a.duration - a.currentTime < ANTES_DEL_FIN
          ) {
            vivoCalentado.current = true
            calentarVivo(streamUrl)
          }
        }}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration
          setDuracion(Number.isFinite(d) ? d : 0)
        }}
        onError={() => {
          setReproduciendo(false)
          if (quiereVivo.current) return reconectar()
          if (audio.current?.getAttribute('src')) setError(true)
          setCargando(false)
        }}
      />
    </ContextoRadio.Provider>
  )
}
