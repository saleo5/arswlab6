# Lab – React Client for Blueprints (Redux + Axios + JWT)

> Basado en el cliente HTML/JS del repo de referencia, este laboratorio moderniza el _frontend_ con **React + Vite**, **Redux Toolkit**, **Axios** (con interceptores y JWT), **React Router** y pruebas con **Vitest + Testing Library**.

## Objetivos de aprendizaje

- Diseñar una SPA en React aplicando **componetización** y **Redux (reducers/slices)**.
- Consumir APIs REST de Blueprints con **Axios** y manejar **estados de carga/errores**.
- Integrar **autenticación JWT** con interceptores y rutas protegidas.
- Aplicar buenas prácticas: estructura de carpetas, `.env`, linters, testing, CI.

## Requisitos previos

- Tener corriendo el backend de Blueprints de los **Labs 3 y 4** (APIs + seguridad).
- Node.js 18+ y npm.

Ver la especificación de glosario clave, consulta las [Definiciones del laboratorio](./DEFINICIONES.md).

## Endpoints esperados (ajústalos si tu backend quedo diferente)

- `GET /api/blueprints` → lista general o catálogo para derivar autores.
- `GET /api/blueprints/{author}`
- `GET /api/blueprints/{author}/{name}`
- `POST /api/blueprints` (requiere JWT)
- `POST /api/auth/login` → `{ token }`

Configura la URL base en `.env`.

## Cómo arrancar

```bash
npm install
cp .env.example .env
# edita .env con la URL del backend
npm run dev
```

Abre `http://localhost:5173`

## Variables de entorno

Crea un archivo `.env` en la raíz:

```variable
VITE_API_BASE_URL=http://localhost:8080/api
```

> **Tip:** en producción usa variables seguras o un _reverse proxy_.

## Estructura

```carpetas
blueprints-react-lab/
├─ src/
│  ├─ components/
│  ├─ features/blueprints/blueprintsSlice.js
│  ├─ pages/
│  ├─ services/apiClient.js   # axios + interceptores JWT
│  ├─ store/index.js          # Redux Toolkit
│  ├─ App.jsx, main.jsx, styles.css
├─ tests/
├─ .github/workflows/ci.yml
├─ index.html, package.json, vite.config.js, README.md
```

## 📌 Requerimientos del laboratorio

## 1. Canvas (lienzo)

- Agregar un lienzo (Canvas) a la página.
- Incluir un componente `BlueprintCanvas` con un identificador propio.
- Definir dimensiones adecuadas (ej. `520×360`) para que no ocupe toda la pantalla pero permita dibujar los planos.

## 2. Listar los planos de un autor

- Permitir ingresar el nombre de un autor y consultar sus planos desde el backend (o mock).
- Mostrar los resultados en una tabla con las siguientes columnas:
  - Nombre del plano
  - Número de puntos
  - Botón `Open` para abrirlo

## 3. Seleccionar un plano y graficarlo

Al hacer clic en el botón `Open`, debe:

- Actualizar un campo de texto con el nombre del plano actual.
- Obtener los puntos del plano correspondiente.
- Dibujar consecutivamente los segmentos de recta en el canvas y marcar cada punto.

## 4. Servicios: `apimock` y `apiclient`

- Implementar dos servicios con la misma interfaz:
  - `apimock`: retorna datos de prueba desde memoria.
  - `apiclient`: consume el API REST real con Axios.
- La interfaz de ambos debe incluir los métodos:
  - `getAll`
  - `getByAuthor`
  - `getByAuthorAndName`
  - `create`
- Habilitar el cambio entre `apimock` y `apiclient` con una sola línea de código:
  - Definir un módulo `blueprintsService.js` que importe uno u otro según una variable en `.env`.
  - Ejemplo en `.env` (Vite):

```env
VITE_USE_MOCK=true
```

- `VITE_USE_MOCK=true` usa el mock.
- `VITE_USE_MOCK=false` usa el API real.

## 5. Interfaz con React

- El nombre del plano actual debe mostrarse en el DOM como parte del estado global (Redux).
- Evitar manipular directamente el DOM; usar componentes y props/estado.

## 6. Estilos

- Agregar estilos para mejorar la presentación.
- Se puede usar Bootstrap u otro framework CSS.
- Ajustar la tabla, botones y tarjetas para acercarse al mock de referencia.

## 7. Pruebas unitarias

- Agregar pruebas con Vitest + Testing Library para validar:
  - Render del canvas.
  - Envío de formularios.
  - Interacciones básicas con Redux (por ejemplo: dispatch de `fetchByAuthor`).

---

### Notas rápidas y recomendaciones

