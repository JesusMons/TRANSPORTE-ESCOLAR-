import { Routes } from '@angular/router';

// Buses
import { Getall as BusGetall } from './components/bus/getall/getall';
import { Create as BusCreate } from './components/bus/create/create';
import { Update as BusUpdate } from './components/bus/update/update';
import { Delete as BusDelete } from './components/bus/delete/delete';

// Rutas
import { Getall as RouteGetall } from './components/route/getall/getall';
import { Create as RouteCreate } from './components/route/create/create';
import { Update as RouteUpdate } from './components/route/update/update';
import { Delete as RouteDelete } from './components/route/delete/delete';

// Paradas
import { Getall as StopGetall } from './components/stop/getall/getall';
import { Create as StopCreate } from './components/stop/create/create';
import { Update as StopUpdate } from './components/stop/update/update';
import { Delete as StopDelete } from './components/stop/delete/delete';

// Estudiantes
import { Getall as StudentGetall } from './components/student/getall/getall';
import { Create as StudentCreate } from './components/student/create/create';
import { Update as StudentUpdate } from './components/student/update/update';
import { Delete as StudentDelete } from './components/student/delete/delete';

// Acudientes
import { Getall as GuardianGetall } from './components/guardian/getall/getall';
import { Create as GuardianCreate } from './components/guardian/create/create';
import { Update as GuardianUpdate } from './components/guardian/update/update';
import { Delete as GuardianDelete } from './components/guardian/delete/delete';

// Conductores
import { Getall as DriverGetall } from './components/driver/getall/getall';
import { Create as DriverCreate } from './components/driver/create/create';
import { Update as DriverUpdate } from './components/driver/update/update';
import { Delete as DriverDelete } from './components/driver/delete/delete';

// Asignación de rutas
import { Getall as RouteAssignmentGetall } from './components/route-assignment/getall/getall';
import { Create as RouteAssignmentCreate } from './components/route-assignment/create/create';
import { Update as RouteAssignmentUpdate } from './components/route-assignment/update/update';
import { Delete as RouteAssignmentDelete } from './components/route-assignment/delete/delete';

// Paradas de ruta
import { Getall as RouteStopGetall } from './components/route-stop/getall/getall';
import { Create as RouteStopCreate } from './components/route-stop/create/create';
import { Update as RouteStopUpdate } from './components/route-stop/update/update';
import { Delete as RouteStopDelete } from './components/route-stop/delete/delete';
// Asistencia
import { Getall as AttendanceGetall } from './components/attendance/getall/getall';
import { Create as AttendanceCreate } from './components/attendance/create/create';
import { Update as AttendanceUpdate } from './components/attendance/update/update';
import { Delete as AttendanceDelete } from './components/attendance/delete/delete';

// Incidentes
import { Getall as IncidentGetall } from './components/incident/getall/getall';
import { Create as IncidentCreate } from './components/incident/create/create';
import { Update as IncidentUpdate } from './components/incident/update/update';
import { Delete as IncidentDelete } from './components/incident/delete/delete';

// Itinerarios
import { Getall as ItineraryGetall } from './components/itinerary/getall/getall';
import { Create as ItineraryCreate } from './components/itinerary/create/create';
import { Update as ItineraryUpdate } from './components/itinerary/update/update';
import { Delete as ItineraryDelete } from './components/itinerary/delete/delete';

// Mantenimiento de buses
import { Getall as BusMaintenanceGetall } from './components/bus-maintenance/getall/getall';
import { Create as BusMaintenanceCreate } from './components/bus-maintenance/create/create';
import { Update as BusMaintenanceUpdate } from './components/bus-maintenance/update/update';
import { Delete as BusMaintenanceDelete } from './components/bus-maintenance/delete/delete';

// Horarios de paradas por itinerario
import { Getall as ItineraryStopScheduleGetall } from './components/itinerary-stop-schedule/getall/getall';
import { Create as ItineraryStopScheduleCreate } from './components/itinerary-stop-schedule/create/create';
import { Update as ItineraryStopScheduleUpdate } from './components/itinerary-stop-schedule/update/update';
import { Delete as ItineraryStopScheduleDelete } from './components/itinerary-stop-schedule/delete/delete';
import { Home } from './components/home/home';
import { Login } from './components/auth/login/login';
import { Register } from './components/auth/register/register';
import { AuthGuard } from './guards/authguard';

