import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ItineraryService } from '../../../services/itinerary.service';
import { ItineraryI, ItineraryStatus } from '../../../models/itinerary.models';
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
  statusOptions: ItineraryStatus[] = ['ACTIVO', 'INACTIVO'];
  routes: RouteI[] = [];
  buses: BusI[] = [];
  drivers: DriverI[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private itineraryService: ItineraryService,
    private routeService: RouteService,
    private busService: BusService,
    private driverService: DriverService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      routeId: [null, Validators.required],
      date: ['', Validators.required],
      departureTime: ['', Validators.required],
      arrivalTime: ['', Validators.required],
      driverId: [null, Validators.required],
      busId: [null, Validators.required],
      status: ['ACTIVO', Validators.required],
      notes: ['']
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
    const payload: ItineraryI = {
      routeId: Number(v.routeId),
      date: new Date(v.date),
      departureTime: v.departureTime,
      arrivalTime: v.arrivalTime,
      driverId: Number(v.driverId),
      busId: Number(v.busId),
      status: v.status,
      notes: v.notes || null
    };

    this.itineraryService.createItinerary(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Itinerario registrado correctamente' });
        this.saving = false;
        this.router.navigate(['/itineraries']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar el itinerario' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/itineraries']);
  }
}
