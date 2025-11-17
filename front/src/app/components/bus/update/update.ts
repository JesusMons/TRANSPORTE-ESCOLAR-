import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { BusService } from '../../../services/bus.service';
import { BusI, BusStatus } from '../../../models/bus.models';

@Component({
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  busForm: FormGroup;
  busId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: BusStatus[] = ['ACTIVO', 'INACTIVO'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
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

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de bus no encontrado' });
      this.router.navigate(['/buses']);
      return;
    }
    this.busId = Number(idParam);
    this.loadBus();
  }

  private loadBus(): void {
    if (!this.busId) return;
    this.loading = true;
    this.busService.getBusById(this.busId).subscribe({
      next: (bus) => {
        this.patchForm(bus);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar el bus'
        });
        this.loading = false;
        this.router.navigate(['/buses']);
      }
    });
  }

  private patchForm(bus: BusI): void {
    this.busForm.patchValue({
      plate: bus.plate,
      capacity: bus.capacity,
      mileage: bus.mileage,
      model: bus.model || '',
      brand: bus.brand || '',
      year: bus.year ?? null,
      color: bus.color || '',
      status: bus.status ?? 'ACTIVO',
      insuranceExpiry: this.toDateInput(bus.insuranceExpiry),
      lastMaintenance: this.toDateInput(bus.lastMaintenance),
      nextMaintenance: this.toDateInput(bus.nextMaintenance)
    });
  }

  private toDateInput(value?: string | Date | null): string {
    if (!value) return '';
    const date = new Date(value);
    return isNaN(date.getTime()) ? '' : date.toISOString().substring(0, 10);
  }

  get f() {
    return this.busForm.controls;
  }

  onSubmit(): void {
    if (!this.busId) return;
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

    this.busService.updateBus(this.busId, payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Actualizado',
          detail: 'Bus actualizado correctamente'
        });
        this.saving = false;
        this.router.navigate(['/buses']);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo actualizar el bus'
        });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/buses']);
  }
}
