import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { BadgeModule } from 'primeng/badge';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { RouteStopService } from '../../../services/route-stop.service';
import { RouteStopI } from '../../../models/route-stop.models';
import { RouteService } from '../../../services/route.service';
import { StopService } from '../../../services/stop.service';
import { RouteI } from '../../../models/route.models';
import { StopI } from '../../../models/stop.models';

@Component({
  selector: 'app-route-stop-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  routeStops: RouteStopI[] = [];
  filteredRouteStops: RouteStopI[] = [];
  selected: RouteStopI | null = null;
  routes: RouteI[] = [];
  stops: StopI[] = [];
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  routeFilter = '';
  stopFilter = '';

  constructor(
    private routeStopService: RouteStopService,
    private routeService: RouteService,
    private stopService: StopService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadRouteStops();
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.stopService.getAllStops().subscribe((s) => (this.stops = s || []));
  }

  loadRouteStops(): void {
    this.loading = true;
    this.routeStopService.getAllRouteStops().subscribe({
      next: (list) => {
        this.routeStops = list;
        this.applyFilters();
        this.routeStopService.updateLocalRouteStops(list);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading route stops:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar paradas de ruta' });
        this.loading = false;
      }
    });
  }

  deleteRouteStop(item: RouteStopI): void {
    this.confirmationService.confirm({
      message: `¿Eliminar la parada ${this.stopLabel(item)} de la ruta ${this.routeLabel(item)}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (item.routeId && item.stopId !== undefined) {
          this.routeStopService.deactivateRouteStop(item.routeId, item.stopId).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Parada eliminada correctamente' });
              this.loadRouteStops();
            },
            error: (error) => {
              console.error('Error deleting route stop:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar la parada' });
            }
          });
        }
      }
    });
  }

  openDetails(item: RouteStopI): void {
    this.selected = item;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(item: RouteStopI): Record<string, boolean> {
    const status = (item.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(item: RouteStopI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (item.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const routeFilter = (this.routeFilter || '').trim().toLowerCase();
    const stopFilter = (this.stopFilter || '').trim().toLowerCase();

    this.filteredRouteStops = (this.routeStops || []).filter((i) => {
      const status = (i.status || '').toString().trim().toUpperCase();
      const routeName = this.routeLabel(i).toLowerCase();
      const stopName = this.stopLabel(i).toLowerCase();

      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesRoute = !routeFilter || routeName.includes(routeFilter);
      const matchesStop = !stopFilter || stopName.includes(stopFilter);

      return matchesStatus && matchesRoute && matchesStop;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.routeFilter = '';
    this.stopFilter = '';
    this.applyFilters();
  }

  routeLabel(item: RouteStopI): string {
    const r = this.routes.find((x) => x.id === item.routeId);
    return r?.name || item.routeId.toString();
  }

  stopLabel(item: RouteStopI): string {
    const s = this.stops.find((x) => x.id === item.stopId);
    return s?.name || item.stopId.toString();
  }
}
