import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { GuardianService } from '../../../services/guardian.service';
import { GuardianI, GuardianStatus } from '../../../models/guardian.models';

@Component({
  selector: 'app-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create {
  guardianForm: FormGroup;
  saving = false;
  statusOptions: GuardianStatus[] = ['ACTIVO', 'INACTIVO'];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private guardianService: GuardianService,
    private messageService: MessageService
  ) {
    this.guardianForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.maxLength(100)]],
      document: ['', [Validators.required, Validators.maxLength(50)]],
      phone: ['', [Validators.required, Validators.maxLength(30)]],
      email: ['', [Validators.email]],
      relationship: ['', [Validators.required, Validators.maxLength(50)]],
      address: [''],
      status: ['ACTIVO', Validators.required]
    });
  }

  get f() {
    return this.guardianForm.controls;
  }

  onSubmit(): void {
    this.guardianForm.markAllAsTouched();
    if (this.guardianForm.invalid) return;

    this.saving = true;
    const v = this.guardianForm.value;
    const payload: GuardianI = {
      firstName: v.firstName,
      lastName: v.lastName,
      document: v.document,
      phone: v.phone,
      email: v.email || null,
      relationship: v.relationship,
      address: v.address || null,
      status: v.status
    };

    this.guardianService.createGuardian(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Tutor registrado correctamente' });
        this.saving = false;
        this.router.navigate(['/guardians']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar el tutor' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/guardians']);
  }
}
