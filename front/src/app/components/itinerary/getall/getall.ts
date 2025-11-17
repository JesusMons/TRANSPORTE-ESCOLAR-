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
import { ItineraryService } from '../../../services/itinerary.service';
import { ItineraryI } from '../../../models/itinerary.models';
import { RouteService } from '../../../services/route.service';
import { BusService } from '../../../services/bus.service';
import { DriverService } from '../../../services/driver.service';
import { RouteI } from '../../../models/route.models';
import { BusI } from '../../../models/bus.models';
import { DriverI } from '../../../models/driver.models';

@Component({
  selector: 'app-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  itineraries: ItineraryI[] = [];
  filteredItineraries: ItineraryI[] = [];
  selectedItinerary: ItineraryI | null = null;
  routes: RouteI[] = [];
  buses: BusI[] = [];
  drivers: DriverI[] = [];
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  routeFilter = '';

  constructor(
    private itineraryService: ItineraryService,
    private routeService: RouteService,
    private busService: BusService,
    private driverService: DriverService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadItineraries();
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
    this.driverService.getAllDrivers().subscribe((d) => (this.drivers = d || []));
  }

  loadItineraries(): void {
    this.loading = true;
    this.itineraryService.getAllItineraries().subscribe({
      next: (list) => {
        this.itineraries = list;
        this.applyFilters();
        this.itineraryService.updateLocalItineraries(list);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading itineraries:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar itinerarios' });
        this.loading = false;
      }
    });
  }

  deleteItinerary(it: ItineraryI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el itinerario #${it.id}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (it.id) {
          this.itineraryService.deactivateItinerary(it.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Itinerario eliminado correctamente' });
              this.loadItineraries();
            },
            error: (error) => {
              console.error('Error deleting itinerary:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar el itinerario' });
            }
          });
        }
      }
    });
  }

  openDetails(it: ItineraryI): void {
    this.selectedItinerary = it;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(it: ItineraryI): Record<string, boolean> {
    const status = (it.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(it: ItineraryI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (it.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const routeFilter = (this.routeFilter || '').trim().toLowerCase();

    this.filteredItineraries = (this.itineraries || []).filter((i) => {
      const status = (i.status || '').toString().trim().toUpperCase();
      const routeName = this.routeLabel(i).toLowerCase();
      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesRoute = !routeFilter || routeName.includes(routeFilter);
      return matchesStatus && matchesRoute;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.routeFilter = '';
    this.applyFilters();
  }

  routeLabel(it: ItineraryI): string {
    const r = this.routes.find((x) => x.id === it.routeId);
    return r?.name || it.routeId.toString();
  }

  busLabel(it: ItineraryI): string {
    const b = this.buses.find((x) => x.id === it.busId);
    return b?.plate || it.busId.toString();
  }

  driverLabel(it: ItineraryI): string {
    const d = this.drivers.find((x) => x.id === it.driverId);
    return d?.name || it.driverId.toString();
  }
}
