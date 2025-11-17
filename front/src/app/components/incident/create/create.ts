import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { IncidenceService } from '../../../services/incidence.service';
import { IncidenceI, IncidenceSeverity, IncidenceStatus } from '../../../models/incidence.models';
import { RouteI } from '../../../models/route.models';
import { RouteService } from '../../../services/route.service';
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
  severityOptions: IncidenceSeverity[] = ['BAJA', 'MEDIA', 'ALTA', 'CRITICA'];
  statusOptions: IncidenceStatus[] = ['ACTIVO', 'INACTIVO'];
  routes: RouteI[] = [];
  buses: BusI[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private incidenceService: IncidenceService,
    private routeService: RouteService,
    private busService: BusService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      routeId: [null, Validators.required],
      busId: [null, Validators.required],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      severity: ['MEDIA', Validators.required],
      status: ['ACTIVO', Validators.required],
      reportedAt: ['', Validators.required],
      resolvedAt: [''],
      reportedBy: ['', [Validators.required, Validators.maxLength(100)]],
      actionsTaken: ['']
    });
  }

  ngOnInit(): void {
    this.loadLookups();
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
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
    const payload: IncidenceI = {
      routeId: Number(v.routeId),
      busId: Number(v.busId),
      description: v.description,
      severity: v.severity,
      status: v.status,
      reportedAt: new Date(v.reportedAt),
      resolvedAt: v.resolvedAt ? new Date(v.resolvedAt) : null,
      reportedBy: v.reportedBy,
      actionsTaken: v.actionsTaken || null
    };

    this.incidenceService.createIncidence(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creada', detail: 'Incidencia registrada correctamente' });
        this.saving = false;
        this.router.navigate(['/incidents']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar la incidencia' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/incidents']);
  }
}
