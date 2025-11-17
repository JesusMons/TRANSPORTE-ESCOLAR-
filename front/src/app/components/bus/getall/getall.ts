import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { BusI } from '../../../models/bus.models';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { BusService } from '../../../services/bus.service';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { BadgeModule } from 'primeng/badge';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-getall',
  imports: [TableModule, CommonModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]

})
export class Getall implements OnInit {
  bus: BusI[] = [];
  filteredBus: BusI[] = [];
  loading: boolean = false;
  selectedBus: BusI | null = null;
  showDetails = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  plateFilter = '';
  brandFilter = '';

  constructor(
    private busService: BusService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadbus();
  }

  loadbus(): void {
    this.loading = true;
    this.busService.getAllBus().subscribe({
      next: (bus) => {
        this.bus = bus;
        this.applyFilters();
        this.busService.updateLocalBus(bus);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading bus:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar los buses'
        });
        this.loading = false;
      }
    });
  }

  deleteBuses(bus: BusI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el bus placa: ${bus.plate}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (bus.id) {
          this.busService.deleteBusLogic(bus.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Bus eliminado correctamente'
              });
              this.loadbus();
            },
            error: (error) => {
              console.error('Error deleting bus:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar el bus'
              });
            }
          });
        }
      }
    });
  }

  rowClass(bus: BusI): Record<string, boolean> {
    const status = (bus.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  rowStyle(): Record<string, string> {
    return {};
  }

  stockSeverity(bus: BusI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (bus.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  openDetails(bus: BusI): void {
    this.selectedBus = bus;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  applyFilters(): void {
    this.filteredBus = this.bus.filter((item) => {
      const status = (item.status || '').toString().trim().toUpperCase();
      const filterStatus = this.statusFilter;
      const matchesStatus = filterStatus === 'ALL' ? true : status === filterStatus;
      const matchesPlate = this.plateFilter
        ? item.plate?.toLowerCase().includes(this.plateFilter.toLowerCase())
        : true;
      const matchesBrand = this.brandFilter
        ? (item.brand || '').toLowerCase().includes(this.brandFilter.toLowerCase())
        : true;
      return matchesStatus && matchesPlate && matchesBrand;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.plateFilter = '';
    this.brandFilter = '';
    this.applyFilters();
  }
}
