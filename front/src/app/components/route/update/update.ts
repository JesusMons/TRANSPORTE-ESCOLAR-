import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { RouteService } from '../../../services/route.service';
import { RouteI, RouteStatus } from '../../../models/route.models';
import { BusService } from '../../../services/bus.service';
import { BusI } from '../../../models/bus.models';
import { DriverService } from '../../../services/driver.service';
import { DriverI } from '../../../models/driver.models';

@Component({
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  routeForm: FormGroup;
  routeId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: RouteStatus[] = ['ACTIVO', 'INACTIVO'];
  busOptions: BusI[] = [];
  driverOptions: DriverI[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private routeService: RouteService,
    private busService: BusService,
    private driverService: DriverService,
    private messageService: MessageService
  ) {
    this.routeForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      startPoint: ['', [Validators.required, Validators.maxLength(100)]],
      endPoint: ['', [Validators.required, Validators.maxLength(100)]],
      currentBusId: [null],
      currentDriverId: [null],
      status: ['ACTIVO', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadOptions();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de ruta no encontrado' });
      this.router.navigate(['/routes']);
      return;
    }
    this.routeId = Number(idParam);
    this.loadRoute();
  }

  private loadOptions(): void {
    this.busService.getAllBus().subscribe((buses) => {
      this.busOptions = (buses || []).filter((b) => (b.status || '').toUpperCase() === 'ACTIVO');
    });

    this.driverService.getAllDrivers().subscribe((drivers) => {
      this.driverOptions = (drivers || []).filter((d) => (d.status || '').toUpperCase() === 'ACTIVO');
    });
  }

  private loadRoute(): void {
    if (!this.routeId) return;
    this.loading = true;
    this.routeService.getRouteById(this.routeId).subscribe({
      next: (data) => {
        this.patchForm(data);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar la ruta'
        });
        this.loading = false;
        this.router.navigate(['/routes']);
      }
    });
  }

  private patchForm(route: RouteI): void {
    this.routeForm.patchValue({
      name: route.name,
      startPoint: route.startPoint,
      endPoint: route.endPoint,
      currentBusId: route.currentBus?.id ?? route.currentBusId ?? null,
      currentDriverId: route.currentDriver?.id ?? route.currentDriverId ?? null,
      status: route.status ?? 'ACTIVO'
    });
  }

  get f() {
    return this.routeForm.controls;
  }

  onSubmit(): void {
    if (!this.routeId) return;
    this.routeForm.markAllAsTouched();
    if (this.routeForm.invalid) return;

    this.saving = true;
    const formValue = this.routeForm.value;
    const payload: RouteI = {
      name: formValue.name,
      startPoint: formValue.startPoint,
      endPoint: formValue.endPoint,
      currentBusId: formValue.currentBusId ? Number(formValue.currentBusId) : null,
      currentDriverId: formValue.currentDriverId ? Number(formValue.currentDriverId) : null,
      status: formValue.status
    };

    this.routeService.updateRoute(this.routeId, payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Actualizada',
          detail: 'Ruta actualizada correctamente'
        });
        this.saving = false;
        this.router.navigate(['/routes']);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo actualizar la ruta'
        });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/routes']);
  }
}
