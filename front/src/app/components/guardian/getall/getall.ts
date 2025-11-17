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
import { GuardianService } from '../../../services/guardian.service';
import { GuardianI } from '../../../models/guardian.models';

@Component({
  selector: 'app-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  guardians: GuardianI[] = [];
  filteredGuardians: GuardianI[] = [];
  selectedGuardian: GuardianI | null = null;
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  nameFilter = '';
  documentFilter = '';

  constructor(
    private guardianService: GuardianService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadGuardians();
  }

  loadGuardians(): void {
    this.loading = true;
    this.guardianService.getAllGuardians().subscribe({
      next: (guardians) => {
        this.guardians = guardians;
        this.applyFilters();
        this.guardianService.updateLocalGuardians(guardians);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading guardians:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar los tutores' });
        this.loading = false;
      }
    });
  }

  deleteGuardian(guardian: GuardianI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar al tutor: ${guardian.firstName} ${guardian.lastName}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (guardian.id) {
          this.guardianService.deactivateGuardian(guardian.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Tutor eliminado correctamente' });
              this.loadGuardians();
            },
            error: (error) => {
              console.error('Error deleting guardian:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar el tutor' });
            }
          });
        }
      }
    });
  }

  openDetails(guardian: GuardianI): void {
    this.selectedGuardian = guardian;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(guardian: GuardianI): Record<string, boolean> {
    const status = (guardian.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(guardian: GuardianI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (guardian.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const nameFilter = (this.nameFilter || '').trim().toLowerCase();
    const docFilter = (this.documentFilter || '').trim().toLowerCase();

    this.filteredGuardians = (this.guardians || []).filter((g) => {
      const status = (g.status || '').toString().trim().toUpperCase();
      const fullName = `${g.firstName || ''} ${g.lastName || ''}`.toLowerCase();
      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesName = !nameFilter || fullName.includes(nameFilter);
      const matchesDoc = !docFilter || (g.document || '').toLowerCase().includes(docFilter);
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
