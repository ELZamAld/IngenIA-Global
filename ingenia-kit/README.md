# Ingenia Kit

Caja de herramientas con 22 herramientas, todas incluidas, sin anuncios y sin cuentas. Se distribuye de dos formas con el mismo código:

- **Web (PWA)** en `web/`: se publica en Netlify y se instala desde el navegador.
- **App Android** en `android/` (Capacitor): un módulo nativo propio da acceso directo a los sensores, así que todas las herramientas funcionan sin configurar nada.

| Categoría | Herramientas |
|---|---|
| Medición | Regla (cm/in, calibrable con tarjeta), Nivel (superficie y canto), Transportador (táctil o con cámara), Distancia y altura, Brújula + GPS, Inclinómetro |
| Sensores | Sonómetro (calibrable, gráfico, exporta CSV), Vibrómetro (escala de Mercalli), Detector de metales, Luxómetro |
| Óptica | Linterna (continua, estrobo, SOS, luz de pantalla), Lupa, Espejo con aro de luz, Escáner QR y códigos de barras |
| Color | Cuentagotas (cámara o foto), Carta RAL (Classic 215 y Design System+ 1.825), NCS (notación a color y RAL más cercano), Mis colores (guardar, importar .ase/.csv/.json, exportar CSV) |
| Utilidades | Conversor (12 categorías), Calculadora científica, Cronómetro y temporizador, Contadores |

## Qué funciona en cada plataforma

| Función | App Android | Chrome Android (web) | iPhone (web) |
|---|---|---|---|
| Detector de metales | ✅ nativo | con `chrome://flags` → Generic Sensor Extra Classes | ❌ (Safari no lo permite) |
| Luxómetro en lux | ✅ nativo | con el mismo flag; si no, brillo con cámara | brillo con cámara |
| Flash | ✅ nativo | ✅ | luz de pantalla |
| Escáner QR/códigos | ✅ (ZXing) | ✅ | ✅ (ZXing) |
| Exportar CSV | compartir nativo | descarga | descarga |
| Resto de herramientas | ✅ | ✅ | ✅ |

## Publicar en Netlify
**Opción A, arrastrar la carpeta:** entra a https://app.netlify.com/drop y arrastra la carpeta `web/` (o el zip con su contenido). Los encabezados están en `web/_headers`.

**Opción B, conectado a Git:** en Netlify elige *Add new site → Import from Git*, este repositorio y la rama. Usa **Base directory = `ingenia-kit`**; el resto lo toma de `ingenia-kit/netlify.toml` (publica `web`, sin comando de build). El `netlify.toml` de la raíz sigue publicando Isla Melodía, así que son dos sitios separados.

En Ajustes, el sitio ofrece descargar el APK desde `web/descargas/ingenia-kit.apk`.

## Compilar la app Android
Requisitos: JDK 21 y el SDK de Android (plataforma 35).
```
cd ingenia-kit
npm install
npx cap sync android
cd android && ./gradlew assembleDebug      # APK en app/build/outputs/apk/debug/
```
Después de cambiar algo en `web/`, ejecuta `npx cap sync android` y vuelve a compilar.

El APK incluido está firmado con la **clave de depuración**: sirve para instalarlo directamente en el teléfono (hay que permitir "orígenes desconocidos"). Para Google Play hay que generar una clave propia (`keytool`) y compilar `./gradlew bundleRelease` con esa firma. Esa clave no se sube al repositorio.

El módulo nativo está en `android/app/src/main/java/com/ingenia/kit/IngeniaNativePlugin.java` (magnetómetro, sensor de luz, flash, pantalla encendida y compartir archivos).

## Color: fuentes y límites
- **RAL:** valores RGB aproximados del paquete `ral-colors` (MIT), basado en la lista pública de Wikipedia. Los nombres de RAL Classic están traducidos al español. RAL es marca de RAL gGmbH.
- **NCS:** conversión aproximada a pantalla basada en el algoritmo de `ncs-color` (MIT). La notación NCS más cercana a un color se busca entre unas 7.000 combinaciones. NCS es marca de NCS Colour AB.
- **Equivalencias:** se calculan con la diferencia de color CIEDE2000 (ΔE).
- **PANTONE:** no se incluye. La biblioteca PANTONE® es de pago y su licencia no permite redistribuirla. Quien tenga Pantone Connect puede exportar sus paletas como .ase e importarlas en Mis colores.
- La cámara y la pantalla alteran el color. Para pedir pintura, confirma siempre con la carta física.

## Diseño
Cada categoría usa un color de señalización RAL real (1003, 6032, 4008, 3020, 5005) sobre una base grafito (RAL 7016/7021). La tipografía es Archivo (OFL), con ancho variable e incluida en `web/fonts/`.
