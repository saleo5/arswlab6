# Lab – React Client for Blueprints (Redux + Axios + JWT)
# Samuel Leonardo Albarracin Vergara

##  Lo que se hizo en este laboratorio

### Contexto

Este laboratorio parte del trabajo hecho en el **Lab anterior (Lab 2 — Blueprints API + JWT)**, que implementó el backend en Spring Boot con autenticación JWT usando llaves RSA. Para poder correr este frontend correctamente, **ese backend debe estar corriendo en http://localhost:8080** antes de arrancar el front.

Para levantarlo:
bash
cd Lab_P2_BluePrints_Java21_API_Security_JWT
.\mvnw spring-boot:run


---

### Lo que se le agregó al backend (Lab 2)

El backend original no tenía un endpoint para eliminar blueprints. Se añadió en cascada:

- Se agregó deleteBlueprint(author, name) a la interfaz BlueprintPersistence
- Se implementó en InMemoryBlueprintPersistence (elimina del mapa en memoria)
- Se expuso en BlueprintsServices
- Se añadió DELETE /api/v1/blueprints/{author}/{name} en BlueprintsAPIController, protegido con @PreAuthorize("hasAuthority('SCOPE_blueprints.write')")

---

### Lo que se construyó en el frontend (este repo)

Partiendo de la estructura base del enunciado, se implementó todo lo siguiente:

**Capa de servicios (src/services/)**

Se crearon tres archivos con la misma interfaz (getAll, getByAuthor, getByAuthorAndName, create, update, remove):
- apimock.js — datos en memoria, sin necesidad de backend
- blueprintsApiClient.js — consume la API REST real con Axios, desempaquetando el ApiResponse { code, message, data } que devuelve el backend
- blueprintsService.js — actúa como selector: si VITE_USE_MOCK=true usa el mock, si no usa el cliente real

Para evitar errores de CORS (el backend no tiene configuración CORS), se configuró un **proxy en Vite** que redirige /auth y /api hacia http://localhost:8080 de forma transparente para el navegador.

**Estado global con Redux (blueprintsSlice.js)**

Se implementaron los siguientes thunks asincrónicos:
- fetchAuthors — obtiene todos los blueprints y deriva la lista de autores únicos
- fetchByAuthor — lista los blueprints de un autor específico
- fetchBlueprint — carga un blueprint individual para mostrarlo en el canvas
- createBlueprint — crea un nuevo blueprint (POST)
- updateBlueprint — actualiza los puntos de un blueprint existente (PUT)
- deleteBlueprint — elimina un blueprint (DELETE)

Cada thunk tiene su propio estado loading/error reflejado en la UI con mensajes y botón de **Reintentar**.

**Selector memoizado (selectors.js)**

Se creó un selector con createSelector que deriva el **Top 5 de blueprints por cantidad de puntos** a partir del estado byAuthor. Solo se recalcula cuando los datos cambian, evitando renders innecesarios.

**Componentes y páginas**

- BlueprintCanvas — dibuja los puntos y segmentos del blueprint en un <canvas>. Se agregó **escalado automático** para que los puntos siempre llenen el área visible independientemente de sus coordenadas reales.
- BlueprintForm — formulario reutilizable para crear (modo POST) o editar (modo PUT) blueprints. Cambia de modo automáticamente según si hay un blueprint abierto en el canvas.
- BlueprintList — tabla con nombre, cantidad de puntos, botones Open y Delete.
- BlueprintsPage — página principal que integra todo: búsqueda por autor, tabla, canvas, Top 5 y formulario.
- PrivateRoute — componente guardia que lee el token de localStorage y redirige a /login si no existe. Protege tanto / como /blueprints/:author/:name.
- LoginPage — formulario de login que llama a POST /auth/login, guarda el access_token en localStorage y navega a / al autenticarse.

**Autenticación**

El apiClient.js tiene un interceptor de request que adjunta automáticamente el token JWT en el header Authorization: Bearer <token> en cada petición, y un interceptor de response que limpia el token del storage si el backend responde 401.

Los usuarios disponibles (definidos en el backend) son:
- student / student123
- assistant / assistant123

---

### Evidencias de funcionamiento

**1. Página de login (sin autenticar)**

Al entrar a http://localhost:5173 sin token, <PrivateRoute> redirige automáticamente a /login.
![](img/login%20sin%20ingresar.png)

**2. Login exitoso**

Se ingresa con student / student123 y el sistema redirige a la página principal.

![](img/datosingresadoslogin.png)

**3. Página principal — lista de blueprints**

Se escribe un autor (ej. john) y se hace click en **Get blueprints**. Aparece la tabla con sus blueprints, el conteo de puntos y el total.

![](img/valoresjohn.png)

**4. Blueprint graficado en el canvas**

Al hacer click en **Open** de un blueprint, el canvas lo dibuja escalado para llenar el área.
![](img/clickopen.png)

**5. Top 5 blueprints**

Con blueprints cargados de varios autores, el panel de Top 5 muestra los de mayor cantidad de puntos.

![](img/top5.png)

**6. Crear un blueprint nuevo**

Sin ningún blueprint abierto, aparece el formulario de creación. Se completan autor, nombre y puntos en JSON y se guarda.

![](img/noblueprintabierto.png)

![](img/nuevoblueprint.png)

**7. Editar un blueprint (PUT)**

Con un blueprint abierto en el canvas, el formulario cambia a modo edición con los datos precargados.

![](img/casadejohneditada.png)

**8. Eliminar un blueprint (DELETE)**

Al hacer click en **Delete** y confirmar, el blueprint desaparece de la tabla.

![](img/garageliminado.png)

**9. Ruta protegida redirige a login**

Si se borra el token (localStorage.removeItem('token')) y se recarga, la app regresa al login.


**10. Tests pasando**

bash
npm test

![](img/testsaprobados.png)

**11. Build exitoso**

bash
npm run build


![](img/buildexitoso.png)