# Prueba técnica QA - Farmatodo

Resolución de los puntos 1 y 4 de la prueba de Ingeniero de Calidad.
Los puntos 2 y 3 (reportes) están en la carpeta `docs/`.

## Requisitos

- Node.js (lo desarrollé y probé con la versión 26.14.0)

## Instalación

    git clone 
    cd farmatodo-qa-challenge
    npm install
    npx playwright install

El último comando descarga los navegadores que usa Playwright.

## Punto 1 - Suite de pruebas sobre wordcounter.net

Usé Playwright con TypeScript. La suite valida el conteo de palabras,
el conteo de caracteres y las 3 palabras más repetidas de Keyword Density.

Para correrla en los tres navegadores (Chromium, Firefox y WebKit):

    npx playwright test

Solo en Chromium, que es más rápido:

    npx playwright test --project=chromium

Al terminar se genera un reporte HTML con los escenarios ejecutados,
cuántos pasaron, cuántos fallaron y el detalle del error, con una captura
de la página en los que fallan. Para abrirlo:

    npx playwright show-report

### Cómo está organizado

- `pages/WordCounterPage.ts`: Page Object con los locators y las acciones
  sobre el sitio (escribir texto, leer los contadores y el top de Keyword Density).
- `tests/`: un archivo por cada cosa que se valida (palabras, caracteres y Keyword Density).

Como los contadores del sitio se actualizan un instante después de escribir,
las validaciones usan `expect.poll`, que reintenta hasta obtener el valor
esperado. Así se evitan tests inestables.

### Tests que fallan

Dos tests fallan a propósito porque exponen defectos reales del sitio:

- **cuenta un emoji como un solo carácter**: el sitio cuenta el emoji como 2 caracteres.
- **no excluye palabras en español que no son comunes**: la palabra "luna"
  se trata como palabra común y no aparece en Keyword Density.

Están detallados en el reporte de fallas (`docs/reporte-fallas.md`).

## Punto 4 - Contador de frecuencia de palabras

Lee un archivo de texto, cuenta palabras y caracteres, y muestra cada palabra
con su frecuencia, ordenadas de mayor a menor (en caso de empate, alfabéticamente).

    npx tsx word-frequency/wordFrequency.ts word-frequency/sample.txt

`sample.txt` tiene el texto de ejemplo de la consigna, y la salida coincide
con la esperada. Se puede pasar cualquier otro archivo `.txt`.

Criterios que tomé:

- Una palabra es una secuencia de letras o números. Se permite un guion
  o apóstrofo en el medio (`e-commerce`, `don't`). La puntuación no forma parte de la palabra.
- No distingue mayúsculas: "Farmatodo" y "farmatodo" son la misma palabra.
- Los caracteres incluyen espacios pero no saltos de línea. Un emoji cuenta como 1.

### Complejidad

Siendo n la cantidad de caracteres del texto y k la cantidad de palabras distintas:

- Recorrer el texto para contar caracteres y separar palabras es O(n).
- Contar las repeticiones con un Map también es O(n), porque cada
  inserción o búsqueda es de tiempo constante.
- Ordenar el resultado es O(k log k).

En total queda O(n + k log k). En memoria es O(k), por el Map con las palabras distintas.

## Supuestos

- Se usa la configuración por defecto del sitio. Con esa configuración,
  Keyword Density excluye palabras comunes en inglés (the, and, don't, etc.),
  por eso hay un test que lo valida.
- En los textos de prueba del top 3 evité empates, porque el sitio no define
  en qué orden muestra dos palabras con la misma cantidad.
- Considero que un emoji es un solo carácter, que es como lo percibe el usuario.
- Los tests corren contra el sitio real, que es de terceros. Si cambia su
  estructura o su comportamiento, algunos tests pueden dejar de pasar.
- Los puntos 1 y 4 están en el mismo repositorio, en carpetas separadas.