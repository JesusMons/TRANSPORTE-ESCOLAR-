import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { StudentService } from '../../../services/student.service';
import { StudentI, StudentStatus } from '../../../models/student.models';
import { GuardianService } from '../../../services/guardian.service';
import { GuardianI } from '../../../models/guardian.models';

@Component({
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  studentForm: FormGroup;
  studentId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: StudentStatus[] = ['ACTIVO', 'INACTIVO'];
  guardians: GuardianI[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
    private guardianService: GuardianService,
    private messageService: MessageService
  ) {
    this.studentForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(120)]],
      lastName: ['', [Validators.required, Validators.maxLength(120)]],
      document: ['', [Validators.required, Validators.maxLength(50)]],
      guardianId: [null],
      grade: [null, [Validators.min(0)]],
      birthdate: [''],
      address: [''],
      phone: [''],
      guardianPhone: [''],
      email: ['', [Validators.email]],
      status: ['ACTIVO', Validators.required],
      allergies: [''],
      emergencyName: [''],
      emergencyPhone: [''],
      emergencyRelationship: ['']
    });
  }

  ngOnInit(): void {
    this.loadGuardians();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de estudiante no encontrado' });
      this.router.navigate(['/students']);
      return;
    }
    this.studentId = Number(idParam);
    this.loadStudent();
  }

  private loadGuardians(): void {
    this.guardianService.getAllGuardians().subscribe((g) => (this.guardians = g || []));
  }

  private loadStudent(): void {
    if (!this.studentId) return;
    this.loading = true;
    this.studentService.getStudentById(this.studentId).subscribe({
      next: (student) => {
        this.patchForm(student);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el estudiante' });
        this.loading = false;
        this.router.navigate(['/students']);
      }
    });
  }

  private patchForm(student: StudentI): void {
    this.studentForm.patchValue({
      name: student.name,
      lastName: student.lastName,
      document: student.document,
      guardianId: student.guardianId ?? null,
      grade: student.grade ?? null,
      birthdate: student.birthdate ? new Date(student.birthdate).toISOString().substring(0, 10) : '',
      address: student.address || '',
      phone: student.phone || '',
      guardianPhone: student.guardianPhone || '',
      email: student.email || '',
      status: student.status ?? 'ACTIVO',
      allergies: student.allergies?.join(', ') || '',
      emergencyName: student.emergencyContact?.name || '',
      emergencyPhone: student.emergencyContact?.phone || '',
      emergencyRelationship: student.emergencyContact?.relationship || ''
    });
  }

  get f() {
    return this.studentForm.controls;
  }

  onSubmit(): void {
    if (!this.studentId) return;
    this.studentForm.markAllAsTouched();
    if (this.studentForm.invalid) return;

    this.saving = true;
    const v = this.studentForm.value;
    const payload: StudentI = {
      name: v.name,
      lastName: v.lastName,
      document: v.document,
      guardianId: v.guardianId ? Number(v.guardianId) : null,
      grade: v.grade !== null && v.grade !== undefined ? Number(v.grade) : null,
      birthdate: v.birthdate ? new Date(v.birthdate) : null,
      address: v.address || null,
      phone: v.phone || null,
      guardianPhone: v.guardianPhone || null,
      email: v.email || null,
      status: v.status,
      allergies: v.allergies ? v.allergies.split(',').map((a: string) => a.trim()).filter(Boolean) : null,
      emergencyContact: v.emergencyName || v.emergencyPhone || v.emergencyRelationship
        ? {
            name: v.emergencyName || '',
            phone: v.emergencyPhone || '',
            relationship: v.emergencyRelationship || ''
          }
        : null
    };

    this.studentService.updateStudent(this.studentId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Estudiante actualizado correctamente' });
        this.saving = false;
        this.router.navigate(['/students']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el estudiante' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/students']);
  }
}
