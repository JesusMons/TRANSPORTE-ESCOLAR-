import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { DriverService } from '../../../services/driver.service';
import { DriverI, DriverStatus } from '../../../models/driver.models';

@Component({
  selector: 'app-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create {
  driverForm: FormGroup;
  saving = false;
  statusOptions: DriverStatus[] = ['ACTIVO', 'INACTIVO'];
  licenceTypes = ['A', 'B', 'C', 'D', 'E'];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private driverService: DriverService,
    private messageService: MessageService
  ) {
    this.driverForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(120)]],
      document: ['', [Validators.required, Validators.maxLength(50)]],
      phone: [''],
      email: ['', [Validators.email]],
      address: [''],
      typeLicence: ['', Validators.required],
      licenceExpiry: [''],
      experienceYears: [null, [Validators.min(0)]],
      assignedBusId: [null],
      status: ['ACTIVO', Validators.required],
      photoUrl: ['']
    });
  }

  get f() {
    return this.driverForm.controls;
  }

  onSubmit(): void {
    this.driverForm.markAllAsTouched();
    if (this.driverForm.invalid) return;

    this.saving = true;
    const v = this.driverForm.value;
    const payload: DriverI = {
      name: v.name,
      document: v.document,
      phone: v.phone || null,
      email: v.email || null,
      address: v.address || null,
      typeLicence: v.typeLicence,
      licenceExpiry: v.licenceExpiry ? new Date(v.licenceExpiry) : null,
      experienceYears: v.experienceYears !== null && v.experienceYears !== undefined ? Number(v.experienceYears) : null,
      assignedBusId: v.assignedBusId ? Number(v.assignedBusId) : null,
      status: v.status,
      photoUrl: v.photoUrl || null
    };

    this.driverService.createDriver(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Conductor registrado correctamente' });
        this.saving = false;
        this.router.navigate(['/drivers']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar el conductor' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/drivers']);
  }
}
