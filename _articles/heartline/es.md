---
title: "heartline: Frecuencia Cardíaca en Mis Videos On-Board"
date: "16 de diciembre de 2026"
readtime: "1 min de lectura"
type: note
tags: [Ingeniería, Automovilismo, Código Abierto]
excerpt: "Una herramienta pequeña de código abierto que junta la frecuencia cardíaca de un reloj con el GPS de una GoPro, para que un video muestre ambos."
---

Quería mejores clips para TikTok para mostrarle a mi familia y amigos: velocidad y frecuencia cardíaca en pantalla al mismo tiempo.

<figure class="clip">
<video src="/images/heartline-demo.mp4" poster="/images/heartline-demo.jpg" autoplay muted loop playsinline preload="metadata" width="540" height="676"></video>
<figcaption>F4 en Nürburgring. Velocidad desde la GoPro, frecuencia cardíaca desde mi Fitbit.</figcaption>
</figure>

La GoPro tiene el GPS. El Fitbit tiene la frecuencia cardíaca. Las herramientas de overlay leen un archivo a la vez. [heartline](https://github.com/felipecabargas/heartline) junta ambos en un solo GPX, con frecuencia cardíaca y velocidad en cada punto.

```
heartline track.gpx heart.tcx -o merged.gpx
```

Sincroniza los dos relojes, suaviza la frecuencia cardíaca entre lecturas y deja vacíos los huecos en vez de inventar datos. También hay un script experimental que arma el overlay dentro de DaVinci Resolve, incluida la versión gratuita.

Código abierto, MIT. [Descárgalo en GitHub](https://github.com/felipecabargas/heartline).
