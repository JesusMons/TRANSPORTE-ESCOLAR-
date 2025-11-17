import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { BadgeModule } from 'primeng/badge';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { ItineraryStopScheduleService } from '../../../services/itinerary-stop-schedule.service';
import { ItineraryStopScheduleI } from '../../../models/itinerary-stop-schedule.models';
import { ItineraryService } from '../../../services/itinerary.service';
import { StopService } from '../../../services/stop.service';
import { ItineraryI } from '../../../models/itinerary.models';
import { StopI } from '../../../models/stop.models';

@Component({
  selector: 'app-itinerary-stop-schedule-getall',
  imports: [CommonModule, TableModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule, BadgeModule, DialogModule, FormsModule],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  schedules: ItineraryStopScheduleI[] = [];
  filteredSchedules: ItineraryStopScheduleI[] = [];
  selected: ItineraryStopScheduleI | null = null;
  itineraries: ItineraryI[] = [];
  stops: StopI[] = [];
  showDetails = false;
  loading = false;
  statusFilter: 'ACTIVO' | 'INACTIVO' | 'ALL' = 'ALL';
  itineraryFilter = '';
  stopFilter = '';

  constructor(
    private scheduleService: ItineraryStopScheduleService,
    private itineraryService: ItineraryService,
    private stopService: StopService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadSchedules();
  }

  private loadLookups(): void {
    this.itineraryService.getAllItineraries().subscribe((i) => (this.itineraries = i || []));
    this.stopService.getAllStops().subscribe((s) => (this.stops = s || []));
  }

  loadSchedules(): void {
    this.loading = true;
    this.scheduleService.getAll().subscribe({
      next: (list) => {
        this.schedules = list;
        this.applyFilters();
        this.scheduleService.updateLocal(list);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading schedules:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar horarios' });
        this.loading = false;
      }
    });
  }

  deleteSchedule(item: ItineraryStopScheduleI): void {
    this.confirmationService.confirm({
      message: `¿Eliminar la parada ${this.stopLabel(item)} del itinerario ${this.itineraryLabel(item)}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (item.itineraryId && item.stopId !== undefined) {
          this.scheduleService.deactivate(item.itineraryId, item.stopId).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Horario eliminado correctamente' });
              this.loadSchedules();
            },
            error: (error) => {
              console.error('Error deleting schedule:', error);
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar el horario' });
            }
          });
        }
      }
    });
  }

  openDetails(item: ItineraryStopScheduleI): void {
    this.selected = item;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
  }

  rowClass(item: ItineraryStopScheduleI): Record<string, boolean> {
    const status = (item.status || '').toString().trim().toUpperCase();
    return {
      'bg-green-50': status === 'ACTIVO',
      'bg-red-50': status === 'INACTIVO'
    };
  }

  stockSeverity(item: ItineraryStopScheduleI): 'success' | 'danger' | 'info' | 'warn' | undefined {
    const status = (item.status || '').toString().trim().toUpperCase();
    if (status === 'ACTIVO') return 'success';
    if (status === 'INACTIVO') return 'danger';
    return undefined;
  }

  applyFilters(): void {
    const statusFilter = (this.statusFilter || 'ALL').toString().trim().toUpperCase();
    const itineraryFilter = (this.itineraryFilter || '').trim().toLowerCase();
    const stopFilter = (this.stopFilter || '').trim().toLowerCase();

    this.filteredSchedules = (this.schedules || []).filter((i) => {
      const status = (i.status || '').toString().trim().toUpperCase();
      const itiName = this.itineraryLabel(i).toLowerCase();
      const stopName = this.stopLabel(i).toLowerCase();

      const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
      const matchesItinerary = !itineraryFilter || itiName.includes(itineraryFilter);
      const matchesStop = !stopFilter || stopName.includes(stopFilter);

      return matchesStatus && matchesItinerary && matchesStop;
    });
  }

  resetFilters(): void {
    this.statusFilter = 'ALL';
    this.itineraryFilter = '';
    this.stopFilter = '';
    this.applyFilters();
  }

  itineraryLabel(item: ItineraryStopScheduleI): string {
    const iti = this.itineraries.find((x) => x.id === item.itineraryId);
    return iti ? `Itinerario ${iti.id}` : item.itineraryId.toString();
  }

  stopLabel(item: ItineraryStopScheduleI): string {
    const s = this.stops.find((x) => x.id === item.stopId);
    return s?.name || item.stopId.toString();
  }
}