- Para el canvas en tests con jsdom: agregar un mock de `HTMLCanvasElement.prototype.getContext` en `tests/setup.js`.
- Para usar `@testing-library/jest-dom` con Vitest: en `tests/setup.js` importar `import '@testing-library/jest-dom'` y asegurarse de que Vitest provea el global `expect` (configurar `vitest.config.js` con la opción `test: { globals: true, setupFiles: './tests/setup.js' }`).
- Para la conmutación de servicios en Vite, usar `import.meta.env.VITE_USE_MOCK` para leer la variable en tiempo de ejecución.

## 📌 Recomendaciones y actividades sugeridas para el exito del laboratorio

1. **Redux avanzado**
   - [ ] Agrega estados `loading/error` por _thunk_ y muéstralos en la UI.
   - [ ] Implementa _memo selectors_ para derivar el top-5 de blueprints por cantidad de puntos.
2. **Rutas protegidas**
   - [ ] Crea un componente `<PrivateRoute>` y protege la creación/edición.
3. **CRUD completo**
   - [ ] Implementa `PUT /api/blueprints/{author}/{name}` y `DELETE ...` en el slice y en la UI.
   - [ ] Optimistic updates (revertir si falla).
4. **Dibujo interactivo**
   - [ ] Reemplaza el `svg` por un lienzo donde el usuario haga _click_ para agregar puntos.
   - [ ] Botón “Guardar” que envíe el blueprint.
5. **Errores y _Retry_**
   - [ ] Si `GET` falla, muestra un banner y un botón **Reintentar** que dispare el thunk.
6. **Testing**
   - [ ] Pruebas de `blueprintsSlice` (reducers puros).
   - [ ] Pruebas de componentes con Testing Library (render, interacción).
7. **CI/Lint/Format**
   - [ ] Activa **GitHub Actions** (workflow incluido) → lint + test + build.
8. **Docker (opcional)**
   - [ ] Crea `Dockerfile` (+ `compose`) para front + backend.

## Criterios de evaluación

- Funcionalidad y cobertura de casos (30%)
- Calidad de código y arquitectura (Redux, componentes, servicios) (25%)
- Manejo de estado, errores, UX (15%)
- Pruebas automatizadas (15%)
- Seguridad (JWT/Interceptores/Rutas protegidas) (10%)
- CI/Lint/Format (5%)

## Scripts

- `npm run dev` – servidor de desarrollo Vite
- `npm run build` – build de producción
- `npm run preview` – previsualizar build
- `npm run lint` – ESLint
- `npm run format` – Prettier
- `npm test` – Vitest

---

### Extensiones propuestas del reto

- **Redux Toolkit Query** para _caching_ de requests.
- **MSW** para _mocks_ sin backend.
- **Dark mode** y diseño responsive.

> Este proyecto es un punto de partida para que tus estudiantes evolucionen el cliente clásico de Blueprints a una SPA moderna con prácticas de la industria.

---

## ✅ Lo que se hizo en este laboratorio

### Contexto

Este laboratorio parte del trabajo hecho en el **Lab anterior (Lab 2 — Blueprints API + JWT)**, que implementó el backend en Spring Boot con autenticación JWT usando llaves RSA. Para poder correr este frontend correctamente, **ese backend debe estar corriendo en `http://localhost:8080`** antes de arrancar el front.

Para levantarlo:
```bash
cd Lab_P2_BluePrints_Java21_API_Security_JWT
.\mvnw spring-boot:run
```

---

### Lo que se le agregó al backend (Lab 2)

El backend original no tenía un endpoint para eliminar blueprints. Se añadió en cascada:

- Se agregó `deleteBlueprint(author, name)` a la interfaz `BlueprintPersistence`
- Se implementó en `InMemoryBlueprintPersistence` (elimina del mapa en memoria)
- Se expuso en `BlueprintsServices`
- Se añadió `DELETE /api/v1/blueprints/{author}/{name}` en `BlueprintsAPIController`, protegido con `@PreAuthorize("hasAuthority('SCOPE_blueprints.write')")`

---

### Lo que se construyó en el frontend (este repo)

Partiendo de la estructura base del enunciado, se implementó todo lo siguiente:

**Capa de servicios (`src/services/`)**

Se crearon tres archivos con la misma interfaz (`getAll`, `getByAuthor`, `getByAuthorAndName`, `create`, `update`, `remove`):
- `apimock.js` — datos en memoria, sin necesidad de backend
- `blueprintsApiClient.js` — consume la API REST real con Axios, desempaquetando el `ApiResponse { code, message, data }` que devuelve el backend
- `blueprintsService.js` — actúa como selector: si `VITE_USE_MOCK=true` usa el mock, si no usa el cliente real

Para evitar errores de CORS (el backend no tiene configuración CORS), se configuró un **proxy en Vite** que redirige `/auth` y `/api` hacia `http://localhost:8080` de forma transparente para el navegador.

