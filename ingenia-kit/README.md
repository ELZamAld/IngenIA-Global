# Ingenia Kit

Caja de herramientas para el teléfono como PWA: funciona sin conexión, sin anuncios y sin cuentas. Todas las herramientas vienen incluidas.

| Categoría | Herramientas |
|---|---|
| Medición | Regla (cm/in, calibrable con tarjeta), Nivel (superficie y canto), Transportador (táctil o con cámara), Distancia y altura (trigonometría con cámara), Brújula + GPS, Inclinómetro |
| Sensores | Sonómetro (calibrable, gráfico, exporta CSV), Vibrómetro (escala de Mercalli), Detector de metales (magnetómetro con alarma), Luxómetro |
| Óptica | Linterna (continua, estrobo, SOS, luz de pantalla), Lupa (zoom, luz, congelar, filtros), Espejo con aro de luz, Escáner QR y códigos de barras con historial |
| Utilidades | Conversor (12 categorías), Calculadora científica, Cronómetro y temporizador, Contadores |

Otras funciones: favoritos, búsqueda, tema claro u oscuro, unidades métricas o imperiales, vibración y sonidos. Todo se guarda solo en el dispositivo.

## Límites de la plataforma web
- **Detector de metales y luxómetro en lux:** necesitan Chrome para Android con `chrome://flags/#enable-generic-sensor-extra-classes` activado. Sin eso, el luxómetro mide el brillo relativo con la cámara.
- **Linterna con flash:** funciona en Chrome para Android. En iPhone se usa la luz de pantalla.
- **Escáner QR:** funciona en Chrome y Edge para Android (`BarcodeDetector`).
- **Cámara y sensores:** requieren HTTPS.

## Probar localmente
```
cd ingenia-kit && python3 -m http.server 8000
```
Para publicarla en Netlify, cambiá `publish` en `netlify.toml` a `ingenia-kit`, o creá un sitio aparte que apunte a esta carpeta.
