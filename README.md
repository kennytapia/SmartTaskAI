# SmartTask AI

Proyecto de evaluación final de la asignatura Framework de
Desarrollo e Inteligencia Artificial - Universidad Mayor.

Autor: Kenny Tapia.

## Descripción

Aplicación web orientada a la gestión de tareas, con
autenticación JWT, roles de usuario y administrador,
una API REST y un asistente de inteligencia artificial
para recomendar prioridades.

## Tecnologías

- Node.js
- Express
- SQLite
- Drizzle ORM
- TensorFlow.js
- JWT
- bcryptjs
- Helmet
- express-validator
- HTML, CSS y JavaScript
- Git

## Instalación

Se recomienda utilizar Node.js 26, versión utilizada
durante el desarrollo y las pruebas.

1. Descargar o clonar el repositorio.
2. Abrir la carpeta del proyecto en Visual Studio Code.
3. Instalar las dependencias:

```powershell
npm.cmd ci
```

4. Generar el archivo de configuración local:

```powershell
node -e "require('node:fs').writeFileSync('.env', 'PORT=3000\nJWT_SECRET='+require('node:crypto').randomBytes(32).toString('hex')+'\nJWT_EXPIRES_IN=1h\n')"
```

5. Iniciar el servidor:

```powershell
node src/app.js
```

SQLite crea automáticamente la base de datos y las tablas.

6. Abrir la aplicación en el navegador:

http://127.0.0.1:3000/app/

## Endpoints de la API

| Método | Ruta | Función |
|---|---|---|
| POST | /api/auth/register | Registrar usuario |
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/auth/me | Consultar perfil |
| POST | /api/auth/logout | Cerrar sesión |
| POST | /api/tasks | Crear tarea |
| GET | /api/tasks | Consultar tareas propias |
| PUT | /api/tasks/:id | Modificar tarea |
| DELETE | /api/tasks/:id | Eliminar tarea |
| GET | /api/admin/users | Consultar usuarios |
| GET | /api/admin/tasks | Consultar todas las tareas |
| PUT | /api/admin/users/:id/role | Cambiar rol |
| DELETE | /api/admin/users/:id | Eliminar usuario |
| PUT | /api/admin/tasks/:id | Modificar cualquier tarea |
| DELETE | /api/admin/tasks/:id | Eliminar cualquier tarea |
| POST | /api/ai/priority | Recomendar prioridad |

Las rutas protegidas requieren un token Bearer JWT.

## Roles

Usuario: administra sus propias tareas y utiliza la IA.

Administrador: puede consultar y gestionar usuarios
y tareas mediante los endpoints administrativos.

Para crear el primer administrador, registrar una cuenta
y asignar su rol localmente mediante el ORM. Reemplazar
el correo del ejemplo por el de esa cuenta:

```powershell
node -e "const db=require('./src/config/orm'); const {users}=require('./src/models/schema'); const {eq}=require('drizzle-orm'); console.log(db.update(users).set({role:'administrador'}).where(eq(users.email,'admin@example.com')).returning({id:users.id,role:users.role}).get())"
```

## Inteligencia artificial

La funcionalidad de IA utiliza TensorFlow.js y un
clasificador KNN con 18 ejemplos etiquetados.

Considera los días restantes y la importancia de la tarea
para recomendar una prioridad alta, media o baja.

La recomendación es orientativa y no se almacena
automáticamente en las tareas.

## Seguridad

- Contraseñas protegidas mediante hash bcrypt.
- Autenticación y revocación de tokens JWT.
- Control de permisos según roles y propietario.
- Validación de entradas.
- Consultas mediante ORM.
- Escape de datos y uso de textContent.
- Cabeceras de seguridad mediante Helmet.
- Variables de entorno excluidas del repositorio.

## Pruebas

Se realizaron pruebas funcionales de registro, login,
CRUD, recomendaciones de IA, validación de datos,
permisos administrativos y revocación de tokens.

## Limitaciones

Proyecto académico ejecutado en un entorno local.
Requiere pruebas adicionales y ajustes de seguridad y
rendimiento antes de utilizarse en producción.