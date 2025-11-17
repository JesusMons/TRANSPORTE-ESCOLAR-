import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { StudentService } from '../../../services/student.service';
import { StudentI, StudentStatus } from '../../../models/student.models';
import { GuardianService } from '../../../services/guardian.service';
import { GuardianI } from '../../../models/guardian.models';

@Component({
  selector: 'app-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create implements OnInit {
  studentForm: FormGroup;
  saving = false;
  statusOptions: StudentStatus[] = ['ACTIVO', 'INACTIVO'];
  guardians: GuardianI[] = [];

  constructor(
    private fb: FormBuilder,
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
  }

  private loadGuardians(): void {
    this.guardianService.getAllGuardians().subscribe((g) => (this.guardians = g || []));
  }

  get f() {
    return this.studentForm.controls;
  }

  onSubmit(): void {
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

    this.studentService.createStudent(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Estudiante registrado correctamente' });
        this.saving = false;
        this.router.navigate(['/students']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar el estudiante' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/students']);
  }
}
