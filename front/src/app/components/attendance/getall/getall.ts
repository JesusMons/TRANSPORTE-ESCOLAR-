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
import { AssistanceService } from '../../../services/assistance.service';
import { AssistanceI } from '../../../models/assistance.models';
import { StudentService } from '../../../services/student.service';
import { RouteService } from '../../../services/route.service';
import { BusService } from '../../../services/bus.service';
import { StudentI } from '../../../models/student.models';
import { RouteI } from '../../../models/route.models';
import { BusI } from '../../../models/bus.models';

@Component({
  selector: 'app-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  assistances: AssistanceI[] = [];
  filteredAssistances: AssistanceI[] = [];
  students: StudentI[] = [];
  routes: RouteI[] = [];
  buses: BusI[] = [];
  selectedAssistance: AssistanceI | null = null;
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  studentFilter = '';
  routeFilter = '';

  constructor(
    private assistanceService: AssistanceService,
    private studentService: StudentService,
    private routeService: RouteService,
    private busService: BusService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadAssistances();
  }

  private loadLookups(): void {
    this.studentService.getAllStudents().subscribe((s) => (this.students = s || []));
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
  }

  loadAssistances(): void {
    this.loading = true;
    this.assistanceService.getAllAssistances().subscribe({
      next: (list) => {
        this.assistances = list;
        this.applyFilters();
        this.assistanceService.updateLocalAssistances(list);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading assistances:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar asistencias' });
        this.loading = false;
      }
    });
  }

  deleteAssistance(asst: AssistanceI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la asistencia #${asst.id}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (asst.id) {
          this.assistanceService.deactivateAssistance(asst.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Asistencia eliminada correctamente' });
              this.loadAssistances();
            },
            error: (error) => {
              console.error('Error deleting assistance:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar la asistencia' });
            }
          });
        }
      }
    });
  }

  openDetails(asst: AssistanceI): void {
    this.selectedAssistance = asst;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(asst: AssistanceI): Record<string, boolean> {
    const status = (asst.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(asst: AssistanceI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (asst.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const studentFilter = (this.studentFilter || '').trim().toLowerCase();
    const routeFilter = (this.routeFilter || '').trim().toLowerCase();

    this.filteredAssistances = (this.assistances || []).filter((a) => {
      const status = (a.status || '').toString().trim().toUpperCase();
      const studentName = this.studentLabel(a).toLowerCase();
      const routeName = this.routeLabel(a).toLowerCase();
      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesStudent = !studentFilter || studentName.includes(studentFilter);
      const matchesRoute = !routeFilter || routeName.includes(routeFilter);
      return matchesStatus && matchesStudent && matchesRoute;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.studentFilter = '';
    this.routeFilter = '';
    this.applyFilters();
  }

  studentLabel(a: AssistanceI): string {
    const s = this.students.find((x) => x.id === a.studentId);
    return s ? `${s.name} ${s.lastName}`.trim() : a.studentId.toString();
  }

  routeLabel(a: AssistanceI): string {
    const r = this.routes.find((x) => x.id === a.routeId);
    return r?.name || a.routeId.toString();
  }

  busLabel(a: AssistanceI): string {
    const b = this.buses.find((x) => x.id === a.busId);
    return b?.plate || a.busId.toString();
  }
}
