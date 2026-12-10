# Κίνηση · Tienda de moda

Aplicación de tienda construida con **Ionic 8 + Vue 3 + Pinia**, autenticación con **Firebase Auth** y
empaquetado móvil con **Capacitor**.

## Requisitos

- Node.js 22.22+, 24.15+ (recomendado, ver `.nvmrc`) o 26+
- npm

## Puesta en marcha

```bash
npm install
cp .env.example .env   # en Windows: copy .env.example .env
npm run dev
```

La app queda en http://localhost:5173.

### Autenticación: Firebase o modo demo

- **Firebase (producción):** rellena en `.env` los valores de *Consola de Firebase → Configuración del
  proyecto → Tus apps → Configuración del SDK*. En *Authentication → Método de acceso* habilita
  **Correo/contraseña** (y Google/Facebook si los quieres usar), y en *Authentication → Configuración →
  Dominios autorizados* añade los dominios donde se sirva la app (`localhost` ya viene incluido).
- **Modo demo:** si faltan `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN` o
  `VITE_FIREBASE_PROJECT_ID`, la app arranca en modo demo: las cuentas se guardan solo en el navegador
  (contraseñas con hash) y las pantallas de acceso lo indican con un aviso. Sirve para desarrollo y
  demostraciones, **no** para producción. Se puede forzar con `VITE_AUTH_PROVIDER=demo`.
- **Emulador:** con `VITE_FIREBASE_AUTH_EMULATOR_URL=http://127.0.0.1:9099` la app usa el emulador
  local de Firebase Auth (`firebase emulators:start --only auth`).

### Comprobante de compra por correo

Al confirmar un pedido se envía un comprobante (HTML y texto) al correo de la cuenta. Desde el
detalle del pedido se puede ver, reenviar o mandar a otro correo. El proveedor se elige en `.env`:

- **EmailJS:** rellena `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` y
  `VITE_EMAILJS_PUBLIC_KEY`. En la plantilla de EmailJS usa `{{to_email}}` como destinatario,
  `{{subject}}` como asunto y `{{{receipt_html}}}` (tres llaves) como contenido.
- **Endpoint propio:** `VITE_RECEIPT_ENDPOINT` recibe un `POST` JSON
  `{ to, subject, html, text, orderId }` y debe responder 2xx. Sirve una Cloud Function o cualquier
  API que envíe el correo con su propio SMTP o servicio transaccional.
- **Modo demo** (sin configurar): el comprobante se genera y se guarda en el navegador, pero no sale
  ningún correo. Se puede ver desde el pedido.

Un fallo al enviar nunca anula la compra: el pedido queda guardado y el detalle ofrece reenviar.

## Scripts

| Script                  | Qué hace                                             |
| ----------------------- | ---------------------------------------------------- |
| `npm run dev`           | Servidor de desarrollo con recarga en caliente       |
| `npm run build`         | Comprueba tipos y genera el build de producción      |
| `npm run preview`       | Sirve el build de `dist/`                            |
| `npm run lint`          | ESLint (`lint:fix` para corregir)                    |
| `npm run typecheck`     | Comprobación de tipos con `vue-tsc`                  |
| `npm run format`        | Formatea con Prettier (`format:check` solo comprueba) |
| `npm test`              | Tests unitarios (Vitest) una vez                     |
| `npm run test:unit`     | Tests unitarios en modo watch                        |
| `npm run test:coverage` | Tests con informe de cobertura en `coverage/`        |
| `npm run test:e2e`      | Tests end-to-end con Cypress (requiere `npm run dev`) |
| `npm run check`         | Lint + tipos + tests + build (lo mismo que la CI)    |

## Estructura

```
src/
├── components/        Componentes reutilizables (logo, navegación, tema, deseos…)
├── config/env.ts      Lectura centralizada de variables de entorno
├── data/              Catálogo de productos
├── layouts/           Layouts (AuthLayout, PageShell) y parciales (cabecera, pie)
├── router/            Rutas, guardas de sesión y validación de redirecciones
├── services/
│   ├── firebase.ts    Inicialización perezosa de Firebase
│   ├── auth/          Proveedores de autenticación (Firebase y demo) con un contrato común
│   └── mail/          Comprobante de compra y envío por correo (EmailJS, endpoint propio o demo)
├── stores/            Estado global con Pinia (auth, carrito, pedidos, deseos, tema)
├── theme/             Variables de Ionic y estilos globales
├── types/             Tipos compartidos
├── utils/             Utilidades (errores de auth, formato de precios, localStorage seguro)
└── views/             Páginas
tests/
├── unit/              Vitest
└── e2e/               Cypress
```

## Calidad

La CI (`.github/workflows/ci.yml`) ejecuta lint, comprobación de tipos, tests unitarios y build en cada
push a `main` y en cada pull request.
