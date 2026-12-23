# Reporte de UX - farmatodo.com

Entorno: Google Chrome 159.0.8154.113 (64 bits), Windows 10 Pro.
Sitio: https://www.farmatodo.com.ar (al ingresar a farmatodo.com y elegir Argentina).
Fecha: 22/12/2026

En cada hallazgo agrego un criterio de aceptación en Gherkin, para verificar
que el problema quede resuelto.

## UX-01: El menú de selección de país no se cierra y se superpone con otros menús

- Vista: Web (desktop)
- Cómo replicarlo:
  1. Entrar a https://www.farmatodo.com.ar
  2. Pasar el mouse sobre la bandera de Argentina, al lado del logo.
  3. Sin elegir ningún país, hacer scroll o abrir "Ver categorías".
- Qué está mal: el menú con las opciones Venezuela y Colombia queda abierto.
  No se cierra al hacer scroll, al hacer clic en otro lado ni al abrir otro menú.
  Al abrir "Ver categorías", los dos menús quedan superpuestos y el de países
  tapa parte de las categorías.
- Por qué afecta al usuario: basta con pasar el mouse por la bandera sin querer
  para que el menú quede fijo tapando contenido, y la sensación es que la página
  se trabó.
- Sugerencia: cerrar el menú cuando el mouse sale de la zona, al hacer clic
  afuera o al abrir otro menú.
- Evidencia: ![Menú de país superpuesto](img/ux-01-menu-pais.png)

Criterio de aceptación sugerido:

```gherkin
Escenario: El menú de país se cierra al abrir otro menú
  Dado que el menú de selección de país está abierto
  Cuando el usuario abre "Ver categorías"
  Entonces el menú de país se cierra
  Y solo se muestra el menú de categorías
```

## UX-02: La ciudad elegida no se ve en el encabezado

- Vista: Web (desktop)
- Cómo replicarlo:
  1. Entrar a https://www.farmatodo.com.ar
  2. Abrir el selector "Ciudad..." del encabezado.
  3. Elegir "Ciudad Autónoma de Buenos Aires".
- Qué está mal: después de elegir, el encabezado sigue mostrando "Ciudad...",
  porque el nombre se corta. Es el mismo texto que antes de elegir. Al volver a
  abrir el menú, ninguna opción aparece marcada como seleccionada.
  Lo mismo pasa con "Provincia de Buenos Aires": el encabezado muestra
  "Provincia de...", sin indicar cuál.
- Por qué afecta al usuario: no hay forma de confirmar qué ciudad quedó elegida,
  y la ciudad define la tienda, el stock y el tiempo de entrega. Al probarlo creí
  que el clic no había funcionado, aunque la selección sí se guardaba (en la
  pestaña Network se ve que el pedido se envía y responde bien).
- Sugerencia: mostrar el nombre completo o una abreviatura clara (por ejemplo
  "CABA"), aprovechando el espacio libre del encabezado, y marcar en el menú la
  opción elegida.
- Evidencia:
  - Encabezado después de elegir CABA: ![Ciudad truncada](img/ux-02-ciudad-header.png)
  - Encabezado después de elegir Provincia de Buenos Aires: ![Provincia truncada](img/ux-02-provincia-header.png)
  - Menú sin opción marcada: ![Menú de ciudad](img/ux-02-ciudad-menu.png)

Criterio de aceptación sugerido:

```gherkin
Escenario: La ciudad elegida se muestra en el encabezado
  Dado que el usuario está en la página de inicio
  Cuando elige "Ciudad Autónoma de Buenos Aires" en el selector de ciudad
  Entonces el encabezado muestra "Ciudad Autónoma de Buenos Aires" o "CABA"
  Y esa opción aparece marcada al volver a abrir el selector
```

## UX-03: El precio con descuento de "primera compra" es inconsistente y no explica sus condiciones

- Vista: Web (desktop)
- Cómo replicarlo:
  1. Entrar a https://www.farmatodo.com.ar sin iniciar sesión.
  2. Buscar un producto con la etiqueta "¡Primera compra! 20% Dcto."
  (por ejemplo, Cepillo dental GUM Classic 311).
  3. Entrar al detalle y agregarlo al carrito.
  4. Mirar la vista previa que se abre al lado del ícono del carrito y
  después entrar al carrito.
- Qué está mal: el precio principal que se muestra en el listado, en el detalle
  y en el carrito ya tiene aplicado el 20% de primera compra. El carrito muestra
  el "Ahorro en productos" aunque el sitio todavía no sabe quién es el usuario
  (pide iniciar sesión recién al tocar "Ir a pagar"). En ningún momento se
  explican las condiciones de la promoción.
  Además, el precio no es el mismo en todos lados: el detalle muestra $5.520,
  la vista previa del carrito muestra "1 X $6.900" (sin descuento) y el
  carrito vuelve a mostrar $5.520. En la misma pantalla aparecen dos precios
  distintos para el mismo producto.
- Por qué afecta al usuario: un cliente que ya compró antes arma su pedido viendo
  un precio que puede no corresponderle, y se entera recién al final. Además, al
  ver dos precios distintos para el mismo producto, no sabe cuál va a pagar. Eso
  genera desconfianza y puede llevar a abandonar la compra.
- Sugerencia: mostrar como principal el precio regular y el de primera compra
  como beneficio aparte ("con tu primera compra: $X"), explicar las condiciones
  en el detalle del producto y mostrar el mismo precio en todas las vistas,
  incluida la vista previa del carrito.
- Evidencia:
  - Listado de búsqueda: ![Listado con descuento](img/ux-03-listado.png)
  - Detalle del producto: ![Detalle con descuento](img/ux-03-detalle.png)
  - Vista previa del carrito sin descuento: ![Vista previa del carrito](img/ux-03-vista-previa-carrito.png)
  - Carrito con el ahorro aplicado sin sesión: ![Carrito](img/ux-03-carrito.png)

No verifiqué el comportamiento con una cuenta con compras previas, porque
requeriría generar un pedido real en producción. Sugiero validarlo en un ambiente
de pruebas: iniciar sesión con un usuario recurrente y comprobar que el precio se
recalcula y que se le informa al usuario.

Criterio de aceptación sugerido:

```gherkin
Escenario: Un usuario sin sesión ve el precio regular y la condición del descuento
  Dado que el usuario no inició sesión
  Cuando entra al detalle de un producto con descuento de primera compra
  Entonces el precio principal es el precio regular
  Y el precio con descuento se muestra como beneficio de la primera compra
  Y se explican las condiciones de la promoción

Escenario: El precio de un producto es el mismo en todas las vistas
  Dado que el usuario agregó al carrito un producto con descuento
  Cuando compara el precio del detalle, la vista previa del carrito y el carrito
  Entonces el precio es el mismo en las tres vistas

Escenario: Un usuario con compras previas no recibe el descuento de primera compra
  Dado que el usuario tiene compras anteriores
  Y agregó al carrito un producto con descuento de primera compra
  Cuando inicia sesión
  Entonces el carrito muestra el precio regular
  Y se le informa que el descuento no aplica
```

## Observación técnica adicional

Al cargar la página, la consola muestra varios errores:
`<svg> attribute width: Expected length, "18px3"`, generados desde `auth.js`.
Parece un error de tipeo en el ancho de un ícono ("18px3" en lugar de "18px").
No vi un impacto visible, pero conviene corregirlo.