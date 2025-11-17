import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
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
  selector: 'app-itinerary-stop-schedule-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create implements OnInit {
  form: FormGroup;
  saving = false;
  statusOptions: ItineraryStopScheduleStatus[] = ['ACTIVO', 'INACTIVO'];
  itineraries: ItineraryI[] = [];
  stops: StopI[] = [];

  constructor(
    private fb: FormBuilder,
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
  }

  private loadLookups(): void {
    this.itineraryService.getAllItineraries().subscribe((i) => (this.itineraries = i || []));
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
    const payload: ItineraryStopScheduleI = {
      itineraryId: Number(v.itineraryId),
      stopId: Number(v.stopId),
      scheduledTime: v.scheduledTime,
      status: v.status
    };

    this.scheduleService.create(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Horario registrado correctamente' });
        this.saving = false;
        this.router.navigate(['/itinerary-stop-schedules']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar el horario' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/itinerary-stop-schedules']);
  }
}
