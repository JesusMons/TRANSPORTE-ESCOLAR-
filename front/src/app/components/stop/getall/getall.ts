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
import { StopService } from '../../../services/stop.service';
import { StopI } from '../../../models/stop.models';

@Component({
  selector: 'app-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  stops: StopI[] = [];
  filteredStops: StopI[] = [];
  selectedStop: StopI | null = null;
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  nameFilter = '';
  directionFilter = '';

  constructor(
    private stopService: StopService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadStops();
  }

  loadStops(): void {
    this.loading = true;
    this.stopService.getAllStops().subscribe({
      next: (stops) => {
        this.stops = stops;
        this.applyFilters();
        this.stopService.updateLocalStops(stops);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading stops:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar las paradas' });
        this.loading = false;
      }
    });
  }

  deleteStop(stop: StopI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la parada: ${stop.name}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (stop.id) {
          this.stopService.deactivateStop(stop.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Parada eliminada correctamente' });
              this.loadStops();
            },
            error: (error) => {
              console.error('Error deleting stop:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar la parada' });
            }
          });
        }
      }
    });
  }

  openDetails(stop: StopI): void {
    this.selectedStop = stop;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(stop: StopI): Record<string, boolean> {
    const status = (stop.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(stop: StopI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (stop.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const nameFilter = (this.nameFilter || '').trim().toLowerCase();
    const directionFilter = (this.directionFilter || '').trim().toLowerCase();

    this.filteredStops = (this.stops || []).filter((s) => {
      const status = (s.status || '').toString().trim().toUpperCase();
      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesName = !nameFilter || (s.name || '').toLowerCase().includes(nameFilter);
      const matchesDirection = !directionFilter || (s.direction || '').toLowerCase().includes(directionFilter);
      return matchesStatus && matchesName && matchesDirection;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.nameFilter = '';
    this.directionFilter = '';
    this.applyFilters();
  }
}
