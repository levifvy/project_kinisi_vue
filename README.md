# Κίνηση · Tienda online de ropa de baile

[![Demo en vivo](https://img.shields.io/badge/demo-en%20vivo-black?style=for-the-badge&logo=vercel)](https://project-kinisi-vue.vercel.app)
[![CI](https://github.com/levifvy/project_kinisi_vue/actions/workflows/ci.yml/badge.svg)](https://github.com/levifvy/project_kinisi_vue/actions/workflows/ci.yml)
![Vue 3](https://img.shields.io/badge/Vue-3-42b883?logo=vue.js&logoColor=white)
![Ionic 8](https://img.shields.io/badge/Ionic-8-3880ff?logo=ionic&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth-ffca28?logo=firebase&logoColor=black)

**Κίνηση** (_kínisi_, «movimiento» en griego) es una tienda online de moda para bailarines: vestidos,
conjuntos y complementos pensados para salón, latino, urbano, swing y contemporáneo. Es una aplicación
web progresiva construida con **Vue 3 + Ionic 8**, estado global con **Pinia**, autenticación con
**Firebase Auth** y preparada para empaquetarse como app móvil con **Capacitor**.

## 🔗 Demo en vivo

### 👉 **[https://project-kinisi-vue.vercel.app](https://project-kinisi-vue.vercel.app)**

Desplegada en **Vercel** con despliegue continuo desde la rama `main`.

**Cómo probarla:**

1. Navega por el catálogo, filtra por categoría y abre cualquier producto.
2. Elige talla, añade prendas al carrito o a la lista de deseos (funciona sin cuenta).
3. Crea una cuenta con correo y contraseña para finalizar la compra.
4. Completa el checkout: **el pago es simulado, no se realiza ningún cargo**.
5. Consulta el pedido y su comprobante desde tu perfil.

> [!NOTE]
> Es una tienda de demostración con fines de portfolio. Los productos, precios y pagos no son reales.

## ✨ Funcionalidades

| Área                           | Detalle                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| **Catálogo**                   | 24 productos por categorías, filtros persistentes en la URL y ficha con selector de tallas.                     |
| **Compra por estilo de baile** | Looks curados por estilo y género, y combinador de outfits.                                                     |
| **Carrito**                    | Cantidades, eliminación con deshacer, sugerencias para alcanzar el envío gratis (≥ 60 €).                       |
| **Lista de deseos**            | Guardado de favoritos como invitado o con sesión.                                                               |
| **Cuentas de usuario**         | Registro, inicio de sesión (correo/contraseña, Google), recuperación y cambio de contraseña, edición de perfil. |
| **Checkout**                   | Proceso en tres pasos (contacto, dirección, pago) con datos precargados del perfil.                             |
| **Pedidos**                    | Historial, detalle con seguimiento y comprobante de compra (ver, reenviar o enviar a otro correo).              |
| **Sincronización**             | Carrito, deseos y outfits asociados al usuario; lo añadido como invitado se fusiona al iniciar sesión.          |
| **Experiencia**                | Diseño responsive, modo claro/oscuro, rutas protegidas y carga diferida de páginas.                             |

## 🛠️ Stack tecnológico

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Ionic 8, Vue Router 4, TypeScript
- **Estado:** Pinia
- **Backend as a Service:** Firebase Authentication
- **Correo transaccional:** EmailJS o endpoint HTTP propio (opcional)
- **Build:** Vite 8 + `@vitejs/plugin-legacy`
- **Calidad:** ESLint, Prettier, `vue-tsc`, Vitest, Cypress
- **CI/CD:** GitHub Actions + Vercel
- **Móvil:** Capacitor 7

## 🚀 Instalación local

**Requisitos:** Node.js 22.22+, 24.15+ (recomendado, ver `.nvmrc`) o 26+ y npm.

```bash
git clone https://github.com/levifvy/project_kinisi_vue.git
cd project_kinisi_vue
npm install
cp .env.example .env    # Windows: copy .env.example .env
npm run dev
```

La aplicación queda disponible en http://localhost:5173.

### Variables de entorno

Todas las variables están documentadas en [`.env.example`](.env.example).

| Variable                                                                                    | Uso                                                                  |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`            | Obligatorias para usar Firebase Auth.                                |
| `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Configuración adicional del SDK de Firebase.                         |
| `VITE_FIREBASE_AUTH_EMULATOR_URL`                                                           | Opcional: usa el emulador local de Firebase Auth.                    |
| `VITE_AUTH_PROVIDER`                                                                        | Opcional: `demo` fuerza el modo demo de autenticación.               |
| `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`            | Opcional: envío del comprobante con EmailJS.                         |
| `VITE_RECEIPT_ENDPOINT`                                                                     | Opcional: endpoint propio que recibe el comprobante por `POST`.      |
| `VITE_MAIL_PROVIDER`                                                                        | Opcional: fuerza el proveedor de correo (`emailjs`, `http`, `demo`). |

### Autenticación: Firebase o modo demo

- **Firebase:** rellena las variables `VITE_FIREBASE_*` con los datos de _Consola de Firebase →
  Configuración del proyecto → Tus apps_. Habilita **Correo/contraseña** (y Google si lo usas) en
  _Authentication → Método de acceso_ y añade tus dominios en _Authentication → Configuración →
  Dominios autorizados_.
- **Modo demo:** si faltan las variables obligatorias, la app arranca en modo demo: las cuentas se
  guardan solo en el navegador (contraseñas con hash) y las pantallas de acceso lo indican. Útil para
  desarrollo, **no** para producción.
- **Emulador:** con `VITE_FIREBASE_AUTH_EMULATOR_URL=http://127.0.0.1:9099` se usa el emulador local
  (`firebase emulators:start --only auth`).

### Comprobante de compra por correo

Al confirmar un pedido se genera un comprobante (HTML y texto) que se envía al correo de la cuenta:

- **EmailJS:** en la plantilla usa `{{to_email}}` como destinatario, `{{subject}}` como asunto y
  `{{{receipt_html}}}` (tres llaves) como contenido.
- **Endpoint propio:** `VITE_RECEIPT_ENDPOINT` recibe `{ to, subject, html, text, orderId }` y debe
  responder 2xx.
- **Modo demo** (sin configurar): el comprobante se guarda en el navegador y se puede consultar desde
  el pedido.

Un fallo en el envío nunca anula la compra: el pedido queda guardado y se puede reenviar.

## 📜 Scripts

| Script                            | Descripción                                            |
| --------------------------------- | ------------------------------------------------------ |
| `npm run dev`                     | Servidor de desarrollo con recarga en caliente         |
| `npm run build`                   | Comprobación de tipos y build de producción en `dist/` |
| `npm run preview`                 | Sirve localmente el build de producción                |
| `npm run lint` / `lint:fix`       | Análisis estático con ESLint                           |
| `npm run typecheck`               | Comprobación de tipos con `vue-tsc`                    |
| `npm run format` / `format:check` | Formateo con Prettier                                  |
| `npm test`                        | Tests unitarios (Vitest)                               |
| `npm run test:unit`               | Tests unitarios en modo watch                          |
| `npm run test:coverage`           | Tests con informe de cobertura                         |
| `npm run test:e2e`                | Tests end-to-end con Cypress (requiere `npm run dev`)  |
| `npm run check`                   | Lint + tipos + tests + build (igual que la CI)         |

## 🗂️ Estructura del proyecto

```
src/
├── components/     Componentes reutilizables (navegación, tema, deseos, comprobante…)
├── config/env.ts   Lectura centralizada de variables de entorno
├── data/           Catálogo de productos y estilos de baile
├── layouts/        Layouts (AuthLayout, PageShell) y parciales (cabecera, pie)
├── router/         Rutas, guardas de sesión y validación de redirecciones
├── services/
│   ├── firebase.ts Inicialización perezosa de Firebase
│   ├── auth/       Proveedores de autenticación (Firebase y demo) con contrato común
│   └── mail/       Generación y envío del comprobante (EmailJS, HTTP o demo)
├── stores/         Estado global con Pinia (auth, carrito, pedidos, deseos, outfits, tema)
├── theme/          Variables de Ionic y estilos globales
├── types/          Tipos compartidos
├── utils/          Utilidades (precios, formato, errores de auth, almacenamiento seguro)
└── views/          Páginas de la aplicación
tests/
├── unit/           Tests unitarios con Vitest
└── e2e/            Tests end-to-end con Cypress
```

## ✅ Calidad y CI/CD

- **Integración continua:** [GitHub Actions](.github/workflows/ci.yml) ejecuta lint, comprobación de
  tipos, tests unitarios y build en cada push a `main` y en cada pull request.
- **Despliegue continuo:** Vercel publica automáticamente cada push a `main` en
  [project-kinisi-vue.vercel.app](https://project-kinisi-vue.vercel.app). La configuración de
  [`vercel.json`](vercel.json) redirige todas las rutas a `index.html` para que los enlaces profundos
  de la SPA (por ejemplo `/product/1`) funcionen al recargar.

## 👤 Autor

Desarrollado por [@levifvy](https://github.com/levifvy).
