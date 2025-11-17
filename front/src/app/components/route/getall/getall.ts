import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { RouteI } from '../../../models/route.models';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { RouteService } from '../../../services/route.service';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { BadgeModule } from 'primeng/badge';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { BusService } from '../../../services/bus.service';
import { BusI } from '../../../models/bus.models';
import { DriverService } from '../../../services/driver.service';
import { DriverI } from '../../../models/driver.models';

@Component({
  selector: 'app-getall',
  imports: [TableModule, CommonModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  route: RouteI[] = [];
  filteredRoute: RouteI[] = [];
  buses: BusI[] = [];
  drivers: DriverI[] = [];
  loading: boolean = false;
  selectedRoute: RouteI | null = null;
  showDetails = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  plateFilter = '';
  brandFilter = '';

  constructor(
    private routeService: RouteService,
    private busService: BusService,
    private driverService: DriverService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadroute();
  }

  private loadLookups(): void {
    this.busService.getAllBus().subscribe((bus) => (this.buses = bus || []));
    this.driverService.getAllDrivers().subscribe((drivers) => (this.drivers = drivers || []));
  }

  loadroute(): void {
    this.loading = true;
    this.routeService.getAllRoutes().subscribe({
      next: (route) => {
        this.route = route;
        this.applyFilters();
        this.routeService.updateLocalroute(route);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading Ruta:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar las rutas'
        });
        this.loading = false;
      }
    });
  }

  deleteRoute(route: RouteI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la ruta: ${route.name}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (route.id) {
          this.routeService.deleterouteLogic(route.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Ruta eliminado correctamente'
              });
              this.loadroute();
            },
            error: (error) => {
              console.error('Error deleting ruta:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar la ruta '
              });
            }
          });
        }
      }
    });
  }

  rowClass(route: RouteI): Record<string, boolean> {
    const status = (route.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  rowStyle(): Record<string, string> {
    return {};
  }

  stockSeverity(route: RouteI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (route.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  openDetails(route: RouteI): void {
    this.selectedRoute = route;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const plateFilter = (this.plateFilter || '').trim().toLowerCase();
    const brandFilter = (this.brandFilter || '').trim().toLowerCase();

    this.filteredRoute = (this.route || []).filter((item) => {
      const status = (item.status || '').toString().trim().toUpperCase();
      const busRef = this.getBusLabel(item).toLowerCase();
      const name = (item.name || '').toLowerCase();

      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesPlate = !plateFilter || busRef.includes(plateFilter);
      const matchesBrand = !brandFilter || name.includes(brandFilter);

      return matchesStatus && matchesPlate && matchesBrand;
    });
  }


  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.plateFilter = '';
    this.brandFilter = '';
    this.applyFilters();
  }

  getBusLabel(route: RouteI): string {
    const fromLookup = this.buses.find((b) => b.id === (route.currentBus?.id ?? route.currentBusId));
    return (route.currentBus?.plate || fromLookup?.plate || route.currentBusId || '').toString();
  }

  getDriverLabel(route: RouteI): string {
    const fromLookup = this.drivers.find((d) => d.id === (route.currentDriver?.id ?? route.currentDriverId));
    return route.currentDriver?.name || fromLookup?.name || (route.currentDriverId || '').toString();
  }
}
