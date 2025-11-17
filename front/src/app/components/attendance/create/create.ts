import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AssistanceService } from '../../../services/assistance.service';
import { AssistanceI, AssistanceStatus } from '../../../models/assistance.models';
import { StudentService } from '../../../services/student.service';
import { RouteService } from '../../../services/route.service';
import { BusService } from '../../../services/bus.service';
import { StudentI } from '../../../models/student.models';
import { RouteI } from '../../../models/route.models';
import { BusI } from '../../../models/bus.models';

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
  statusOptions: AssistanceStatus[] = ['ACTIVO', 'INACTIVO'];
  students: StudentI[] = [];
  routes: RouteI[] = [];
  buses: BusI[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private assistanceService: AssistanceService,
    private studentService: StudentService,
    private routeService: RouteService,
    private busService: BusService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      studentId: [null, Validators.required],
      routeId: [null, Validators.required],
      busId: [null, Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      status: ['ACTIVO', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadLookups();
  }

  private loadLookups(): void {
    this.studentService.getAllStudents().subscribe((s) => (this.students = s || []));
    this.routeService.getAllRoutes().subscribe((r) => (this.routes = r || []));
    this.busService.getAllBus().subscribe((b) => (this.buses = b || []));
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving = true;
    const v = this.form.value;
    const payload: AssistanceI = {
      studentId: Number(v.studentId),
      routeId: Number(v.routeId),
      busId: Number(v.busId),
      date: new Date(v.date),
      time: v.time,
      status: v.status
    };

    this.assistanceService.createAssistance(payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Creada', detail: 'Asistencia registrada correctamente' });
        this.saving = false;
        this.router.navigate(['/attendance']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar la asistencia' });
        this.saving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/attendance']);
  }
}
