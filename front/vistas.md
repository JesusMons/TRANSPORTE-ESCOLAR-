# Vistas de la aplicación

Guía de pantallas para cada módulo. Todas las vistas CRUD están protegidas por `AuthGuard`, por lo que primero se debe iniciar sesión; de lo contrario, no se muestra el resto de la aplicación.

## Autenticación

### Inicia sesión con credenciales
- Ruta: `/` y `/login`.
- Propósito: bloquear el acceso hasta validar las credenciales.
- Elementos: correo, contraseña, botón de acceso y redirección a `/home` al éxito.
- Captura: ![Inicia sesión con credenciales](TODO-login.png)

### Registro
- Ruta: `/register`.
- Propósito: alta de nuevos usuarios para permitir el acceso.
- Elementos: campos básicos de usuario y botón de crear cuenta.
- Captura: ![Registro](TODO-register.png)

## Inicio
- Ruta: `/home`.
- Propósito: bienvenida o panel posterior al login.
- Elementos: navegación hacia los módulos listados abajo.
- Captura: ![Inicio](TODO-home.png)

## Buses
- **Mostrar buses** (`/buses`): tabla con placa, capacidad, kilometraje, modelo, marca, año, color, estado y fechas de mantenimiento. ![Mostrar buses](TODO-buses-list.png)
- **Crear bus** (`/buses/new`): formulario para placa, capacidad, kilometraje, marca/modelo/año/color, estado y próximas fechas. ![Crear bus](TODO-buses-create.png)
- **Editar bus** (`/buses/edit/:id`): misma estructura que crear con datos cargados. ![Editar bus](TODO-buses-edit.png)
- **Eliminar bus** (`/buses/delete/:id`): confirmación antes de borrar el registro. ![Eliminar bus](TODO-buses-delete.png)

## Rutas
- **Mostrar rutas** (`/routes`): listado con nombre, origen, destino, bus/driver asignados y estado. ![Mostrar rutas](TODO-routes-list.png)
- **Crear ruta** (`/routes/new`): formulario para nombre, puntos de inicio/fin y asignación opcional de bus/conductor. ![Crear ruta](TODO-routes-create.png)
- **Editar ruta** (`/routes/edit/:id`): edición de la ruta existente con los mismos campos. ![Editar ruta](TODO-routes-edit.png)
- **Eliminar ruta** (`/routes/delete/:id`): confirmación y advertencia de impactos en asignaciones. ![Eliminar ruta](TODO-routes-delete.png)

## Paradas
- **Mostrar paradas** (`/stops`): tabla con nombre, dirección, referencia, orden y estado. ![Mostrar paradas](TODO-stops-list.png)
- **Crear parada** (`/stops/new`): formulario para nombre, dirección, referencia, orden sugerido y estado. ![Crear parada](TODO-stops-create.png)
- **Editar parada** (`/stops/edit/:id`): ajuste de metadatos de la parada. ![Editar parada](TODO-stops-edit.png)
- **Eliminar parada** (`/stops/delete/:id`): confirmación antes de removerla de rutas. ![Eliminar parada](TODO-stops-delete.png)

## Estudiantes
- **Mostrar estudiantes** (`/students`): listado con nombre/apellidos, documento, acudiente, grado, contacto, estado y alertas (alergias). ![Mostrar estudiantes](TODO-students-list.png)
- **Crear estudiante** (`/students/new`): formulario para datos personales, acudiente, grado, contacto y estado. ![Crear estudiante](TODO-students-create.png)
- **Editar estudiante** (`/students/edit/:id`): actualización de datos y contactos de emergencia. ![Editar estudiante](TODO-students-edit.png)
- **Eliminar estudiante** (`/students/delete/:id`): confirmación y nota sobre pérdida de historiales asociados. ![Eliminar estudiante](TODO-students-delete.png)

## Acudientes
- **Mostrar acudientes** (`/guardians`): tabla con nombre, documento, teléfono, correo, relación y estado. ![Mostrar acudientes](TODO-guardians-list.png)
- **Crear acudiente** (`/guardians/new`): formulario para datos personales y medios de contacto. ![Crear acudiente](TODO-guardians-create.png)
- **Editar acudiente** (`/guardians/edit/:id`): corrección de datos existentes. ![Editar acudiente](TODO-guardians-edit.png)
- **Eliminar acudiente** (`/guardians/delete/:id`): confirmación antes de desvincularlo de estudiantes. ![Eliminar acudiente](TODO-guardians-delete.png)

## Conductores
- **Mostrar conductores** (`/drivers`): tabla con nombre, documento, licencia y vencimiento, experiencia, bus asignado, estado. ![Mostrar conductores](TODO-drivers-list.png)
- **Crear conductor** (`/drivers/new`): alta con datos personales, licencia, contacto y estado. ![Crear conductor](TODO-drivers-create.png)
- **Editar conductor** (`/drivers/edit/:id`): actualización de licencia, experiencia y asignación de bus. ![Editar conductor](TODO-drivers-edit.png)
- **Eliminar conductor** (`/drivers/delete/:id`): confirmación antes de liberarlo de rutas. ![Eliminar conductor](TODO-drivers-delete.png)

