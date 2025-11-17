import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { RouteAssignmentService } from '../../../services/route-assignment.service';
import { RouteAssignmentI, AssignmentStatus } from '../../../models/route-assignment.models';
import { RouteService } from '../../../services/route.service';
import { BusService } from '../../../services/bus.service';
import { DriverService } from '../../../services/driver.service';
import { RouteI } from '../../../models/route.models';
import { BusI } from '../../../models/bus.models';
import { DriverI } from '../../../models/driver.models';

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
  statusOptions: AssignmentStatus[] = ['ACTIVO', 'INACTIVO'];
  routes: RouteI[] = [];
  buses: BusI[] = [];
  drivers: DriverI[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private assignmentService: RouteAssignmentService,
    private routeService: RouteService,
    private busService: BusService,
    private driverService: DriverService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      routeId: [null, Validators.required],
      busId: [null, Validators.required],
      driverId: [null],
      startDate: ['', Validators.required],
      endDate: [''],
      status: ['ACTIVO', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadLookups();
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
    this.driverService.getAllDrivers().subscribe((d) => (this.drivers = d || []));
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving = true;
    const v = this.form.value;
    const payload: RouteAssignmentI = {
      routeId: Number(v.routeId),
      busId: Number(v.busId),
      driverId: v.driverId ? Number(v.driverId) : null,
      startDate: new Date(v.startDate),
      endDate: v.endDate ? new Date(v.endDate) : null,
      status: v.status
    };

    this.assignmentService.createAssignment(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creada', detail: 'Asignación registrada correctamente' });
        this.saving = false;
        this.router.navigate(['/route-assignments']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar la asignación' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/route-assignments']);
  }
}
