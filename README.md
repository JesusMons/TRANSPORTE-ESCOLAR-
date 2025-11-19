## Transporte: Front + Back

Aplicación de gestión de rutas y asistencia de transporte escolar. Consta de un backend REST en Node/Express + Sequelize y un frontend en Angular que consume los endpoints con JWT.

### Estructura
- `back1/`: API REST (Express + Sequelize).
- `front/`: SPA en Angular 20.

### Requisitos
- Node 20+
- MySQL/Postgres/MSSQL/Oracle (configurable via `.env`)
- npm

### Configuración del backend (`back1/`)
1) Instalar dependencias: `npm install`
2) Crear archivo `.env` (ejemplo):
   ```
   PORT=4000
   DB_ENGINE=mysql          # postgres | mssql | oracle | mysql
   MYSQL_DB_HOST=localhost
   MYSQL_DB_USER=root
   MYSQL_DB_PASSWORD=tu_clave
   MYSQL_DB_NAME=labclinico
   MYSQL_DB_PORT=3306
   JWT_SECRET=alguna_clave
   ```
3) Construir y/o correr:
   - Desarrollo (ts-node + nodemon): `npm run dev`
   - Build a JS: `npm run build`
4) (Opcional) Datos de prueba: `npm run seed`

### Configuración del frontend (`front/`)
1) Instalar dependencias: `npm install`
2) Ajustar `baseUrl` del API en los servicios si cambia el host/puerto (`http://localhost:4000/api/...`).
3) Ejecutar:
   - Desarrollo: `ng s` (sirve en `http://localhost:4200`)

### Integración front–back
- Backend expone rutas en `http://localhost:4000/api` y permite CORS para `http://localhost:4200`.
- Front consume esos endpoints (`src/app/services/*`) y envía `Authorization: Bearer <token>`.
- Interceptor `auth.interceptor.ts` cierra sesión ante `401` y redirige a login; guard `authguard.ts` protege rutas privadas.

### Scripts útiles
- Backend: `npm run dev`, `npm run build`, `npm run seed`
- Frontend: `ng s`

### Notas
- Variables sensibles (DB, JWT) van en `.env` y no deben versionarse.
- Si despliegas en otros dominios/puertos, ajusta CORS en `back1/src/config/index.ts` y la URL base en los servicios de Angular.
