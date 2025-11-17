import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

// Intercepta respuestas con expiración/invalidación de token y cierra sesión.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const status = error.status;

      // Solo cerramos sesión cuando el token no es válido/expiró (401).
      // Un 403 suele ser falta de permisos: se deja al componente decidir cómo mostrarlo.
      if (status === HttpStatusCode.Unauthorized) {
        auth.logout();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
