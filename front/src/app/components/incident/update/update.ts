import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { IncidenceService } from '../../../services/incidence.service';
import { IncidenceI, IncidenceSeverity, IncidenceStatus } from '../../../models/incidence.models';
import { RouteService } from '../../../services/route.service';
import { BusService } from '../../../services/bus.service';
import { RouteI } from '../../../models/route.models';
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
  incidenceId: number | null = null;
  loading = false;
  saving = false;
  severityOptions: IncidenceSeverity[] = ['BAJA', 'MEDIA', 'ALTA', 'CRITICA'];
  statusOptions: IncidenceStatus[] = ['ACTIVO', 'INACTIVO'];
  routes: RouteI[] = [];
  buses: BusI[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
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
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de incidencia no encontrado' });
      this.router.navigate(['/incidents']);
      return;
    }
    this.incidenceId = Number(idParam);
    this.loadIncidence();
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
  }

  private loadIncidence(): void {
    if (!this.incidenceId) return;
    this.loading = true;
    this.incidenceService.getIncidenceById(this.incidenceId).subscribe({
      next: (inc) => {
        this.patchForm(inc);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la incidencia' });
        this.loading = false;
        this.router.navigate(['/incidents']);
      }
    });
  }

  private patchForm(inc: IncidenceI): void {
    this.form.patchValue({
      routeId: inc.routeId,
      busId: inc.busId,
      description: inc.description,
      severity: inc.severity,
      status: inc.status ?? 'ACTIVO',
      reportedAt: inc.reportedAt ? new Date(inc.reportedAt).toISOString().substring(0, 16) : '',
      resolvedAt: inc.resolvedAt ? new Date(inc.resolvedAt).toISOString().substring(0, 16) : '',
      reportedBy: inc.reportedBy,
      actionsTaken: inc.actionsTaken || ''
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (!this.incidenceId) return;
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

    this.incidenceService.updateIncidence(this.incidenceId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizada', detail: 'Incidencia actualizada correctamente' });
        this.saving = false;
        this.router.navigate(['/incidents']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la incidencia' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/incidents']);
  }
}
