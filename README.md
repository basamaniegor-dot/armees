# ARMES — Tienda de Alta Perfumería y Registro de Ganancias

Proyecto web estático (**Zero-Build**) desarrollado con HTML5, CSS3 y JavaScript Vanilla, diseñado para desplegarse directamente en **GitHub Pages** sin dependencias, compiladores ni instalaciones adicionales.

## Características principales

- **Catálogo de Fragancias ARMES:** Filtrado por familia olfativa (Amaderada, Oriental, Floral, Cítrica), visualización de margen por producto y opción para añadir nuevas fragancias.
- **Carrito de Compras y Checkout:** Cálculo automático de ingresos brutos y ganancia neta estimada antes de confirmar cada venta.
- **Panel de Registro de Ganancias Totales:**
  - KPIs en tiempo real: Ingresos Brutos, Costo de Mercancía, **Ganancia Neta Total**, Margen Promedio y Unidades Vendidas.
  - Gráfico comparativo de ganancias por fragancia.
  - Historial detallado de transacciones con opción de venta manual directa y eliminación individual.
  - Exportación de reporte financiero en formato **CSV**.
- **Persistencia Local (`localStorage`):** Todos los productos añadidos y ventas registradas permanecen guardados en el navegador.

## Cómo publicar en GitHub Pages

1. Crea un nuevo repositorio en GitHub (por ejemplo, `armes-perfumes`).
2. Descomprime este archivo y sube `index.html`, `style.css`, `app.js` y `README.md` directamente a la raíz de la rama `main`.
3. En tu repositorio, ve a **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**, elige la rama `main` y la carpeta `/ (root)`, y haz clic en **Save**.
5. En unos segundos tu sitio estará en línea sin ninguna configuración adicional.
