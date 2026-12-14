---
title: "Tiempos de Vuelta Desde una GoPro: Sin Transponder"
date: "14 de diciembre de 2026"
readtime: "5 min de lectura"
type: essay
tags: [Ingeniería, Automovilismo, Código Abierto]
excerpt: "Escribí un pequeño script open source que saca los tiempos de vuelta del track GPS escondido en los archivos de la GoPro MAX. Comparado con una planilla de cronometraje real, la mayoría de las vueltas calzan con unas pocas centésimas de diferencia."
---

En un día de pista la cámara nunca para. Aprieto grabar en mi GoPro MAX 2 antes de la primera manga y sigue corriendo: la grilla, las vueltas, la caminata de vuelta a los pits, la espera, la siguiente manga. Al final del día tengo un montón de archivos de capítulos y una sola pregunta. ¿Qué tan rápido fui, vuelta por vuelta?

El video ya lo sabe. Cada archivo original de GoPro trae un track GPS, con muchas muestras por segundo, guardado en un stream de metadatos llamado GPMF. Simplemente no se ve en el video.

Así que diseñé un script para extraer los datos. Se llama [gopro-laptimes](https://github.com/felipecabargas/gopro-laptimes), es open source, y convierte una carpeta de archivos `.360` en tiempos de vuelta por manga, la mejor vuelta y un CSV.

## Qué hace

Le indicas una carpeta. Agrupa los capítulos que pertenecen a la misma grabación, saca las muestras GPS con `exiftool` y divide el día en mangas y vueltas.

```
gopro-laptimes.py ~/Desktop/track-day --start-lat 55.687760 --start-lon 11.693634
```

Las coordenadas son la línea de partida y meta. Las buscas una vez por pista y las reutilizas. Sin ellas, el script intenta encontrar la línea solo, lo que funciona, pero con menos precisión.

El resultado es un listado de cada vuelta de cada manga, más archivos `.csv` y `.json` guardados junto al video.

## Lo difícil no es el GPS

Leer puntos GPS es fácil. Decidir qué significan es lo difícil.

Una vuelta es simple en teoría: dibujas un círculo chico alrededor de la línea de meta y cuentas cada vez que vuelves a entrar. En la práctica, un día de pista está lleno de cosas que parecen vueltas y no lo son.

- **Caminar de vuelta a los pits.** Si el pit lane pasa cerca de la línea, la cámara la "cruza" a pie. El script primero divide el día en mangas según la velocidad sostenida, así que caminar no cuenta.
- **La grilla.** Las partidas en karting son desordenadas. Avanzas, paras, te reubican, a veces te adelantas. El script busca el momento en que dejas la línea para siempre, no la primera vez que te mueves.
- **Errores del GPS.** Un mal punto puede teletransportarte cincuenta metros en una décima de segundo. Los puntos que implican una velocidad imposible se descartan, y el filtro se recupera si el mal punto aparece justo al inicio.
- **La última vuelta.** La entrada a pits suele pasar lejos de la línea, así que la última vuelta nunca se cierra. En vez de botarla, el script la guarda como vuelta estimada si su duración tiene sentido junto a las otras de esa manga.

Nada de esto es matemática sofisticada. Es una lista de formas en que los datos reales te mienten, y una regla para cada una.

## ¿Funciona de verdad?

Lo comparé con una planilla de cronometraje real con transponder. En las vueltas lejos de la partida, el script queda entre **0,01 y 0,03 segundos** de los tiempos oficiales.

La primera vuelta de cada manga es el punto débil. Se desvía uno o dos segundos, porque el momento en que el GPS dice que saliste de la grilla no va a coincidir con el instante exacto en que se activa el loop de cronometraje. Prefiero decirlo de entrada que esconderlo.

Esa precisión viene de un detalle chico. Las muestras GPS llegan a intervalos fijos, y casi nunca cruzas la línea justo en una muestra. Entonces el script interpola entre las dos muestras a cada lado del cruce. De ahí salen las centésimas.

## Lo que no puede hacer

Necesita cielo. Las pistas techadas y los árboles tupidos te dan huecos o datos sin sentido, y ningún filtro arregla datos que no existen.

También necesita los archivos originales, tal como salen de la cámara. Cuando exportas o editas un video en el reproductor de GoPro, el track GPS se pierde. Si corres el script sobre un archivo exportado, no encuentra nada.

Y el círculo alrededor de la línea tiene un solo tamaño para toda la pista. Si otra parte del trazado pasa cerca de la línea de meta, vas a ver tiempos que alternan entre cortos y largos. La solución es un círculo más chico, a costa de detectar peor la partida.

## Por qué lo hice

Me gusta saber dónde se me va el tiempo. Una planilla de cronometraje me da los números de la sesión que cubre. El script me da números desde el video que ya tengo, alineados con el video que igual voy a ver.

También es un buen ejemplo del tipo de herramienta que antes no valía la pena construir. Un problema de nicho, un solo usuario, un fin de semana peleando con casos borde. Lo escribí con Claude Code, y el tiempo se fue en la parte que importa: mirar datos reales, encontrar dónde mienten y escribir la regla.

Si corres con una GoPro MAX, pruébalo. Tiene licencia MIT y solo necesita Python y `exiftool`.

**Los datos estuvieron en el video todo el tiempo. Solo faltaba alguien que los leyera.**
