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
import { MaintenanceService } from '../../../services/maintenance.service';
import { MaintenanceI } from '../../../models/maintenance.models';
import { BusService } from '../../../services/bus.service';
import { BusI } from '../../../models/bus.models';

@Component({
  selector: 'app-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  maintenances: MaintenanceI[] = [];
  filteredMaintenances: MaintenanceI[] = [];
  selected: MaintenanceI | null = null;
  buses: BusI[] = [];
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  typeFilter: 'ALL' | 'PREVENTIVO' | 'CORRECTIVO' | 'INSPECCION' = 'ALL';
  busFilter = '';

  constructor(
    private maintenanceService: MaintenanceService,
    private busService: BusService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadMaintenances();
  }

  private loadLookups(): void {
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
  }

  loadMaintenances(): void {
    this.loading = true;
    this.maintenanceService.getAllMaintenances().subscribe({
      next: (list) => {
        this.maintenances = list;
        this.applyFilters();
        this.maintenanceService.updateLocal(list);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading maintenances:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar mantenimientos' });
        this.loading = false;
      }
    });
  }

  deleteMaintenance(item: MaintenanceI): void {
    this.confirmationService.confirm({
      message: `¿Eliminar mantenimiento #${item.id}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (item.id) {
          this.maintenanceService.deactivateMaintenance(item.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Mantenimiento eliminado correctamente' });
              this.loadMaintenances();
            },
            error: (error) => {
              console.error('Error deleting maintenance:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar el mantenimiento' });
            }
          });
        }
      }
    });
  }

  openDetails(item: MaintenanceI): void {
    this.selected = item;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(item: MaintenanceI): Record<string, boolean> {
    const status = (item.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(item: MaintenanceI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (item.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const typeFilter = (this.typeFilter || 'ALL').toString().trim().toUpperCase();
    const busFilter = (this.busFilter || '').trim().toLowerCase();

    this.filteredMaintenances = (this.maintenances || []).filter((m) => {
      const status = (m.status || '').toString().trim().toUpperCase();
      const type = (m.type || '').toString().trim().toUpperCase();
      const busPlate = this.busLabel(m).toLowerCase();

      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesType = typeFilter === 'ALL' || type === typeFilter;
      const matchesBus = !busFilter || busPlate.includes(busFilter);
      return matchesStatus && matchesType && matchesBus;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.typeFilter = 'ALL';
    this.busFilter = '';
    this.applyFilters();
  }

  busLabel(item: MaintenanceI): string {
    const b = this.buses.find((x) => x.id === item.busId);
    return b?.plate || item.busId.toString();
  }
}
