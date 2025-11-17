import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  itineraryId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: ItineraryStatus[] = ['ACTIVO', 'INACTIVO'];
  routes: RouteI[] = [];
  buses: BusI[] = [];
  drivers: DriverI[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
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
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de itinerario no encontrado' });
      this.router.navigate(['/itineraries']);
      return;
    }
    this.itineraryId = Number(idParam);
    this.loadItinerary();
  }

  private loadLookups(): void {
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
    this.driverService.getAllDrivers().subscribe((d) => (this.drivers = d || []));
  }

  private loadItinerary(): void {
    if (!this.itineraryId) return;
    this.loading = true;
    this.itineraryService.getItineraryById(this.itineraryId).subscribe({
      next: (it) => {
        this.patchForm(it);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el itinerario' });
        this.loading = false;
        this.router.navigate(['/itineraries']);
      }
    });
  }

  private patchForm(it: ItineraryI): void {
    this.form.patchValue({
      routeId: it.routeId,
      date: it.date ? new Date(it.date).toISOString().substring(0, 10) : '',
      departureTime: it.departureTime,
      arrivalTime: it.arrivalTime,
      driverId: it.driverId,
      busId: it.busId,
      status: it.status ?? 'ACTIVO',
      notes: it.notes || ''
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (!this.itineraryId) return;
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

    this.itineraryService.updateItinerary(this.itineraryId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Itinerario actualizado correctamente' });
        this.saving = false;
        this.router.navigate(['/itineraries']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el itinerario' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/itineraries']);
  }
}
