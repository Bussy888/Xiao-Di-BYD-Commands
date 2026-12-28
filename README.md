# Xiao-Di-BYD-Commands

### Xiao Di · Tu copiloto en mandarín

PWA mobile-first independiente para practicar y reproducir comandos de voz de BYD con DiLink en chino. React, Vite, Tailwind CSS y lucide-react. Sin backend ni claves de API.

## Iniciar

Requiere Node.js 22 y npm. Las dependencias ya están instaladas en este workspace.

```powershell
cd C:\Users\enchu\Desktop\IDEAS\byd-xiao-di
npm install
npm run dev
```

Abre la URL que muestra Vite. Para la versión instalable y la caché sin conexión:

```powershell
npm run build
npm run preview
```

El directorio `dist/` se puede publicar en cualquier hosting estático con HTTPS, incluso en un subdirectorio. `base: './'` y las rutas del manifest/service worker son relativas. La configuración usa el cargador `runner` y un resolvedor de dependencias de desarrollo a través de Node (`scripts/workspace-deps.js`) para funcionar con las restricciones del workspace de Windows.

## Funciones

- Catálogo completo de **66 comandos** en siete categorías, con caracteres chinos, pinyin con tonos, aproximación fonética española y sinónimos.
- Búsqueda instantánea en español, chino, pinyin y etiquetas; ignora tildes.
- Iconos específicos para los 66 comandos, con indicadores para abrir/cerrar, encender/apagar y subir/bajar.
- **Vista rápida**: muestra solo el icono, la acción en español y el botón para reproducir. Se puede alternar con la vista completa, funciona en el catálogo, favoritos y modo conducción, y recuerda la preferencia en este dispositivo. Para editar favoritos, vuelve a la vista completa.
- **Navegación para el uso diario**: barra inferior con Comandos, Favoritos, Practicar y Ajustes. La cabecera es compacta y el audio sigue a mano al desplazarse. En Ajustes puedes poner la reproducción a la izquierda (piloto) o a la derecha (copiloto) en la Vista rápida del celular.
- **Favoritos ordenables**: en Favoritos → Ordenar usa las flechas grandes para moverlos. El orden se guarda por vehículo y se respeta en los accesos grandes.
- **Pantalla de inicio elegible**: Ajustes → Pantalla de inicio permite abrir en Todos los comandos, Mis favoritos, Vista rápida o Accesos grandes. Se aplica al siguiente arranque; Ir a mi pantalla de inicio permite probarlo al instante.
- **Respaldo local**: descarga un JSON con los cuatro perfiles, favoritos en su orden, equipamiento, pruebas, temperaturas y preferencias. Restaurar valida el archivo y muestra una vista previa; nada se reemplaza hasta tocar Restaurar esta copia. No necesita una cuenta ni sube el archivo a un servidor.
- **Resultados personales**: desde la vista completa, toca Sin probar y registra Sí, funcionó / No funcionó, con una nota opcional. Se guarda por vehículo y comando, con fecha. Mis pruebas permite filtrar el catálogo. No se interpreta como compatibilidad certificada ni como confirmación automática del vehículo.
- **Temperatura ajustable**: el acceso Temperatura permite elegir entre 16 y 30 °C, reproducir la frase y guardarla en favoritos. La selección se recuerda por modelo. Las frases de 20 y 22 grados reutilizan los comandos originales para evitar duplicados. El rango es el de la guía y no certifica los límites del auto.
- **Práctica de pronunciación**: desde Practicar o Aprender en una tarjeta, elige una frase, 1–3 repeticiones, pausas de 3/5/8 segundos y voz lenta o normal. Escucha y repite sin grabar tu voz. No antepone la activación. Detener, cerrar, cambiar frase/opciones, cambiar comando o abandonar la pestaña cancela las repeticiones pendientes.
- Cuatro perfiles: **Yuan Up, Dolphin Fashion Edition, Yuan Pro y Dolphin Mini**. Favoritos y equipamiento se guardan por perfil en `localStorage`.
- Todos los comandos están visibles inicialmente. El propietario puede marcar equipamiento opcional y activar el filtro correspondiente; no se presupone compatibilidad por nombre comercial.
- Voz solicitada en `zh-CN`, detección de variantes Android como `zh_CN_#Hans`, `zh-Hans-CN` y `cmn-Hans-CN`, velocidades 1.0 y 0.75, parada global y animación de la tarjeta activa.
- **Voz y diagnóstico**: vuelve a detectar al regresar de Ajustes, permite seleccionar una voz o dejar que el sistema elija mandarín, ofrece una prueba y muestra la lista que informa el navegador. Una lista vacía no bloquea el audio ni se interpreta como prueba de que falte instalar el paquete.
- Activación opcional `你好，小迪`, seguida de una pausa cancelable de **1200 ms después de terminar el saludo**. Seleccionar otro comando, detener, cambiar controles/perfil o abandonar la pestaña cancela el audio pendiente. El saludo por sí solo no duplica la activación.
- Modo conducción con favoritos y botones de al menos 78 px. Botones normales de reproducción de al menos 48 px.
- Instalación Android/iOS: manifest, iconos PNG 192/512, icono maskable, icono Apple y metadatos. Botón de instalación nativo cuando el navegador lo ofrece; instrucciones cuando no está disponible.
- Service worker de producción: precarga HTML, JS/CSS con hash, manifest e iconos. El catálogo se puede buscar y consultar sin conexión tras la primera carga completa.
- Sin fuentes externas, imágenes remotas, analítica ni acceso al micrófono. SVG decorativo de vehículo ilustrativo, no una representación exacta de cada modelo.

