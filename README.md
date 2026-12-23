# Prueba técnica QA - Farmatodo

Resolución de los puntos 1 y 4 de la prueba de Ingeniero de Calidad.
Los puntos 2 y 3 (reportes) están en la carpeta `docs/`.

## Requisitos

- Node.js (lo desarrollé y probé con la versión 26.14.0)

## Instalación

    git clone https://github.com/Juan-q18/farmatodo-qa-challenge.git
    cd farmatodo-qa-challenge
    npm install
    npx playwright install

El último comando descarga los navegadores que usa Playwright.

## Punto 1 - Suite de pruebas sobre wordcounter.net

Usé Playwright con TypeScript. La suite valida el conteo de palabras,
el conteo de caracteres y las 3 palabras más repetidas de Keyword Density.

Para correrla en los tres navegadores (Chromium, Firefox y WebKit):

    npm test

Solo en Chromium, que es más rápido:

    npm run test:chromium

Al terminar se genera un reporte HTML con los escenarios ejecutados,
cuántos pasaron, cuántos fallaron y el detalle del error, con una captura
de la página en los que fallan. Para abrirlo:

    npm run report

### Cómo está organizado

- `pages/WordCounterPage.ts`: Page Object con los locators y las acciones
  sobre el sitio (escribir texto, leer los contadores y el top de Keyword Density).
- `tests/`: un archivo por cada cosa que se valida (palabras, caracteres y Keyword Density).

Como los contadores del sitio se actualizan un instante después de escribir,
las validaciones usan `expect.poll`, que reintenta hasta obtener el valor
esperado. Así se evitan tests inestables.

El sitio es real y tiene publicidad, así que a veces tarda en cargar y
no llega a procesar el texto a tiempo. Por eso cada test que falla se reintenta
una vez: si pasa en el reintento, el reporte lo marca como "flaky". Los defectos
reales fallan también en el reintento, así que siguen apareciendo como fallados.

### Tests que fallan

Dos tests fallan a propósito porque exponen defectos reales del sitio. Como la
suite corre en 3 navegadores, `npm test` muestra 6 tests fallados de 39
(los mismos 2 en cada navegador):

- **cuenta un emoji como un solo carácter**: el sitio cuenta el emoji como 2 caracteres.
- **no excluye palabras en español que no son comunes**: la palabra "luna"
  se trata como palabra común y no aparece en Keyword Density.

Están detallados en el reporte de fallas (`docs/reporte-fallas.md`).

## Punto 4 - Contador de frecuencia de palabras

Lee un archivo de texto, cuenta palabras y caracteres, y muestra cada palabra
con su frecuencia, ordenadas de mayor a menor (en caso de empate, alfabéticamente).

    npm run word-frequency

Corre el programa con `sample.txt`, que tiene el texto de ejemplo de la consigna.
La salida coincide con la esperada. Para analizar otro archivo:

    npx tsx word-frequency/wordFrequency.ts ruta/al/archivo.txt

Criterios que tomé:

- Una palabra es una secuencia de letras o números. Se permite un guion
  o apóstrofo en el medio (`e-commerce`, `don't`). La puntuación no forma parte de la palabra.
- No distingue mayúsculas: "Farmatodo" y "farmatodo" son la misma palabra.
- Los caracteres incluyen espacios pero no saltos de línea. Un emoji cuenta como 1.

### Complejidad

Siendo n la cantidad de caracteres del texto y k la cantidad de palabras distintas:

- El texto se recorre una vez para contar los caracteres y separar las palabras: O(n).
- Para contar las repeticiones se usa un Map, donde buscar y actualizar una
  palabra es inmediato, así que contar todas también es O(n).
- Al final se ordenan solo las palabras distintas: O(k log k).

En total, O(n + k log k). Como en un texto real las palabras distintas son
muchas menos que el total, en la práctica el costo crece de forma casi lineal
con el tamaño del texto. En memoria es O(n), porque se guarda la lista de palabras.

## Supuestos

- Se usa la configuración por defecto del sitio. Con esa configuración,
  Keyword Density excluye palabras comunes en inglés (the, and, don't, etc.),
  por eso hay un test que lo valida.
- En los textos de prueba del top 3 evité empates, porque el sitio no define
  en qué orden muestra dos palabras con la misma cantidad.
- Un emoji cuenta como 1 carácter, incluso los compuestos (como 👍🏽 o 👨‍👩‍👧). Para eso
  uso `Intl.Segmenter`, que cuenta los caracteres como los ve el usuario.
- Los tests corren contra el sitio real, que es de terceros. Si cambia su
  estructura o su comportamiento, algunos tests pueden dejar de pasar.
- Los puntos 1 y 4 están en el mismo repositorio, en carpetas separadas.