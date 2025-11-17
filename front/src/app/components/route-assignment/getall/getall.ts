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
import { RouteAssignmentService } from '../../../services/route-assignment.service';
import { RouteAssignmentI } from '../../../models/route-assignment.models';
import { BusService } from '../../../services/bus.service';
import { BusI } from '../../../models/bus.models';
import { DriverService } from '../../../services/driver.service';
import { DriverI } from '../../../models/driver.models';
import { RouteService } from '../../../services/route.service';
import { RouteI } from '../../../models/route.models';

@Component({
  selector: 'app-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  assignments: RouteAssignmentI[] = [];
  filteredAssignments: RouteAssignmentI[] = [];
  selectedAssignment: RouteAssignmentI | null = null;
  buses: BusI[] = [];
  drivers: DriverI[] = [];
  routes: RouteI[] = [];
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  routeFilter = '';
  busFilter = '';

  constructor(
    private assignmentService: RouteAssignmentService,
    private busService: BusService,
    private driverService: DriverService,
    private routeService: RouteService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadAssignments();
  }

  private loadLookups(): void {
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
    this.driverService.getAllDrivers().subscribe((d) => (this.drivers = d || []));
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
  }

  loadAssignments(): void {
    this.loading = true;
    this.assignmentService.getAllAssignments().subscribe({
      next: (assignments) => {
        this.assignments = assignments;
        this.applyFilters();
        this.assignmentService.updateLocalAssignments(assignments);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading assignments:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar asignaciones' });
        this.loading = false;
      }
    });
  }

  deleteAssignment(assignment: RouteAssignmentI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la asignación #${assignment.id}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (assignment.id) {
          this.assignmentService.deactivateAssignment(assignment.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Asignación eliminada correctamente' });
              this.loadAssignments();
            },
            error: (error) => {
              console.error('Error deleting assignment:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar la asignación' });
            }
          });
        }
      }
    });
  }

  openDetails(assign: RouteAssignmentI): void {
    this.selectedAssignment = assign;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(assign: RouteAssignmentI): Record<string, boolean> {
    const status = (assign.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(assign: RouteAssignmentI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (assign.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const routeFilter = (this.routeFilter || '').trim().toLowerCase();
    const busFilter = (this.busFilter || '').trim().toLowerCase();

    this.filteredAssignments = (this.assignments || []).filter((a) => {
      const status = (a.status || '').toString().trim().toUpperCase();
      const routeName = this.routeLabel(a).toLowerCase();
      const busLabel = this.busLabel(a).toLowerCase();

      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesRoute = !routeFilter || routeName.includes(routeFilter);
      const matchesBus = !busFilter || busLabel.includes(busFilter);
      return matchesStatus && matchesRoute && matchesBus;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.routeFilter = '';
    this.busFilter = '';
    this.applyFilters();
  }

  routeLabel(assign: RouteAssignmentI): string {
    const fromLookup = this.routes.find((r) => r.id === assign.routeId);
    return fromLookup?.name || assign.routeId.toString();
  }

  busLabel(assign: RouteAssignmentI): string {
    const fromLookup = this.buses.find((b) => b.id === assign.busId);
    return fromLookup?.plate || assign.busId.toString();
  }

  driverLabel(assign: RouteAssignmentI): string {
    if (!assign.driverId) return '—';
    const fromLookup = this.drivers.find((d) => d.id === assign.driverId);
    return fromLookup?.name || assign.driverId.toString();
  }
}
