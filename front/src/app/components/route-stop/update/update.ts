import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { RouteStopService } from '../../../services/route-stop.service';
import { RouteStopI, RouteStopStatus } from '../../../models/route-stop.models';
import { RouteService } from '../../../services/route.service';
import { StopService } from '../../../services/stop.service';
import { RouteI } from '../../../models/route.models';
import { StopI } from '../../../models/stop.models';

@Component({
  selector: 'app-route-stop-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  routeId: number | null = null;
  stopId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: RouteStopStatus[] = ['ACTIVO', 'INACTIVO'];
  routes: RouteI[] = [];
  stops: StopI[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private routeStopService: RouteStopService,
    private routeService: RouteService,
    private stopService: StopService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      routeId: [null, Validators.required],
      stopId: [null, Validators.required],
      position: [1, [Validators.required, Validators.min(1)]],
      scheduledTimeHint: [''],
      status: ['ACTIVO', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadLookups();
    const routeParam = this.route.snapshot.paramMap.get('routeId');
    const stopParam = this.route.snapshot.paramMap.get('stopId');
    if (!routeParam || !stopParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'IDs de ruta/parada no encontrados' });
      this.router.navigate(['/route-stops']);
      return;
    }
    this.routeId = Number(routeParam);
    this.stopId = Number(stopParam);
    this.loadRouteStop();
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.stopService.getAllStops().subscribe((s) => (this.stops = s || []));
  }

  private loadRouteStop(): void {
    if (!this.routeId || this.stopId === null) return;
    this.loading = true;
    this.routeStopService.getRouteStop(this.routeId, this.stopId).subscribe({
      next: (data) => {
        this.patchForm(data);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la parada' });
        this.loading = false;
        this.router.navigate(['/route-stops']);
      }
    });
  }

  private patchForm(data: RouteStopI): void {
    this.form.patchValue({
      routeId: data.routeId,
      stopId: data.stopId,
      position: data.position,
      scheduledTimeHint: data.scheduledTimeHint || '',
      status: data.status ?? 'ACTIVO'
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (!this.routeId || this.stopId === null) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving = true;
    const v = this.form.value;
    const payload: RouteStopI = {
      routeId: Number(v.routeId),
      stopId: Number(v.stopId),
      position: Number(v.position),
      scheduledTimeHint: v.scheduledTimeHint || null,
      status: v.status
    };

    this.routeStopService.updateRouteStop(this.routeId, this.stopId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizada', detail: 'Parada de ruta actualizada' });
        this.saving = false;
        this.router.navigate(['/route-stops']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la parada' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/route-stops']);
  }
}
