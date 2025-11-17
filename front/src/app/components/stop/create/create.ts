import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { StopService } from '../../../services/stop.service';
import { StopI, StopStatus } from '../../../models/stop.models';

@Component({
  selector: 'app-create',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, ButtonModule, ToastModule],
  templateUrl: './create.html',
  styleUrl: './create.css',
  providers: [MessageService]
})
export class Create {
  stopForm: FormGroup;
  saving = false;
  statusOptions: StopStatus[] = ['ACTIVO', 'INACTIVO'];

  constructor(
    private fb: FormBuilder,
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

  get f() {
    return this.stopForm.controls;
  }

  onSubmit(): void {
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

    this.stopService.createStop(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creada', detail: 'Parada registrada correctamente' });
        this.saving = false;
        this.router.navigate(['/stops']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar la parada' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/stops']);
  }
}
