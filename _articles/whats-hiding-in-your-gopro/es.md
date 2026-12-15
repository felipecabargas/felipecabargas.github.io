---
title: "Qué Más Se Esconde en tus Videos de GoPro"
date: "15 de diciembre de 2026"
readtime: "6 min de lectura"
type: essay
tags: [Ingeniería, Automovilismo, Producto]
excerpt: "Los tiempos de vuelta eran una pregunta. El archivo de la GoPro tiene respuestas para muchas más: dónde frené, qué tan fuerte tomé las curvas, qué tan rápido fui de verdad. Construí GPMF Studio para leerlo todo."
---

El 29 de octubre manejé un F4 en la Nürburgring Driving Academy, en el circuito Müllenbach. Mi GoPro MAX grabó toda la sesión.

Esta es la vuelta 7. Duró 53,2 segundos. Llegué a 177 km/h en la recta y bajé a 36 km/h en la curva más lenta. Ninguno de esos números salió de mirar el video. Salieron de datos que la cámara escribió al lado.

<figure class="lap-player" data-lap-src="/data/nurburgring-f4-lap7.json">
<figcaption>Vuelta 7, F4 en el circuito Müllenbach de Nürburgring, 29 de octubre de 2026. GPS a 10 muestras por segundo, leído directo del archivo de la GoPro. El color de la pista muestra la velocidad, de azul (lento) a rojo (rápido). La g lateral se calcula a partir del trazado GPS.</figcaption>
</figure>

<script src="/js/lap-player.js" defer></script>

## Tu cámara graba más que video

Todas las GoPro desde la HERO5 escriben una pista de telemetría llamada GPMF, junto al video y el audio. Los reproductores la ignoran, así que la mayoría de la gente nunca sabe que está ahí.

En mi cámara guarda:

- **GPS**: posición, altitud y velocidad, 10 veces por segundo.
- **Acelerómetro**: unas 200 lecturas por segundo. Frenadas, curvas, cada salto.
- **Giroscopio**: cómo rotó la cámara.
- **Vector de gravedad**: hacia dónde está el suelo.

Esta es la parte que me gusta. El archivo de Nürburgring pesa 11 GB de video. La pista de telemetría que lleva adentro pesa menos de 10 MB. Menos de una décima de por ciento del archivo, y es la parte que cuenta lo que realmente pasó.

## Los tiempos de vuelta eran una pregunta

Ayer escribí sobre [gopro-laptimes](/articles/gopro-laptimes?lang=es), un script que convierte ese track GPS en tiempos de vuelta. Responde bien una pregunta: ¿qué tan rápida fue cada vuelta?

Pero es un script. Lo corres en una terminal, te acuerdas de los parámetros y obtienes un CSV. Eso sirve cuando la pregunta es fija y eres el único que la hace.

La mayoría de mis preguntas no son así. ¿Dónde frené en esa vuelta? ¿Cuánta carga lateral llevé en la curva rápida? ¿La segunda sesión se vio distinta a la primera? Cada pregunta nueva significaba otro script u otro parser, y otra noche arreglando casos borde antes de poder ver algo.

**No necesitaba más scripts. Necesitaba ver los datos primero, y decidir qué preguntar después.**

## Así que construí GPMF Studio

[GPMF Studio](/gpmf-studio-site/) es una app de escritorio gratuita para macOS, Windows y Linux. Arrastras un archivo de GoPro y te muestra todo lo que grabó la cámara:

- cada stream de telemetría del archivo, con su frecuencia de muestreo y duración
- el track GPS en un mapa
- gráficos del acelerómetro y del giroscopio
- exportación a GPX, KML, CSV o JSON

La vuelta de arriba pasó por el mismo parser que usa la app. Nada en ese reproductor es simulado.

## Las decisiones que importaron

La mayor parte del trabajo no estuvo en las funciones. Estuvo en un puñado de decisiones que marcan la diferencia entre una herramienta que usas una vez y una que dejas abierta.

**Nunca tocar el video.** Lo ingenuo es decodificar el archivo completo. GPMF Studio le pide a ffmpeg que copie solo la pista de telemetría y deja el video tranquilo. El archivo de 11 GB solo entrega sus 10 MB.

**Mantener viva la ventana.** El análisis corre en un proceso aparte, así que la app no se congela mientras lee una sesión larga.

**Encargarse de los capítulos.** GoPro divide las grabaciones largas en varios archivos. Mi sesión en Nürburgring salió en dos. La app detecta los capítulos y ofrece unirlos, así una sesión es una sesión y no un montón de pedazos.

**Exportar a formatos que otras herramientas ya entienden.** GPX va a Strava o Google Earth. CSV va a una planilla. JSON va a cualquier código que escribas después. La app no intenta ser el último paso.

**Nada sale de tu computador.** Sin cuenta, sin subidas, sin analítica. Son tus datos de manejo. Deberían quedarse en tu máquina.

## Lo que cuenta una vuelta

Volvamos a la vuelta 7. Incluso sin el video, los datos cuentan la historia.

La vuelta parte a fondo a 176 km/h, y siete segundos después voy a 78. Esa es la zona de frenado, y en el gráfico es un precipicio. El punto más lento es 36 km/h, unos 29 segundos adentro. En las curvas más rápidas la carga lateral anda entre 1,4 y 1,5 g. Y el GPS muestra 37 metros de desnivel en una vuelta de cerca de 1,5 km.

Es una vuelta, de un archivo que ya había grabado para un video. No agregué ningún sensor. No compré un logger. Solo leí lo que ya estaba ahí.

## El punto

Los tiempos de vuelta fueron la primera pregunta que le hice a mis videos. No deberían ser la última.

Si grabas cualquier cosa con una GoPro (un día de pista, una salida en bici, un trekking, una bajada en esquí), los datos están en tus archivos ahora mismo. [GPMF Studio](/gpmf-studio-site/) es como leo los míos.

**La cámara lo estaba grabando todo. La mayoría simplemente nunca miró.**
