import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-aside',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './aside.html',
})
export class Aside {

  @Input() collapsed = true;
  @Output() collapsedChange = new EventEmitter<boolean>();

  expandedIndex: number | null = null;

  menuItems = [
    {
      label: 'Buses',
      icon: 'pi pi-truck',
      routerLink: '/buses',
      children: [
        { label: 'Listado', routerLink: '/buses' },
        { label: 'Crear', routerLink: '/buses/new' }
      ]
    },
    {
      label: 'Rutas',
      icon: 'pi pi-map',
      routerLink: '/routes',
      children: [
        { label: 'Listado', routerLink: '/routes' },
        { label: 'Crear', routerLink: '/routes/new' },
        { label: 'Paradas por ruta', routerLink: '/route-stops' },
        { label: 'Asignar parada', routerLink: '/route-stops/new' }
      ]
    },
    {
      label: 'Paradas',
      icon: 'pi pi-flag',
      routerLink: '/stops',
      children: [
        { label: 'Listado', routerLink: '/stops' },
        { label: 'Crear', routerLink: '/stops/new' }
      ]
    },
    {
      label: 'Estudiantes',
      icon: 'pi pi-user',
      routerLink: '/students',
      children: [
        { label: 'Listado', routerLink: '/students' },
        { label: 'Crear', routerLink: '/students/new' }
      ]
    },
    {
      label: 'Acudientes',
      icon: 'pi pi-user-plus',
      routerLink: '/guardians',
      children: [
        { label: 'Listado', routerLink: '/guardians' },
        { label: 'Crear', routerLink: '/guardians/new' }
      ]
    },
    {
      label: 'Conductores',
      icon: 'pi pi-id-card',
      routerLink: '/drivers',
      children: [
        { label: 'Listado', routerLink: '/drivers' },
        { label: 'Crear', routerLink: '/drivers/new' }
      ]
    },
    {
      label: 'Asignación',
      icon: 'pi pi-directions',
      routerLink: '/route-assignments',
      children: [
        { label: 'Ver', routerLink: '/route-assignments' },
        { label: 'Nueva', routerLink: '/route-assignments/new' }
      ]
    },
    {
      label: 'Asistencia',
      icon: 'pi pi-calendar-clock',
      routerLink: '/attendance',
      children: [
        { label: 'Listado', routerLink: '/attendance' },
        { label: 'Registrar', routerLink: '/attendance/new' }
      ]
    },
    {
      label: 'Incidentes',
      icon: 'pi pi-exclamation-triangle',
      routerLink: '/incidents',
      children: [
        { label: 'Listado', routerLink: '/incidents' },
        { label: 'Registrar', routerLink: '/incidents/new' }
      ]
    },
    {
      label: 'Itinerarios',
      icon: 'pi pi-compass',
      routerLink: '/itineraries',
      children: [
        { label: 'Listado', routerLink: '/itineraries' },
        { label: 'Crear', routerLink: '/itineraries/new' },
        { label: 'Horarios de paradas', routerLink: '/itinerary-stop-schedules' },
        { label: 'Asignar horario', routerLink: '/itinerary-stop-schedules/new' }
      ]
    },
    {
      label: 'Mantenimiento',
      icon: 'pi pi-wrench',
      routerLink: '/bus-maintenance',
      children: [
        { label: 'Listado', routerLink: '/bus-maintenance' },
        { label: 'Registrar', routerLink: '/bus-maintenance/new' }
      ]
    }
  ];

  toggleMenu() {
    this.collapsed = !this.collapsed;
    this.collapsedChange.emit(this.collapsed);
    if (this.collapsed) {
      this.expandedIndex = null;
    }
  }

  toggleSection(index: number) {
    if (this.collapsed) {
      return;
    }
    this.expandedIndex = this.expandedIndex === index ? null : index;
  }
}
