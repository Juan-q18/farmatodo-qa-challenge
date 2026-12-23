# Reporte de fallas - wordcounter.net

Entorno: Google Chrome 159.0.8154.113 (64 bits), Windows 10 Pro, configuración por defecto del sitio.
Fecha: 22/12/2026

## Defectos

### BUG-01: El contador de caracteres cuenta los emojis como 2 caracteres

- Severidad: Media
- Prioridad: Media
- Pasos para reproducir:
  1. Entrar a https://wordcounter.net
  2. Escribir en el área de texto: `hola 😀`
- Resultado esperado: 6 caracteres (4 letras, 1 espacio y 1 emoji).
- Resultado obtenido: 7 caracteres. El emoji se cuenta como 2.
- Evidencia: ![Contador con emoji](img/bug-01-emoji.png)
- Test automatizado: "cuenta un emoji como un solo carácter" (`tests/character-count.spec.ts`)

Para el usuario un emoji es un solo carácter, y el sitio no aclara que lo
cuenta como 2. Quien usa el contador para respetar un límite de caracteres
puede obtener un número distinto del que espera.

### BUG-02: El emoji aparece en Keyword Density pero no se cuenta como palabra

- Severidad: Baja
- Prioridad: Baja
- Pasos para reproducir:
  1. Entrar a https://wordcounter.net
  2. Escribir: `hola 😀`
  3. Mirar el contador de palabras y el panel Keyword Density
- Resultado esperado: que los dos criterios coincidan. Si el emoji no es
  una palabra, no debería aparecer en Keyword Density.
- Resultado obtenido: el contador muestra "1 word", pero Keyword Density
  lista dos elementos: "hola" y "😀", cada uno con 50%.
- Evidencia: ![Emoji en Keyword Density](img/bug-02-emoji.png)

### BUG-03: La palabra "luna" se excluye de Keyword Density como palabra común

- Severidad: Media
- Prioridad: Baja
- Pasos para reproducir:
  1. Entrar a https://wordcounter.net
  2. Escribir: `luna luna luna gato gato sol`
  3. Mirar el panel Keyword Density
- Resultado esperado: luna (3), gato (2), sol (1).
- Resultado obtenido: solo aparecen gato y sol. "luna", que es la palabra
  más repetida, no se muestra.
- Evidencia: ![Luna excluida](img/bug-03-luna.png)
- Test automatizado: "no excluye palabras en español que no son comunes" (`tests/keyword-density.spec.ts`)

Si se activa la opción "Include common words in word density count",
"luna" aparece, por lo que el sitio la considera una palabra común.
Sin embargo, no filtra palabras que sí serían comunes en español, como "tu".
El sitio no publica su lista de palabras comunes, así que lo tomo como
defecto: el usuario ve que una palabra que repitió desaparece sin explicación.
El contador de palabras sí incluye "luna" (muestra 6 words, que es correcto);
solo Keyword Density la excluye.

### BUG-04: El porcentaje de Keyword Density no se calcula siempre sobre el total de palabras

- Severidad: Baja
- Prioridad: Baja
- Pasos para reproducir:
  1. Escribir `farmatodo farmatodo cuida tu salud`: farmatodo muestra 40% (2 de 5 palabras).
  2. Escribir `luna luna luna gato gato sol`: gato muestra 67%.
- Resultado esperado: gato 33% (2 de 6 palabras), con el mismo criterio que en el primer caso.
- Resultado obtenido: 67%. El cálculo excluye las palabras filtradas
  (2 de 3), así que el porcentaje cambia de criterio según el texto.
- Evidencia:
  - Texto sin palabras filtradas (40%): ![Porcentaje sobre el total](img/bug-04-porcentaje.png)
  - Texto con "luna" filtrada (67%): ![Porcentaje sin las filtradas](img/bug-03-luna.png)

## Oportunidades de mejora

### MEJ-01: La lista de palabras comunes no es visible

El panel excluye palabras sin aviso y no hay forma de saber cuáles se filtran.
Sugerencia: mostrar la lista en Options o indicar en el panel cuántas palabras
se excluyeron.

### MEJ-02: Keyword Density excluye números y palabras de una letra sin avisar

Con el texto `1,000 o 3.5`, el contador muestra 3 palabras pero el panel
queda vacío. Sugerencia: aclarar la regla o mostrar un mensaje cuando no
hay palabras para listar.

### MEJ-03: La publicidad tapa o desplaza el contenido

En algunas cargas aparece un banner flotante que se superpone al texto de la
página, y el anuncio de Grammarly empuja el panel Keyword Density hacia abajo,
fuera de la pantalla inicial. Sugerencia: reservar el espacio de los anuncios
para que no tapen ni muevan las funciones principales.