## Asignación de rutas
- **Mostrar asignaciones** (`/route-assignments`): listado con ruta, bus, conductor, fechas de inicio/fin y estado. ![Mostrar asignaciones](TODO-route-assignments-list.png)
- **Crear asignación** (`/route-assignments/new`): formulario para vincular ruta, bus y conductor con vigencias. ![Crear asignación](TODO-route-assignments-create.png)
- **Editar asignación** (`/route-assignments/edit/:id`): ajuste de vigencias o cambios de bus/conductor. ![Editar asignación](TODO-route-assignments-edit.png)
- **Eliminar asignación** (`/route-assignments/delete/:id`): confirmación y advertencia de impacto en itinerarios. ![Eliminar asignación](TODO-route-assignments-delete.png)

## Paradas por ruta
- **Mostrar paradas de ruta** (`/route-stops`): tabla combinada de ruta, parada, posición, hora estimada y estado. ![Mostrar paradas de ruta](TODO-route-stops-list.png)
- **Crear parada de ruta** (`/route-stops/new`): selección de ruta/parada, posición y hora sugerida. ![Crear parada de ruta](TODO-route-stops-create.png)
- **Editar parada de ruta** (`/route-stops/edit/:routeId/:stopId`): permite reordenar o actualizar horario. ![Editar parada de ruta](TODO-route-stops-edit.png)
- **Eliminar parada de ruta** (`/route-stops/delete/:routeId/:stopId`): confirmación al sacar la parada de la ruta. ![Eliminar parada de ruta](TODO-route-stops-delete.png)

## Asistencia
- **Mostrar asistencia** (`/attendance`): listado por estudiante, ruta, bus, fecha/hora y estado. ![Mostrar asistencia](TODO-attendance-list.png)
- **Registrar asistencia** (`/attendance/new`): formulario para marcar asistencia manual con vínculos a estudiante/ruta/bus. ![Registrar asistencia](TODO-attendance-create.png)
- **Editar asistencia** (`/attendance/edit/:id`): correcciones de fecha, hora o estado. ![Editar asistencia](TODO-attendance-edit.png)
- **Eliminar asistencia** (`/attendance/delete/:id`): confirmación para retirar el registro. ![Eliminar asistencia](TODO-attendance-delete.png)

## Incidentes
- **Mostrar incidentes** (`/incidents`): tabla con bus, ruta, descripción, severidad, fechas de reporte/resolución y estado. ![Mostrar incidentes](TODO-incidents-list.png)
- **Crear incidente** (`/incidents/new`): captura de descripción, severidad, ruta/bus, reportado por y acciones. ![Crear incidente](TODO-incidents-create.png)
- **Editar incidente** (`/incidents/edit/:id`): actualización del estado, acciones tomadas y fechas. ![Editar incidente](TODO-incidents-edit.png)
- **Eliminar incidente** (`/incidents/delete/:id`): confirmación y recordatorio de pérdida de historial. ![Eliminar incidente](TODO-incidents-delete.png)

## Itinerarios
- **Mostrar itinerarios** (`/itineraries`): listado con ruta, fecha, horas de salida/llegada, conductor, bus y estado. ![Mostrar itinerarios](TODO-itineraries-list.png)
- **Crear itinerario** (`/itineraries/new`): programación de ruta, fecha, horario, bus y conductor, con notas opcionales. ![Crear itinerario](TODO-itineraries-create.png)
- **Editar itinerario** (`/itineraries/edit/:id`): ajuste de horarios o recursos asignados. ![Editar itinerario](TODO-itineraries-edit.png)
- **Eliminar itinerario** (`/itineraries/delete/:id`): confirmación y advertencia sobre horarios vinculados. ![Eliminar itinerario](TODO-itineraries-delete.png)

## Horarios de paradas por itinerario
- **Mostrar horarios** (`/itinerary-stop-schedules`): tabla con itinerario, parada, hora programada y estado. ![Mostrar horarios](TODO-itinerary-stop-schedules-list.png)
- **Crear horario** (`/itinerary-stop-schedules/new`): definir hora programada por parada dentro del itinerario. ![Crear horario](TODO-itinerary-stop-schedules-create.png)
- **Editar horario** (`/itinerary-stop-schedules/edit/:itineraryId/:stopId`): ajuste puntual de horas y estado. ![Editar horario](TODO-itinerary-stop-schedules-edit.png)
- **Eliminar horario** (`/itinerary-stop-schedules/delete/:itineraryId/:stopId`): confirmación al quitar la parada del cronograma. ![Eliminar horario](TODO-itinerary-stop-schedules-delete.png)

## Mantenimiento de buses
- **Mostrar mantenimientos** (`/bus-maintenance`): listado con bus, tipo (preventivo/correctivo/inspección), fecha, odómetro, costo, mecánico y estado. ![Mostrar mantenimientos](TODO-bus-maintenance-list.png)
- **Crear mantenimiento** (`/bus-maintenance/new`): registro de servicio realizado, costos, fechas y próximos vencimientos. ![Crear mantenimiento](TODO-bus-maintenance-create.png)
- **Editar mantenimiento** (`/bus-maintenance/edit/:id`): actualización de costos, fechas o notas del servicio. ![Editar mantenimiento](TODO-bus-maintenance-edit.png)
- **Eliminar mantenimiento** (`/bus-maintenance/delete/:id`): confirmación antes de borrar el historial almacenado. ![Eliminar mantenimiento](TODO-bus-maintenance-delete.png)
