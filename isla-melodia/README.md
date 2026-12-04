# Isla Melodía

Juego educativo para el móvil, para niños de 8 a 12 años de cualquier país de habla hispana.

El Gato Silencio se ha llevado la música de la isla. Cada misterio es un cofre con candados: cada candado se abre respondiendo bien una pregunta. Con las notas ♪ que ganan, las niñas construyen su isla, y los instrumentos que colocan suenan en la fiesta mientras los animales bailan.

## Qué trae

- **Carrera de las Respuestas** (modo de acción): el personaje corre por la isla en perspectiva, cambia de carril, salta troncos, recoge notas y cruza la puerta con la respuesta correcta para ganar un turbo. 8 puertas por carrera, música con banda completa, controles táctiles, por deslizamiento y por teclado.
- **Retos entre amigos sin servidor**: cada carrera genera un código (`TIGRE-13KY-ZKC6F`) con la semilla de la pista, la puntuación y el animal. Quien lo escribe corre exactamente la misma pista e intenta superar la puntuación. Sin chat ni datos personales.
- **Efectos**: confeti, rachas de aciertos con nota extra, vibración, reacciones del personaje y transiciones entre pantallas.
- **Temporadas mensuales**: cada mes hay un evento (Carnaval, Día del Libro, Halloween, castañada, Navidad…) con 5 misterios propios, 2 piezas de ropa que solo se compran ese mes y un regalo exclusivo al completarlo. Decora la isla (nieve, hojas, pétalos…) y la pista de la carrera. Lo que se gana se queda para siempre y cada evento vuelve al año siguiente.
- **23 países de habla hispana**: el niño elige su país al empezar (se sugiere solo según el idioma del móvil). Cambia según el país:
  - cuándo empieza el curso y la edad para entrar a 1.º (curso calculado y ajustable),
  - cómo se llama el curso («5.º de Primaria», «5.º de primaria», «4.° básico», «grado 4.°», «4.º grado»…),
  - moneda, coma o punto decimal, separador de miles y signo de dividir (: o ÷),
  - palabras de España o de América (zumo/jugo, patata/papa, coche/carro, vosotros/ustedes…),
  - inglés británico (España) o americano (América), con su voz,
  - eventos del mes según el hemisferio (en el sur, enero es verano y el curso empieza en marzo).
  Las reglas de edad son las más comunes de cada país y pueden variar por región o colegio.
- **Ciencias en español o en inglés**: casilla «Ciencias en inglés» para colegios bilingües; si no, las 68 preguntas de Ciencias Naturales salen en español.
- **Ilustraciones 3D**: todos los personajes y objetos usan Fluent Emoji 3D de Microsoft (licencia MIT, ver `static/fe/LICENSE.txt`), guardadas dentro del juego para que funcione sin internet y se vea igual en todos los móviles. Para regenerarlas: `tools/fluent_assets.py`.
- **5 zonas y 50 casos**: Matemáticas, Lengua, English, Science (en inglés, como en el cole) y el Gran Escenario (de todo).
- **Matemáticas generadas**: nunca se repiten. División con «:», euros, romanos, fracciones, decimales, porcentajes…
- **Sabe el curso solo**: al abrirla por primera vez pregunta el nombre y la fecha de nacimiento. Calcula el curso con el sistema español (por año de nacimiento, cambia en septiembre), permite ajustarlo y lo sube cada septiembre. La dificultad también sube a partir del caso 6.
- **Cumpleaños**: ese día felicita, toca «Cumpleaños feliz» y regala una tarta para la isla.
- **Cada instalación es independiente**: un solo perfil por móvil, sin cuentas y sin internet. Nadie ve a otros jugadores; los datos no salen del dispositivo.
- **Personaje propio**: el niño elige su animal (12) y lo viste con lo que gana: cabeza, cara, mano y aura. Sube de rango con los casos resueltos (Aprendiz → Detective → Detective estrella → Gran detective → Leyenda del Baile); cada rango enseña un baile nuevo y algunos traen premio. El personaje aparece en el mapa, los casos, la isla y la fiesta.
- **Repaso del búho**: lo que fallan vuelve 1, 3 y 7 días después (repaso espaciado).
- **Voz en inglés británico** (🔊) y preguntas de *listening*.
- **Juego de baile** (copiar la secuencia), con un tope de notas por día.
- **Puerta parental**: para crear o recuperar el PIN hay que resolver una operación escrita con palabras («ochenta y cuatro por nueve, más once»). Tres fallos bloquean un minuto, también si se recarga la app.
- **Zona de padres con PIN**: progreso por materia, temas para reforzar, límite de minutos al día, copia de seguridad.
- **Funciona sin internet** una vez instalada (PWA).

## Estructura

- `src/`: código fuente (`content.js` = preguntas, `game.js` = juego, `runner.js` = carrera, `styles.css`, `index.html`).
- `static/`: service worker, manifest, iconos e ilustraciones (`fe/`).
- `tools/fluent_assets.py`: toma del paquete de Fluent Emoji solo las ilustraciones que usa el juego.
- `build.py`: genera `dist/` (la web instalable) y `artifact.html` (vista previa).

```bash
npm install        # una vez: instala esbuild (adapta el juego a Chrome 70+)
python3 build.py
```

La construcción traduce el código a una versión que entienden los móviles con Chrome 70 o posterior (por ejemplo, Android 9 sin actualizar) y añade colores alternativos para los navegadores que no conocen `color-mix()`.

## Publicarla

`dist/` es una web estática. Con Netlify basta con conectar este repositorio (ya hay un `netlify.toml`) o arrastrar la carpeta `dist/` a Netlify Drop. En el móvil: abrir la dirección con wifi y elegir «Añadir a pantalla de inicio» / «Instalar aplicación».
