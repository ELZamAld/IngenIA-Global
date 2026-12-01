# Isla Melodía

Juego educativo para el móvil, pensado para 3.º y 5.º de Primaria en un colegio bilingüe de España.

El Gato Silencio se ha llevado la música de la isla. Cada misterio es un cofre con candados: cada candado se abre respondiendo bien una pregunta. Con las notas ♪ que ganan, las niñas construyen su isla, y los instrumentos que colocan suenan en la fiesta mientras los animales bailan.

## Qué trae

- **5 zonas y 50 casos**: Matemáticas, Lengua, English, Science (en inglés, como en el cole) y el Gran Escenario (de todo).
- **Matemáticas generadas**: nunca se repiten. División con «:», euros, romanos, fracciones, decimales, porcentajes…
- **Se adapta al curso** de cada jugadora y sube la dificultad a partir del caso 6.
- **Repaso del búho**: lo que fallan vuelve 1, 3 y 7 días después (repaso espaciado).
- **Voz en inglés británico** (🔊) y preguntas de *listening*.
- **Juego de baile** (copiar la secuencia), con un tope de notas por día.
- **Zona de papá con PIN**: progreso por materia, temas para reforzar, límite de minutos al día, copia de seguridad.
- **Funciona sin internet** una vez instalada (PWA).

## Estructura

- `src/`: código fuente (`content.js` = preguntas, `game.js` = juego, `styles.css`, `index.html`).
- `static/`: service worker, manifest e iconos.
- `build.py`: genera `dist/` (la web instalable) y `artifact.html` (vista previa).

```bash
python3 build.py
```

## Publicarla

`dist/` es una web estática. Con Netlify basta con conectar este repositorio (ya hay un `netlify.toml`) o arrastrar la carpeta `dist/` a Netlify Drop. En el móvil: abrir la dirección con wifi y elegir «Añadir a pantalla de inicio» / «Instalar aplicación».
