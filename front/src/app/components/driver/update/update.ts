import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { DriverService } from '../../../services/driver.service';
import { DriverI, DriverStatus } from '../../../models/driver.models';

@Component({
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  driverForm: FormGroup;
  driverId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: DriverStatus[] = ['ACTIVO', 'INACTIVO'];
  licenceTypes = ['A', 'B', 'C', 'D', 'E'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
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

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de conductor no encontrado' });
      this.router.navigate(['/drivers']);
      return;
    }
    this.driverId = Number(idParam);
    this.loadDriver();
  }

  private loadDriver(): void {
    if (!this.driverId) return;
    this.loading = true;
    this.driverService.getDriverById(this.driverId).subscribe({
      next: (driver) => {
        this.patchForm(driver);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el conductor' });
        this.loading = false;
        this.router.navigate(['/drivers']);
      }
    });
  }

  private patchForm(driver: DriverI): void {
    this.driverForm.patchValue({
      name: driver.name,
      document: driver.document || '',
      phone: driver.phone || '',
      email: driver.email || '',
      address: driver.address || '',
      typeLicence: driver.typeLicence || '',
      licenceExpiry: driver.licenceExpiry ? new Date(driver.licenceExpiry).toISOString().substring(0, 10) : '',
      experienceYears: driver.experienceYears ?? null,
      assignedBusId: driver.assignedBusId ?? null,
      status: driver.status ?? 'ACTIVO',
      photoUrl: driver.photoUrl || ''
    });
  }

  get f() {
    return this.driverForm.controls;
  }

  onSubmit(): void {
    if (!this.driverId) return;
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

    this.driverService.updateDriver(this.driverId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Conductor actualizado correctamente' });
        this.saving = false;
        this.router.navigate(['/drivers']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el conductor' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/drivers']);
  }
}
