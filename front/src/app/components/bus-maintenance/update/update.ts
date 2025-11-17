import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { MaintenanceService } from '../../../services/maintenance.service';
import { MaintenanceI, MaintenanceStatus, MaintenanceType } from '../../../models/maintenance.models';
import { BusService } from '../../../services/bus.service';
import { BusI } from '../../../models/bus.models';

@Component({
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  maintenanceId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: MaintenanceStatus[] = ['ACTIVO', 'INACTIVO'];
  typeOptions: MaintenanceType[] = ['PREVENTIVO', 'CORRECTIVO', 'INSPECCION'];
  buses: BusI[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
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
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de mantenimiento no encontrado' });
      this.router.navigate(['/bus-maintenance']);
      return;
    }
    this.maintenanceId = Number(idParam);
    this.loadLookups();
    this.loadMaintenance();
  }

  private loadLookups(): void {
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
  }

  private loadMaintenance(): void {
    if (!this.maintenanceId) return;
    this.loading = true;
    this.maintenanceService.getMaintenanceById(this.maintenanceId).subscribe({
      next: (data) => {
        this.patchForm(data);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el mantenimiento' });
        this.loading = false;
        this.router.navigate(['/bus-maintenance']);
      }
    });
  }

  private patchForm(data: MaintenanceI): void {
    this.form.patchValue({
      busId: data.busId,
      type: data.type,
      description: data.description,
      cost: data.cost ?? null,
      performedAt: data.performedAt ? new Date(data.performedAt).toISOString().substring(0, 10) : '',
      nextDueDate: data.nextDueDate ? new Date(data.nextDueDate).toISOString().substring(0, 10) : '',
      status: data.status ?? 'ACTIVO',
      mechanic: data.mechanic || '',
      odometer: data.odometer ?? null
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (!this.maintenanceId) return;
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

    this.maintenanceService.updateMaintenance(this.maintenanceId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Mantenimiento actualizado correctamente' });
        this.saving = false;
        this.router.navigate(['/bus-maintenance']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el mantenimiento' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/bus-maintenance']);
  }
}
