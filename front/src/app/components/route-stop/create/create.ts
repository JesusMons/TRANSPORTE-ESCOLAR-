import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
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
  selector: 'app-route-stop-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create implements OnInit {
  form: FormGroup;
  saving = false;
  statusOptions: RouteStopStatus[] = ['ACTIVO', 'INACTIVO'];
  routes: RouteI[] = [];
  stops: StopI[] = [];

  constructor(
    private fb: FormBuilder,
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
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.stopService.getAllStops().subscribe((s) => (this.stops = s || []));
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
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

    this.routeStopService.createRouteStop(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creada', detail: 'Parada asignada correctamente' });
        this.saving = false;
        this.router.navigate(['/route-stops']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo asignar la parada' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/route-stops']);
  }
}
