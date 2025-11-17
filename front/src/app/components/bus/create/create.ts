import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { BusService } from '../../../services/bus.service';
import { BusI, BusStatus } from '../../../models/bus.models';

@Component({
  selector: 'app-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create {
  busForm: FormGroup;
  saving = false;
  statusOptions: BusStatus[] = ['ACTIVO', 'INACTIVO'];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private busService: BusService,
    private messageService: MessageService
  ) {
    this.busForm = this.fb.group({
      plate: ['', [Validators.required, Validators.maxLength(10)]],
      capacity: [null, [Validators.required, Validators.min(1)]],
      mileage: [0, [Validators.required, Validators.min(0)]],
      model: [''],
      brand: [''],
      year: [null, [Validators.min(1900)]],
      color: [''],
      status: ['ACTIVO', Validators.required],
      insuranceExpiry: [''],
      lastMaintenance: [''],
      nextMaintenance: ['']
    });
  }

  get f() {
    return this.busForm.controls;
  }

  onSubmit(): void {
    this.busForm.markAllAsTouched();
    if (this.busForm.invalid) return;

    this.saving = true;
    const formValue = this.busForm.value;
    const payload: BusI = {
      plate: formValue.plate,
      capacity: Number(formValue.capacity),
      mileage: Number(formValue.mileage),
      model: formValue.model || null,
      brand: formValue.brand || null,
      year: formValue.year ? Number(formValue.year) : null,
      color: formValue.color || null,
      status: formValue.status,
      insuranceExpiry: formValue.insuranceExpiry ? new Date(formValue.insuranceExpiry) : null,
      lastMaintenance: formValue.lastMaintenance ? new Date(formValue.lastMaintenance) : null,
      nextMaintenance: formValue.nextMaintenance ? new Date(formValue.nextMaintenance) : null
    };

    this.busService.createBus(payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Creado',
          detail: 'Bus registrado correctamente'
        });
        this.saving = false;
        this.router.navigate(['/buses']);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo registrar el bus'
        });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/buses']);
  }
}
