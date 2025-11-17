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
import { StudentService } from '../../../services/student.service';
import { StudentI } from '../../../models/student.models';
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
  students: StudentI[] = [];
  filteredStudents: StudentI[] = [];
  guardians: GuardianI[] = [];
  selectedStudent: StudentI | null = null;
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  nameFilter = '';
  documentFilter = '';

  constructor(
    private studentService: StudentService,
    private guardianService: GuardianService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadGuardians();
    this.loadStudents();
  }

  private loadGuardians(): void {
    this.guardianService.getAllGuardians().subscribe((g) => (this.guardians = g || []));
  }

  loadStudents(): void {
    this.loading = true;
    this.studentService.getAllStudents().subscribe({
      next: (students) => {
        this.students = students;
        this.applyFilters();
        this.studentService.updateLocalStudents(students);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading students:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar los estudiantes' });
        this.loading = false;
      }
    });
  }

  deleteStudent(student: StudentI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar al estudiante: ${student.name} ${student.lastName}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (student.id) {
          this.studentService.deactivateStudent(student.id).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Estudiante eliminado correctamente' });
              this.loadStudents();
            },
            error: (error) => {
              console.error('Error deleting student:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar el estudiante' });
            }
          });
        }
      }
    });
  }

  openDetails(student: StudentI): void {
    this.selectedStudent = student;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(student: StudentI): Record<string, boolean> {
    const status = (student.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(student: StudentI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (student.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const nameFilter = (this.nameFilter || '').trim().toLowerCase();
    const docFilter = (this.documentFilter || '').trim().toLowerCase();

    this.filteredStudents = (this.students || []).filter((s) => {
      const status = (s.status || '').toString().trim().toUpperCase();
      const fullName = `${s.name || ''} ${s.lastName || ''}`.toLowerCase();
      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesName = !nameFilter || fullName.includes(nameFilter);
      const matchesDoc = !docFilter || (s.document || '').toLowerCase().includes(docFilter);
      return matchesStatus && matchesName && matchesDoc;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.nameFilter = '';
    this.documentFilter = '';
    this.applyFilters();
  }

  guardianName(guardianId?: number | null): string {
    if (!guardianId) return '';
    const g = this.guardians.find((x) => x.id === guardianId);
    return g ? `${g.firstName} ${g.lastName}`.trim() : guardianId.toString();
  }
}
