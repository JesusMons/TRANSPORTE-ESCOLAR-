import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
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
  selector: 'app-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create implements OnInit {
  routeForm: FormGroup;
  saving = false;
  statusOptions: RouteStatus[] = ['ACTIVO', 'INACTIVO'];
  busOptions: BusI[] = [];
  driverOptions: DriverI[] = [];

  constructor(
    private fb: FormBuilder,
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
  }

  get f() {
    return this.routeForm.controls;
  }

  private loadOptions(): void {
    this.busService.getAllBus().subscribe((buses) => {
      this.busOptions = (buses || []).filter((b) => (b.status || '').toUpperCase() === 'ACTIVO');
    });

    this.driverService.getAllDrivers().subscribe((drivers) => {
      this.driverOptions = (drivers || []).filter((d) => (d.status || '').toUpperCase() === 'ACTIVO');
    });
  }

  onSubmit(): void {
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

    this.routeService.createRoute(payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Creada',
          detail: 'Ruta registrada correctamente'
        });
        this.saving = false;
        this.router.navigate(['/routes']);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo registrar la ruta'
        });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/routes']);
  }
}
