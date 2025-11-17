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
import { DriverService } from '../../../services/driver.service';
import { DriverI } from '../../../models/driver.models';

@Component({
  selector: 'app-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  drivers: DriverI[] = [];
  filteredDrivers: DriverI[] = [];
  selectedDriver: DriverI | null = null;
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  nameFilter = '';
  documentFilter = '';

  constructor(
    private driverService: DriverService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadDrivers();
  }

  loadDrivers(): void {
    this.loading = true;
    this.driverService.getAllDrivers().subscribe({
      next: (drivers) => {
        this.drivers = drivers;
        this.applyFilters();
        this.driverService.updateLocalDrivers(drivers);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading drivers:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar los conductores' });
        this.loading = false;
      }
    });
  }

  deleteDriver(driver: DriverI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar al conductor: ${driver.name}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (driver.id) {
          this.driverService.deactivateDriver(driver.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Conductor eliminado correctamente' });
              this.loadDrivers();
            },
            error: (error) => {
              console.error('Error deleting driver:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar el conductor' });
            }
          });
        }
      }
    });
  }

  openDetails(driver: DriverI): void {
    this.selectedDriver = driver;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(driver: DriverI): Record<string, boolean> {
    const status = (driver.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(driver: DriverI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (driver.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const nameFilter = (this.nameFilter || '').trim().toLowerCase();
    const docFilter = (this.documentFilter || '').trim().toLowerCase();

    this.filteredDrivers = (this.drivers || []).filter((d) => {
      const status = (d.status || '').toString().trim().toUpperCase();
      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesName = !nameFilter || (d.name || '').toLowerCase().includes(nameFilter);
      const matchesDoc = !docFilter || (d.document || '').toLowerCase().includes(docFilter);
      return matchesStatus && matchesName && matchesDoc;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.nameFilter = '';
    this.documentFilter = '';
    this.applyFilters();
  }
}
