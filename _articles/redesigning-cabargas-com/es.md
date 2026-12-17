---
title: "Dos Hemisferios: Rediseñando Este Sitio"
date: "14 de diciembre de 2026"
readtime: "4 min de lectura"
type: essay
tags: [Ingeniería, Diseño, Web]
excerpt: "Este sitio era una página blanca con una lista de links. Ahora tiene una aurora, dos relojes y las estrellas reales sobre Copenhague y Santiago. Sigue siendo HTML simple, y sigue siendo rápido."
---

Hasta esta semana, cabargas.com era una página blanca con una columna de links. Fuente del sistema, 680 píxeles de ancho, nada en movimiento. Cargaba rápido y no decía casi nada de quién escribía.

Eso estaba bien para un puñado de ensayos. Ahora hay más de diez, más proyectos que de verdad quiero que la gente vea, y una lista plana hacía que todo pareciera un detalle de último minuto.

## La idea: dos hemisferios

Divido mi vida entre Copenhague y Santiago. Un cielo tiene las auroras boreales, el otro las australes. Ese se volvió todo el concepto.

La página de inicio abre con una aurora, con un reloj para cada ciudad, porque así es mi día. Siempre hay alguien durmiendo.

La aurora partió como un proyecto paralelo. Vi un degradado animado con grano en Threads y quise saber si podía rehacerlo sin una librería. Pude. Se convirtió en una pieza pequeña y reutilizable que también le da a cada artículo su propio encabezado, un degradado por tema.

## Un cielo real

Esta es la parte que más me gusta. Cada cielo tiene sus propias estrellas, y son reales.

Elige boreal y ves a Polaris y la Osa Mayor. Elige austral y ves la Cruz del Sur ([como en mi casco de karting](/images/karting-helmet.jpg)) y los dos punteros, Alfa y Beta Centauri, con las Nubes de Magallanes como manchas tenues. No son decoración puesta en cualquier parte. La página calcula el tiempo sidéreo en Copenhague o Santiago y gira cada constelación a donde está en ese cielo ahora mismo. Vuelve en seis horas y la Osa Mayor se habrá movido.

En tu primera visita ves el cielo de tu propio hemisferio, según tu zona horaria. Entra desde Chile y verás la Cruz.

La aurora recibió el mismo trato. Mi primera versión se veía bien de lejos, pero los bordes eran irregulares y los rayos parecían bloques. Así que investigué cómo se forman las auroras reales y usé eso para pedirle a Claude que la rehiciera con las matemáticas correctas. Ahora cuelga como la de verdad: una cortina larga, un borde inferior marcado y una luz que se desvanece hacia arriba.

## Rápido es una función

Nada de esto podía hacer lento el sitio. Un sitio personal que tarda tres segundos en mostrar un titular es peor que uno simple. Así que hay algunas reglas:

- **Sin framework.** Todo el JavaScript de la página de inicio pesa unos 25 KB sin comprimir, más de la mitad es el shader.
- **El shader tiene un límite.** Nunca renderiza sobre 1,5× de densidad de píxeles, ni siquiera en una pantalla retina. Con ese grano nadie nota la diferencia.
- **Las estrellas no se animan.** Se dibujan una vez como un SVG pequeño y se reorientan una vez por minuto. Sin loop de animación, nada que el navegador tenga que repintar a 60 cuadros por segundo.

También hay un modo claro para leer (esquina superior derecha), y el movimiento respeta la configuración de movimiento reducido de tu sistema.

## Lo que saqué

Un rediseño es más que nada borrar. El sitio antiguo tenía una barra "Now", una franja de estado sobre lo que estaba haciendo esa semana. Envejeció mal y nadie la necesita en una página de inicio. Fuera.

Mucho del diseño web de hoy tiene las mismas huellas: las mismas manchas de degradado, los mismos rótulos de tres palabras, las mismas tarjetas redondeadas con un emoji en la esquina. No están mal. Son simplemente lo que sale cuando nadie tomó una decisión. Así que anoté las señales que pude reconocer y las convertí en una lista de chequeo que reviso antes de publicar cualquier cambio.

Después aprendí la otra mitad de la lección. Pasé la lista sobre el diseño nuevo y "arregló" cosas que había elegido a propósito. Cambió la fuente de mis titulares, aclaró el tema y aplanó las tarjetas de proyectos en filas. Todo era técnicamente menos "con cara de IA". Todo era peor. Lo revertí.

**Una lista de chequeo no sabe lo que quisiste decir.**

## Lo demás

Los artículos ahora pueden llevar piezas interactivas, como el reproductor de vueltas en mi [ensayo sobre la GoPro](/articles/whats-hiding-in-your-gopro?lang=es), que repite una vuelta real en Nürburgring a partir de datos GPS. Los [proyectos](/projects?lang=es) tienen sus propias tarjetas, con la telemetría de karting y GPMF Studio junto a las herramientas de IA. Todo sigue funcionando en inglés y español.
