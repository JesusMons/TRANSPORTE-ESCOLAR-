import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ItineraryStopScheduleService } from '../../../services/itinerary-stop-schedule.service';
import { ItineraryStopScheduleI, ItineraryStopScheduleStatus } from '../../../models/itinerary-stop-schedule.models';
import { ItineraryService } from '../../../services/itinerary.service';
import { StopService } from '../../../services/stop.service';
import { ItineraryI } from '../../../models/itinerary.models';
import { StopI } from '../../../models/stop.models';

@Component({
  selector: 'app-itinerary-stop-schedule-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  itineraryId: number | null = null;
  stopId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: ItineraryStopScheduleStatus[] = ['ACTIVO', 'INACTIVO'];
  itineraries: ItineraryI[] = [];
  stops: StopI[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private scheduleService: ItineraryStopScheduleService,
    private itineraryService: ItineraryService,
    private stopService: StopService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      itineraryId: [null, Validators.required],
      stopId: [null, Validators.required],
      scheduledTime: ['', Validators.required],
      status: ['ACTIVO', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadLookups();
    const itineraryParam = this.route.snapshot.paramMap.get('itineraryId');
    const stopParam = this.route.snapshot.paramMap.get('stopId');
    if (!itineraryParam || !stopParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'IDs de itinerario/parada no encontrados' });
      this.router.navigate(['/itinerary-stop-schedules']);
      return;
    }
    this.itineraryId = Number(itineraryParam);
    this.stopId = Number(stopParam);
    this.loadSchedule();
  }

  private loadLookups(): void {
    this.itineraryService.getAllItineraries().subscribe((i) => (this.itineraries = i || []));
    this.stopService.getAllStops().subscribe((s) => (this.stops = s || []));
  }

  private loadSchedule(): void {
    if (!this.itineraryId || this.stopId === null) return;
    this.loading = true;
    this.scheduleService.getByIds(this.itineraryId, this.stopId).subscribe({
      next: (data) => {
        this.patchForm(data);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el horario' });
        this.loading = false;
        this.router.navigate(['/itinerary-stop-schedules']);
      }
    });
  }

  private patchForm(data: ItineraryStopScheduleI): void {
    this.form.patchValue({
      itineraryId: data.itineraryId,
      stopId: data.stopId,
      scheduledTime: data.scheduledTime,
      status: data.status ?? 'ACTIVO'
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (!this.itineraryId || this.stopId === null) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving = true;
    const v = this.form.value;
    const payload: ItineraryStopScheduleI = {
      itineraryId: Number(v.itineraryId),
      stopId: Number(v.stopId),
      scheduledTime: v.scheduledTime,
      status: v.status
    };

    this.scheduleService.update(this.itineraryId, this.stopId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Horario actualizado correctamente' });
        this.saving = false;
        this.router.navigate(['/itinerary-stop-schedules']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el horario' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/itinerary-stop-schedules']);
  }
}
