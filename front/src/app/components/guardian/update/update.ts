import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { GuardianService } from '../../../services/guardian.service';
import { GuardianI, GuardianStatus } from '../../../models/guardian.models';

@Component({
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  guardianForm: FormGroup;
  guardianId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: GuardianStatus[] = ['ACTIVO', 'INACTIVO'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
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

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de tutor no encontrado' });
      this.router.navigate(['/guardians']);
      return;
    }
    this.guardianId = Number(idParam);
    this.loadGuardian();
  }

  private loadGuardian(): void {
    if (!this.guardianId) return;
    this.loading = true;
    this.guardianService.getGuardianById(this.guardianId).subscribe({
      next: (guardian) => {
        this.patchForm(guardian);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el tutor' });
        this.loading = false;
        this.router.navigate(['/guardians']);
      }
    });
  }

  private patchForm(guardian: GuardianI): void {
    this.guardianForm.patchValue({
      firstName: guardian.firstName,
      lastName: guardian.lastName,
      document: guardian.document,
      phone: guardian.phone,
      email: guardian.email || '',
      relationship: guardian.relationship,
      address: guardian.address || '',
      status: guardian.status ?? 'ACTIVO'
    });
  }

  get f() {
    return this.guardianForm.controls;
  }

  onSubmit(): void {
    if (!this.guardianId) return;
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

    this.guardianService.updateGuardian(this.guardianId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Tutor actualizado correctamente' });
        this.saving = false;
        this.router.navigate(['/guardians']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el tutor' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/guardians']);
  }
}
