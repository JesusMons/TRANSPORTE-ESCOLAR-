import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { MaintenanceService } from '../../../services/maintenance.service';
import { MaintenanceI, MaintenanceStatus, MaintenanceType } from '../../../models/maintenance.models';
import { BusService } from '../../../services/bus.service';
import { BusI } from '../../../models/bus.models';

@Component({
  selector: 'app-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create implements OnInit {
  form: FormGroup;
  saving = false;
  statusOptions: MaintenanceStatus[] = ['ACTIVO', 'INACTIVO'];
  typeOptions: MaintenanceType[] = ['PREVENTIVO', 'CORRECTIVO', 'INSPECCION'];
  buses: BusI[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private maintenanceService: MaintenanceService,
    private busService: BusService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      busId: [null, Validators.required],
      type: ['PREVENTIVO', Validators.required],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      cost: [null],
      performedAt: ['', Validators.required],
      nextDueDate: [''],
      status: ['ACTIVO', Validators.required],
      mechanic: [''],
      odometer: [null, [Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving = true;
    const v = this.form.value;
    const payload: MaintenanceI = {
      busId: Number(v.busId),
      type: v.type,
      description: v.description,
      cost: v.cost !== null && v.cost !== undefined ? Number(v.cost) : null,
      performedAt: new Date(v.performedAt),
      nextDueDate: v.nextDueDate ? new Date(v.nextDueDate) : null,
      status: v.status,
      mechanic: v.mechanic || null,
      odometer: v.odometer !== null && v.odometer !== undefined ? Number(v.odometer) : null
    };

    this.maintenanceService.createMaintenance(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Mantenimiento registrado correctamente' });
        this.saving = false;
        this.router.navigate(['/bus-maintenance']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar el mantenimiento' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/bus-maintenance']);
  }
}
