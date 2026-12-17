---
title: "Qué Hacía mi Corazón a 176 km/h"
date: "16 de diciembre de 2026"
readtime: "4 min de lectura"
type: note
tags: [Ingeniería, Automovilismo, Código Abierto]
excerpt: "Mi GoPro sabe qué tan rápido fui. Mi reloj sabe qué tan fuerte latía mi corazón. heartline junta ambos en un archivo, para que un video los muestre juntos."
---

En Nürburgring en octubre, mi corazón promedió 136 lpm en las partes lentas de la vuelta. Sobre 100 km/h promedió 148. El máximo fue 163.

Lo sé porque dos archivos por fin se pusieron de acuerdo en qué hora era.

<figure class="clip">
<video src="/images/heartline-demo.mp4" poster="/images/heartline-demo.jpg" autoplay muted loop playsinline preload="metadata" width="540" height="676"></video>
<figcaption>F4 en Nürburgring, octubre de 2026. Velocidad y mapa de la pista desde el GPS de la GoPro, frecuencia cardíaca desde mi Fitbit.</figcaption>
</figure>

## Dos aparatos, dos archivos

Mi GoPro graba GPS. Mi Fitbit graba frecuencia cardíaca. Ninguno sabe que el otro existe.

Las herramientas de overlay quieren un solo archivo. La mayoría lee una sola fuente de datos, así que eliges: velocidad y mapa de la pista, o frecuencia cardíaca. No ambas. Para un video de carreras es justo la elección equivocada. Lo interesante es ver las dos juntas, el corazón subiendo a la par de la velocidad.

Así que escribí [heartline](https://github.com/felipecabargas/heartline). Le das el track GPS y la exportación de frecuencia cardíaca, y te devuelve un GPX con frecuencia cardíaca y velocidad en cada punto.

```
heartline track.gpx heart.tcx -o merged.gpx
```

Un solo archivo de Python, nada que instalar aparte de Python. Es de código abierto, con licencia MIT.

## Las partes aburridas que importan

Juntar dos archivos suena trivial. Casi lo es, salvo por tres cosas.

**Los relojes no coinciden.** La hora del GPS de la GoPro está en UTC. El Fitbit exporta hora local con un desfase. heartline pone ambos en el mismo reloj, y si tu reloj se desfasó, puedes moverlo unos segundos.

**Los relojes no miden cada segundo.** La frecuencia cardíaca llega cada pocos segundos, el GPS diez veces por segundo. Entre dos lecturas, heartline rellena el espacio de forma suave, así el número en pantalla cambia como un corazón real en vez de saltar.

**Los datos que faltan siguen faltando.** Partí el reloj cinco minutos después de la cámara. Esos cinco minutos no tienen frecuencia cardíaca en el archivo combinado, y lo mismo pasa con cualquier hueco de más de diez segundos. Nada es inventado. En la sesión de Nürburgring, 7.788 de 10.486 puntos GPS recibieron frecuencia cardíaca, y cada uno es real.

## Llevarlo a un video

El archivo combinado funciona con las herramientas de overlay que la gente ya usa, como Telemetry Overlay y OVRLEY, y se puede subir a Strava o Garmin Connect si solo quieres el gráfico.

Yo edito en DaVinci Resolve, así que también escribí un script para eso. Lee el archivo combinado y arma el overlay directo en Resolve: un corazón rojo que late a tu frecuencia cardíaca real, el número y un BPM chico, el mismo diseño de mis reels. Funciona en la versión gratuita y corre con lo que Resolve ya trae, así que no hay nada más que instalar. Todavía es experimental, así que espera algunos detalles.

Igual necesitas el track GPS como GPX. Si está en tu GoPro, [GPMF Studio](/gpmf-studio-site/) lo exporta, que es como empezó todo esto: primero los [tiempos de vuelta](/articles/gopro-laptimes?lang=es), después [todo lo demás que hay en el archivo](/articles/whats-hiding-in-your-gopro?lang=es), y ahora lo que estaba grabando mi muñeca.

**Los dos aparatos estuvieron grabando todo el tiempo. Solo que no se hablaban.**
