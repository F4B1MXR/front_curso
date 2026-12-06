import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { API } from './curso.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const token = sessionStorage.getItem('token');
  const autenticada = token && req.url.startsWith(API)
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(autenticada).pipe(catchError(error => {
    console.error('HTTP:', error.status);
    return throwError(() => error);
  }));
};
