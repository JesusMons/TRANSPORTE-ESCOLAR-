import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  assignmentId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: AssignmentStatus[] = ['ACTIVO', 'INACTIVO'];
  routes: RouteI[] = [];
  buses: BusI[] = [];
  drivers: DriverI[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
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
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de asignación no encontrado' });
      this.router.navigate(['/route-assignments']);
      return;
    }
    this.assignmentId = Number(idParam);
    this.loadAssignment();
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
    this.driverService.getAllDrivers().subscribe((d) => (this.drivers = d || []));
  }

  private loadAssignment(): void {
    if (!this.assignmentId) return;
    this.loading = true;
    this.assignmentService.getAssignmentById(this.assignmentId).subscribe({
      next: (assign) => {
        this.patchForm(assign);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la asignación' });
        this.loading = false;
        this.router.navigate(['/route-assignments']);
      }
    });
  }

  private patchForm(assign: RouteAssignmentI): void {
    this.form.patchValue({
      routeId: assign.routeId,
      busId: assign.busId,
      driverId: assign.driverId ?? null,
      startDate: assign.startDate ? new Date(assign.startDate).toISOString().substring(0, 10) : '',
      endDate: assign.endDate ? new Date(assign.endDate).toISOString().substring(0, 10) : '',
      status: assign.status ?? 'ACTIVO'
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (!this.assignmentId) return;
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

    this.assignmentService.updateAssignment(this.assignmentId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizada', detail: 'Asignación actualizada correctamente' });
        this.saving = false;
        this.router.navigate(['/route-assignments']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la asignación' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/route-assignments']);
  }
}
