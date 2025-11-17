import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { TieredMenuModule } from 'primeng/tieredmenu';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-header',
  imports: [CommonModule, OverlayBadgeModule, TieredMenuModule, DialogModule, InputTextModule, PasswordModule, ButtonModule, ReactiveFormsModule],
  standalone: true,
  templateUrl: './header.html',
})
export class Header implements OnInit, OnDestroy {
  @Input() collapsed = true;
  @Output() toggleMenu = new EventEmitter<void>();

  items: MenuItem[] = [];
  isLoggedIn = false;
  username = '';
  showPasswordDialog = false;
  passwordForm: FormGroup;
  savingPassword = false;
  passwordError = '';
  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;
  private authSubscription?: Subscription;
  private userSubscription?: Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    });
  }

  handleToggle() {
    this.toggleMenu.emit();
  }

  ngOnInit(): void {
    this.updateMenuItems();
    this.authSubscription = this.authService.authState$.subscribe(() => {
      this.updateMenuItems();
    });
    this.userSubscription = this.authService.user$.subscribe(user => {
      this.username = user?.username ?? '';
    });
  }

  ngOnDestroy(): void {
    this.authSubscription?.unsubscribe();
    this.userSubscription?.unsubscribe();
  }

  private updateMenuItems(): void {
    this.isLoggedIn = this.authService.isLoggedIn();

    if (this.isLoggedIn) {
      this.items = [
        {
          label: 'Configuración',
          icon: 'pi pi-cog',
          command: () => console.log('Configuración clicked')
        },
        {
          label: 'Información',
          icon: 'pi pi-info-circle',
          command: () => console.log('Información clicked')
        },
        {
          label: 'Cambio de contraseña',
          icon: 'pi pi-lock',
          command: () => this.openPasswordDialog()
        },
        { separator: true },
        {
          label: 'Cerrar sesión',
          icon: 'pi pi-sign-out',
          command: () => this.logout()
        }
      ];
    } else {
      this.items = [
        {
          label: 'Iniciar sesión',
          icon: 'pi pi-sign-in',
          command: () => this.goToLogin()
        },
        {
          label: 'Registrarse',
          icon: 'pi pi-user-plus',
          command: () => this.goToRegister()
        }
      ];
    }
  }

  private logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  private goToLogin(): void {
    this.router.navigate(['/login']);
  }

  private goToRegister(): void {
    this.router.navigate(['/register']);
  }

  openPasswordDialog(): void {
    this.passwordForm.reset();
    this.passwordError = '';
    this.showPasswordDialog = true;
  }

  submitPassword(): void {
    this.passwordForm.markAllAsTouched();
    if (this.passwordForm.invalid) return;

    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.value;
    if (newPassword !== confirmPassword) {
      this.passwordError = 'Las contraseñas no coinciden';
      return;
    }

    this.passwordError = '';
    this.savingPassword = true;
    this.authService.resetPassword({ currentPassword, newPassword }).subscribe({
      next: () => {
        this.savingPassword = false;
        this.showPasswordDialog = false;
      },
      error: (err) => {
        this.passwordError = err?.error?.error || 'No se pudo cambiar la contraseña';
        this.savingPassword = false;
      }
    });
  }
}
