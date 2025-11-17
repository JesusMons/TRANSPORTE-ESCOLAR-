import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { BusService } from '../../services/bus.service';
import { RouteService } from '../../services/route.service';
import { MaintenanceService } from '../../services/maintenance.service';
import { IncidenceService } from '../../services/incidence.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  stats = {
    buses: 0,
    routes: 0,
    maintenances: 0,
    incidents: 0
  };

  constructor(
    private busService: BusService,
    private routeService: RouteService,
    private maintenanceService: MaintenanceService,
    private incidenceService: IncidenceService
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  get cards() {
    return [
      { title: 'Buses activos', value: this.stats.buses, description: 'Unidades cargadas', color: 'bg-blue-50', accent: 'text-blue-600' },
      { title: 'Rutas', value: this.stats.routes, description: 'Rutas configuradas', color: 'bg-green-50', accent: 'text-green-600' },
      { title: 'Mantenimientos', value: this.stats.maintenances, description: 'Registros existentes', color: 'bg-orange-50', accent: 'text-orange-600' },
      { title: 'Incidencias', value: this.stats.incidents, description: 'Reportes actuales', color: 'bg-red-50', accent: 'text-red-600' }
    ];
  }

  private loadStats(): void {
    forkJoin({
      buses: this.busService.getAllBus(),
      routes: this.routeService.getAllRoutes(),
      maintenances: this.maintenanceService.getAllMaintenances(),
      incidents: this.incidenceService.getAllIncidences()
    }).subscribe({
      next: ({ buses, routes, maintenances, incidents }) => {
        this.stats = {
          buses: buses?.length || 0,
          routes: routes?.length || 0,
          maintenances: maintenances?.length || 0,
          incidents: incidents?.length || 0
        };
      },
      error: () => {
        // Si falla, mantenemos los contadores en 0
        this.stats = { buses: 0, routes: 0, maintenances: 0, incidents: 0 };
      }
    });
  }
}
