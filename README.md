# Mr. Kiro · Punto de venta (demo)

Demo interactivo del POS para Mr. Kiro, restaurante de pollos y carnes asadas. Hecho con Vite, React, TypeScript, Tailwind CSS v4 y GSAP. Los datos se guardan en el navegador (localStorage), así que no necesita servidor ni internet.

## Correr

```bash
npm install
npm run dev      # desarrollo
npm run build    # genera dist/ listo para subir a Vercel o Cloudflare Pages
```

`dist/index.html` también abre directo en el navegador porque usa rutas con `#`.

## Qué hace

**Caja** (pensada para una PC de 1366×768 con mouse y teclado)
- Abrir caja con fondo inicial.
- Los 8 paquetes y todos los complementos y tortillas en una sola pantalla.
- Personalizar paquete: quitar, cambiar sin costo, agregar extras con precio y nota.
- Cobro en efectivo (billetes rápidos u otro monto, calcula el cambio), tarjeta o transferencia.
- No deja vender lo que no hay en inventario; muestra "Quedan N" y "Agotado".
- Corte de caja: resumen del turno, salidas de efectivo, contador de billetes y diferencia.

Atajos: `1`–`8` agregan el paquete con ese número · `F2` o `/` buscar (Enter agrega el primer resultado) · `Enter` cobrar y nueva venta · `Supr` vaciar · `Esc` cerrar ventanas.

**Administración** (PC y celular, PIN del demo: `1234`)
- Hoy: ventas del día por método, caja, inventario por acabarse, lo más vendido y últimas ventas.
- Menú y precios: pausar productos con un switch, editar precio, nombre, número, proteína e incluidos, crear y eliminar.
- Inventario: ajustes con +/−, cantidad exacta, mínimo de aviso y registro de entradas.
- Cortes y ventas: cada turno con esperado, contado, diferencia y sus ventas.
- Restablecer datos del demo desde "Hoy".

## Estructura

```
src/
  state/      tipos, catálogo inicial, reglas del POS (precios, inventario) y store con localStorage
  components/
    caja/     venta, personalizar, cobro, apertura y corte, PIN
    admin/    shell responsivo, hoy, menú, editar producto, inventario, cortes
    ui/       iconos, switch, stepper, modal
  lib/        animaciones GSAP, router por hash, avisos
```

## Rendimiento en PC modesta

- Animaciones solo con `transform` y `opacity`, de 250 ms o menos; respetan "reducir movimiento" del sistema.
- Nada de `blur`, `backdrop-filter` ni sombras animadas.
- La fuente Archivo va incluida en el build (sin Google Fonts).

## Siguiente paso para producción

Cambiar `src/state/store.tsx` por una base de datos (por ejemplo Supabase) para que la caja y el celular del dueño compartan los mismos datos en tiempo real. Hoy cada navegador tiene su propia copia.