## Archivos principales

```text
src/
  data/commands.js          Catálogo, categorías, modelos, equipamiento y búsqueda
  hooks/useSpeech.js       Síntesis, cancelación y temporizadores
  hooks/useStoredState.js  Persistencia tolerante a almacenamiento no disponible
  hooks/useLibrary.js      Preferencias y perfiles, favoritos ordenados y resultados
  data/library.js          Validación de respaldos y acceso a comandos personalizados
  data/temperature.js      Frases de temperatura y pronunciación
  components/             Tarjetas, iconos, ilustración y controles de audio
  App.jsx                 Biblioteca, perfiles, favoritos, conducción y diálogos
  index.css               Tailwind y diseño adaptable
public/
  manifest.json
  sw.js
  icon.svg
  icons/                  PNG instalables
tests/app.spec.js          Pruebas de navegador
tests/daily-use.spec.js    Recorridos de las seis mejoras de uso diario
scripts/create-icons.ps1   Regenera los iconos PNG en Windows
```

## Verificación

```powershell
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Si Chrome ya está instalado y se quiere usar para las pruebas:

```powershell
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe'
npm run test:e2e
```

Verificación de esta versión: compilación de producción, **42 pruebas unitarias y 14 pruebas de navegador**. Además del catálogo, audio y PWA, cubren orden persistente de favoritos, preferencias de inicio y lado de los botones, temperaturas personalizadas por modelo, resultados personales, descarga y restauración confirmada de un respaldo, rechazo de archivos inválidos, pausas de práctica y cancelación al cerrar o cambiar de comando. Las pruebas de voz usan un motor simulado; se requiere una comprobación física en el teléfono y el vehículo. Se verifica el diseño a 320, 390, 768, 1024 y 1440 px. Capturas en `test-results/` (no incluidas en Git).

## Uso en un celular

Publica `dist/` en HTTPS y abre esa dirección desde el teléfono. Instala desde Chrome en Android o Compartir → Añadir a pantalla de inicio en Safari/iOS. `localhost` funciona como contexto seguro en la computadora; una dirección IP local por HTTP no habilita necesariamente el service worker o la instalación en el celular.

Descarga una voz **chino, China continental (`zh-CN`)** desde los ajustes del motor de texto a voz que tengas seleccionado. Si el aviso sigue apareciendo, abre **Voz** (icono de auriculares junto al equipamiento) o **Revisar voz**, toca **Volver a detectar** y **Probar voz**. Puedes seleccionar **Dejar que el teléfono elija (mandarín)** para solicitar `zh-CN` sin fijar una voz de la lista. El aviso no demuestra que el paquete esté ausente: la lista del navegador puede estar incompleta o no indicar qué voces están descargadas. Las voces locales pueden funcionar sin internet; las remotas dependen de la red. La reproducción real y la aceptación por el vehículo requieren una prueba física; las pruebas automáticas simulan la voz y no certifican esa integración.

La prueba informa los errores del motor. Si termina, pide comprobar el sonido: la app no puede verificar que se haya escuchado mandarín por el altavoz. La selección automática prioriza voces de China continental y no sustituye una voz de Hong Kong o cantonés.

Referencias de la implementación de voz: [MDN: getVoices](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices), [MDN: selección de voz por idioma cuando voice no está fijada](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/voice) y [variaciones de Web Speech en Android documentadas por Readium](https://readium.org/speech/docs/WebSpeech.html).

La app reproduce frases por el altavoz del teléfono: no se conecta al auto, no recibe confirmación de ejecución y no incorpora reconocimiento de voz. Comprueba el volumen y la salida Bluetooth. Configura los favoritos y utiliza la pantalla con el vehículo detenido.

## Compatibilidad y referencias

El texto y las aproximaciones fonéticas de los 66 comandos corresponden al catálogo solicitado. La fonética española es orientativa; no representa con precisión los tonos del mandarín.

Los nombres comerciales y las funciones varían por mercado, año, firmware y equipamiento. Los perfiles no certifican soporte de cada comando, y no ocultan de manera automática funciones basándose en un modelo. Los manuales de exportación no confirman el comportamiento de una unidad China.

- [Manual oficial BYD Yuan Pro, Colombia](https://www.byd.com/content/dam/byd-site/co/support/new-owners-manual/YUANPRO-MANUAL-DE-USUARIO-CO.pdf).
- [Presentación oficial Dolphin Mini, Chile](https://www.byd.com/us/news-list/BYD-Debuts-the-DOLPHIN-MINI-in-Chile), que describe un asistente de exportación con activación “Hi, BYD”.

Guía independiente, sin afiliación con BYD.

## Mantenimiento

Incrementa la versión `CACHE` de `public/sw.js` cuando publiques cambios. El nuevo worker espera a que se cierren las pestañas antiguas, y al activarse elimina solo cachés con prefijo `xiaodi-` de versiones anteriores. El usuario conserva favoritos/equipamiento al actualizar.

La instalación inicial de npm informó **5 avisos de vulnerabilidad (1 moderado, 2 altos y 2 críticos)**. Se intentó consultar el detalle y actualizar las herramientas, pero las restricciones de red del entorno impidieron consultar el registro de npm. No se ha podido atribuir ni resolver esos avisos. Antes de publicar, ejecuta `npm audit` en un entorno con acceso al registro y actualiza las dependencias afectadas; vuelve a ejecutar las pruebas. La compilación estática no ejecuta Vite ni Vitest en el servidor de producción.
