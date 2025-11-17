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
import { IncidenceService } from '../../../services/incidence.service';
import { IncidenceI } from '../../../models/incidence.models';
import { BusService } from '../../../services/bus.service';
import { RouteService } from '../../../services/route.service';
import { BusI } from '../../../models/bus.models';
import { RouteI } from '../../../models/route.models';

@Component({
  selector: 'app-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  incidences: IncidenceI[] = [];
  filteredIncidences: IncidenceI[] = [];
  selectedIncidence: IncidenceI | null = null;
  buses: BusI[] = [];
  routes: RouteI[] = [];
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  severityFilter: 'ALL' | 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA' = 'ALL';
  routeFilter = '';

  constructor(
    private incidenceService: IncidenceService,
    private busService: BusService,
    private routeService: RouteService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadIncidences();
  }

  private loadLookups(): void {
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
  }

  loadIncidences(): void {
    this.loading = true;
    this.incidenceService.getAllIncidences().subscribe({
      next: (list) => {
        this.incidences = list;
        this.applyFilters();
        this.incidenceService.updateLocalIncidences(list);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading incidences:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar incidencias' });
        this.loading = false;
      }
    });
  }

  deleteIncidence(inc: IncidenceI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la incidencia #${inc.id}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (inc.id) {
          this.incidenceService.deactivateIncidence(inc.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Incidencia eliminada correctamente' });
              this.loadIncidences();
            },
            error: (error) => {
              console.error('Error deleting incidence:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar la incidencia' });
            }
          });
        }
      }
    });
  }

  openDetails(inc: IncidenceI): void {
    this.selectedIncidence = inc;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(inc: IncidenceI): Record<string, boolean> {
    const status = (inc.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(inc: IncidenceI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (inc.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const severityFilter = (this.severityFilter || 'ALL').toString().trim().toUpperCase();
    const routeFilter = (this.routeFilter || '').trim().toLowerCase();

    this.filteredIncidences = (this.incidences || []).filter((i) => {
      const status = (i.status || '').toString().trim().toUpperCase();
      const severity = (i.severity || '').toString().trim().toUpperCase();
      const routeName = this.routeLabel(i).toLowerCase();

      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesSeverity = severityFilter === 'ALL' || severity === severityFilter;
      const matchesRoute = !routeFilter || routeName.includes(routeFilter);

      return matchesStatus && matchesSeverity && matchesRoute;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.severityFilter = 'ALL';
    this.routeFilter = '';
    this.applyFilters();
  }

  busLabel(inc: IncidenceI): string {
    const b = this.buses.find((x) => x.id === inc.busId);
    return b?.plate || inc.busId.toString();
  }

  routeLabel(inc: IncidenceI): string {
    const r = this.routes.find((x) => x.id === inc.routeId);
    return r?.name || inc.routeId.toString();
  }
}