**Estado global con Redux (`blueprintsSlice.js`)**

Se implementaron los siguientes thunks asincrónicos:
- `fetchAuthors` — obtiene todos los blueprints y deriva la lista de autores únicos
- `fetchByAuthor` — lista los blueprints de un autor específico
- `fetchBlueprint` — carga un blueprint individual para mostrarlo en el canvas
- `createBlueprint` — crea un nuevo blueprint (POST)
- `updateBlueprint` — actualiza los puntos de un blueprint existente (PUT)
- `deleteBlueprint` — elimina un blueprint (DELETE)

Cada thunk tiene su propio estado `loading/error` reflejado en la UI con mensajes y botón de **Reintentar**.

**Selector memoizado (`selectors.js`)**

Se creó un selector con `createSelector` que deriva el **Top 5 de blueprints por cantidad de puntos** a partir del estado `byAuthor`. Solo se recalcula cuando los datos cambian, evitando renders innecesarios.

**Componentes y páginas**

- `BlueprintCanvas` — dibuja los puntos y segmentos del blueprint en un `<canvas>`. Se agregó **escalado automático** para que los puntos siempre llenen el área visible independientemente de sus coordenadas reales.
- `BlueprintForm` — formulario reutilizable para crear (modo POST) o editar (modo PUT) blueprints. Cambia de modo automáticamente según si hay un blueprint abierto en el canvas.
- `BlueprintList` — tabla con nombre, cantidad de puntos, botones Open y Delete.
- `BlueprintsPage` — página principal que integra todo: búsqueda por autor, tabla, canvas, Top 5 y formulario.
- `PrivateRoute` — componente guardia que lee el token de `localStorage` y redirige a `/login` si no existe. Protege tanto `/` como `/blueprints/:author/:name`.
- `LoginPage` — formulario de login que llama a `POST /auth/login`, guarda el `access_token` en `localStorage` y navega a `/` al autenticarse.

**Autenticación**

El `apiClient.js` tiene un interceptor de request que adjunta automáticamente el token JWT en el header `Authorization: Bearer <token>` en cada petición, y un interceptor de response que limpia el token del storage si el backend responde 401.

Los usuarios disponibles (definidos en el backend) son:
- `student` / `student123`
- `assistant` / `assistant123`

---

### Evidencias de funcionamiento

**1. Página de login (sin autenticar)**

Al entrar a `http://localhost:5173` sin token, `<PrivateRoute>` redirige automáticamente a `/login`.

> 📸 _[Pantallazo: formulario de login en blanco]_

**2. Login exitoso**

Se ingresa con `student` / `student123` y el sistema redirige a la página principal.

> 📸 _[Pantallazo: formulario con credenciales ingresadas antes de dar click]_

**3. Página principal — lista de blueprints**

Se escribe un autor (ej. `john`) y se hace click en **Get blueprints**. Aparece la tabla con sus blueprints, el conteo de puntos y el total.

> 📸 _[Pantallazo: tabla con blueprints de john, columnas: nombre, puntos, Delete, Open]_

**4. Blueprint graficado en el canvas**

Al hacer click en **Open** de un blueprint, el canvas lo dibuja escalado para llenar el área.

> 📸 _[Pantallazo: canvas con el blueprint "house" de john dibujado]_

**5. Top 5 blueprints**

Con blueprints cargados de varios autores, el panel de Top 5 muestra los de mayor cantidad de puntos.

> 📸 _[Pantallazo: panel Top 5 con lista ordenada]_

**6. Crear un blueprint nuevo**

Sin ningún blueprint abierto, aparece el formulario de creación. Se completan autor, nombre y puntos en JSON y se guarda.

> 📸 _[Pantallazo: formulario de creación con datos ingresados]_

> 📸 _[Pantallazo: tabla actualizada mostrando el nuevo blueprint]_

**7. Editar un blueprint (PUT)**

Con un blueprint abierto en el canvas, el formulario cambia a modo edición con los datos precargados.

> 📸 _[Pantallazo: formulario en modo edición con botón "Actualizar blueprint"]_

**8. Eliminar un blueprint (DELETE)**

Al hacer click en **Delete** y confirmar, el blueprint desaparece de la tabla.

> 📸 _[Pantallazo: tabla sin el blueprint eliminado]_

**9. Ruta protegida redirige a login**

Si se borra el token (`localStorage.removeItem('token')`) y se recarga, la app regresa al login.

> 📸 _[Pantallazo: pantalla de login después de borrar el token]_

**10. Tests pasando**

```bash
npm test
```

> 📸 _[Pantallazo: salida de la terminal con todos los tests en verde]_

**11. Build exitoso**

```bash
npm run build
```

> 📸 _[Pantallazo: salida de la terminal con "built in X.XXs"]_
