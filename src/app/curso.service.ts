import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Curso {
  id: number;
  nombre: string;
  creditos: number;
  estado: string;
}

export type DatosCurso = Omit<Curso, 'id'>;
export const API = 'https://back-curso-1.onrender.com/api/';
const AUTH_API = 'https://back-curso-1.onrender.com/auth/';

@Injectable({ providedIn: 'root' })
export class CursoService {
  private http = inject(HttpClient);

  listar() {
    return this.http.get<Curso[]>(`${API}cursos`);
  }

  guardar(datos: DatosCurso, id: number | null) {
    return id === null
      ? this.http.post<Curso>(`${API}cursos`, datos)
      : this.http.put<Curso>(`${API}cursos/${id}`, datos);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${API}cursos/${id}`);
  }

  registrar(username: string, password: string) {
    return this.http.post<{ message: string }>(`${AUTH_API}signup`, { username, password });
  }

  login(username: string, password: string) {
    return this.http.post<{ accessToken: string }>(`${AUTH_API}login`, { username, password });
  }
}
