import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { StopService } from '../../../services/stop.service';
import { StopI, StopStatus } from '../../../models/stop.models';

@Component({
  selector: 'app-update',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {
  stopForm: FormGroup;
  stopId: number | null = null;
  loading = false;
  saving = false;
  statusOptions: StopStatus[] = ['ACTIVO', 'INACTIVO'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private stopService: StopService,
    private messageService: MessageService
  ) {
    this.stopForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(120)]],
      direction: ['', [Validators.required, Validators.maxLength(200)]],
      orderHint: [null, [Validators.min(0)]],
      landmark: [''],
      status: ['ACTIVO', Validators.required]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'ID de parada no encontrado' });
      this.router.navigate(['/stops']);
      return;
    }
    this.stopId = Number(idParam);
    this.loadStop();
  }

  private loadStop(): void {
    if (!this.stopId) return;
    this.loading = true;
    this.stopService.getStopById(this.stopId).subscribe({
      next: (stop) => {
        this.patchForm(stop);
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la parada' });
        this.loading = false;
        this.router.navigate(['/stops']);
      }
    });
  }

  private patchForm(stop: StopI): void {
    this.stopForm.patchValue({
      name: stop.name,
      direction: stop.direction,
      orderHint: stop.orderHint ?? null,
      landmark: stop.landmark || '',
      status: stop.status ?? 'ACTIVO'
    });
  }

  get f() {
    return this.stopForm.controls;
  }

  onSubmit(): void {
    if (!this.stopId) return;
    this.stopForm.markAllAsTouched();
    if (this.stopForm.invalid) return;

    this.saving = true;
    const v = this.stopForm.value;
    const payload: StopI = {
      name: v.name,
      direction: v.direction,
      orderHint: v.orderHint !== null && v.orderHint !== undefined ? Number(v.orderHint) : null,
      landmark: v.landmark || null,
      status: v.status
    };

    this.stopService.updateStop(this.stopId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizada', detail: 'Parada actualizada correctamente' });
        this.saving = false;
        this.router.navigate(['/stops']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la parada' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/stops']);
  }
}