export const routes: Routes = [
  // Página inicial -> Login (no protegida)
  { path: '', component: Login },

  // Home protegida
  { path: 'home', component: Home, canActivate: [AuthGuard] },

  // Buses
  { path: 'buses', component: BusGetall, canActivate: [AuthGuard] },
  { path: 'buses/new', component: BusCreate, canActivate: [AuthGuard] },
  { path: 'buses/edit/:id', component: BusUpdate, canActivate: [AuthGuard] },
  { path: 'buses/delete/:id', component: BusDelete, canActivate: [AuthGuard] },

  // Rutas
  { path: 'routes', component: RouteGetall, canActivate: [AuthGuard] },
  { path: 'routes/new', component: RouteCreate, canActivate: [AuthGuard] },
  { path: 'routes/edit/:id', component: RouteUpdate, canActivate: [AuthGuard] },
  { path: 'routes/delete/:id', component: RouteDelete, canActivate: [AuthGuard] },

  // Paradas
  { path: 'stops', component: StopGetall, canActivate: [AuthGuard] },
  { path: 'stops/new', component: StopCreate, canActivate: [AuthGuard] },
  { path: 'stops/edit/:id', component: StopUpdate, canActivate: [AuthGuard] },
  { path: 'stops/delete/:id', component: StopDelete, canActivate: [AuthGuard] },

  // Estudiantes
  { path: 'students', component: StudentGetall, canActivate: [AuthGuard] },
  { path: 'students/new', component: StudentCreate, canActivate: [AuthGuard] },
  { path: 'students/edit/:id', component: StudentUpdate, canActivate: [AuthGuard] },
  { path: 'students/delete/:id', component: StudentDelete, canActivate: [AuthGuard] },

  // Acudientes
  { path: 'guardians', component: GuardianGetall, canActivate: [AuthGuard] },
  { path: 'guardians/new', component: GuardianCreate, canActivate: [AuthGuard] },
  { path: 'guardians/edit/:id', component: GuardianUpdate, canActivate: [AuthGuard] },
  { path: 'guardians/delete/:id', component: GuardianDelete, canActivate: [AuthGuard] },

  // Conductores
  { path: 'drivers', component: DriverGetall, canActivate: [AuthGuard] },
  { path: 'drivers/new', component: DriverCreate, canActivate: [AuthGuard] },
  { path: 'drivers/edit/:id', component: DriverUpdate, canActivate: [AuthGuard] },
  { path: 'drivers/delete/:id', component: DriverDelete, canActivate: [AuthGuard] },

  // Asignación de rutas
  { path: 'route-assignments', component: RouteAssignmentGetall, canActivate: [AuthGuard] },
  { path: 'route-assignments/new', component: RouteAssignmentCreate, canActivate: [AuthGuard] },
  { path: 'route-assignments/edit/:id', component: RouteAssignmentUpdate, canActivate: [AuthGuard] },
  { path: 'route-assignments/delete/:id', component: RouteAssignmentDelete, canActivate: [AuthGuard] },

  // Paradas de ruta
  { path: 'route-stops', component: RouteStopGetall, canActivate: [AuthGuard] },
  { path: 'route-stops/new', component: RouteStopCreate, canActivate: [AuthGuard] },
  { path: 'route-stops/edit/:routeId/:stopId', component: RouteStopUpdate, canActivate: [AuthGuard] },
  { path: 'route-stops/delete/:routeId/:stopId', component: RouteStopDelete, canActivate: [AuthGuard] },

  // Asistencia
  { path: 'attendance', component: AttendanceGetall, canActivate: [AuthGuard] },
  { path: 'attendance/new', component: AttendanceCreate, canActivate: [AuthGuard] },
  { path: 'attendance/edit/:id', component: AttendanceUpdate, canActivate: [AuthGuard] },
  { path: 'attendance/delete/:id', component: AttendanceDelete, canActivate: [AuthGuard] },

  // Incidentes
  { path: 'incidents', component: IncidentGetall, canActivate: [AuthGuard] },
  { path: 'incidents/new', component: IncidentCreate, canActivate: [AuthGuard] },
  { path: 'incidents/edit/:id', component: IncidentUpdate, canActivate: [AuthGuard] },
  { path: 'incidents/delete/:id', component: IncidentDelete, canActivate: [AuthGuard] },

  // Itinerarios
  { path: 'itineraries', component: ItineraryGetall, canActivate: [AuthGuard] },
  { path: 'itineraries/new', component: ItineraryCreate, canActivate: [AuthGuard] },
  { path: 'itineraries/edit/:id', component: ItineraryUpdate, canActivate: [AuthGuard] },
  { path: 'itineraries/delete/:id', component: ItineraryDelete, canActivate: [AuthGuard] },

  // Horarios de paradas de itinerario
  { path: 'itinerary-stop-schedules', component: ItineraryStopScheduleGetall, canActivate: [AuthGuard] },
  { path: 'itinerary-stop-schedules/new', component: ItineraryStopScheduleCreate, canActivate: [AuthGuard] },
  { path: 'itinerary-stop-schedules/edit/:itineraryId/:stopId', component: ItineraryStopScheduleUpdate, canActivate: [AuthGuard] },
  { path: 'itinerary-stop-schedules/delete/:itineraryId/:stopId', component: ItineraryStopScheduleDelete, canActivate: [AuthGuard] },

  // Mantenimiento de buses
  { path: 'bus-maintenance', component: BusMaintenanceGetall, canActivate: [AuthGuard] },
  { path: 'bus-maintenance/new', component: BusMaintenanceCreate, canActivate: [AuthGuard] },
  { path: 'bus-maintenance/edit/:id', component: BusMaintenanceUpdate, canActivate: [AuthGuard] },
  { path: 'bus-maintenance/delete/:id', component: BusMaintenanceDelete, canActivate: [AuthGuard] },

  // Authentication (NO protegidas)
  { path: 'login', component: Login },
  { path: 'register', component: Register }
];
