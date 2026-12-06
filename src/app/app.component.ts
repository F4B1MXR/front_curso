import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Curso, CursoService } from './curso.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private api = inject(CursoService);
  title = 'Gestión de cursos';
  cursos: Curso[] = [];
  nombre = '';
  creditos: number | null = null;
  estado = 'ACTIVO';
  id: number | null = null;
  ocupado = false;
  mensaje = '';
  username = '';
  password = '';
  autenticado = !!sessionStorage.getItem('token');
  isAdmin = this.hasAdminRole();

  ngOnInit() {
    if (this.autenticado) this.cargar();
  }

  registrar() {
    if (!this.username.trim() || this.password.length < 8) {
      this.mensaje = 'Usuario requerido y contraseña de al menos 8 caracteres';
      return;
    }
    this.ocupado = true;
    this.api.registrar(this.username.trim(), this.password).subscribe({
      next: () => {
        this.mensaje = 'Estudiante registrado';
        this.password = '';
        this.ocupado = false;
      },
      error: error => { this.error(error); this.ocupado = false; }
    });
  }

  iniciarSesion() {
    if (!this.username.trim() || !this.password) return;
    this.ocupado = true;
    this.api.login(this.username.trim(), this.password).subscribe({
      next: response => {
        sessionStorage.setItem('token', response.accessToken);
        this.autenticado = true;
        this.isAdmin = this.hasAdminRole();
        this.password = '';
        this.mensaje = 'Sesión iniciada';
        this.ocupado = false;
        this.cargar();
      },
      error: error => { this.error(error); this.ocupado = false; }
    });
  }

  cerrarSesion() {
    sessionStorage.removeItem('token');
    this.autenticado = false;
    this.isAdmin = false;
    this.cursos = [];
    this.mensaje = 'Sesión cerrada';
  }

  cargar() {
    this.ocupado = true;
    this.api.listar().pipe(finalize(() => this.ocupado = false)).subscribe({
      next: datos => this.cursos = datos,
      error: error => this.error(error)
    });
  }

  guardar() {
    if (this.ocupado || !this.nombre.trim() || this.creditos === null
        || this.creditos < 1 || this.creditos > 6 || !this.estado) return;
    this.ocupado = true;
    this.mensaje = '';
    this.api.guardar({
      nombre: this.nombre.trim(),
      creditos: this.creditos,
      estado: this.estado
    }, this.id).subscribe({
      next: () => {
        this.limpiar();
        this.mensaje = 'Guardado';
        this.cargar();
      },
      error: error => { this.error(error); this.ocupado = false; }
    });
  }

  editar(curso: Curso) {
    this.id = curso.id;
    this.nombre = curso.nombre;
    this.creditos = curso.creditos;
    this.estado = curso.estado;
  }

  limpiar() {
    this.id = null;
    this.nombre = '';
    this.creditos = null;
    this.estado = 'ACTIVO';
  }

  eliminar(curso: Curso) {
    if (this.ocupado || !confirm(`¿Eliminar el curso ${curso.nombre}?`)) return;
    this.ocupado = true;
    this.api.eliminar(curso.id).subscribe({
      next: () => {
        this.limpiar();
        this.mensaje = 'Eliminado';
        this.cargar();
      },
      error: error => { this.error(error); this.ocupado = false; }
    });
  }

  private hasAdminRole(): boolean {
    const token = sessionStorage.getItem('token');
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role === 'ROLE_ADMIN';
    } catch {
      return false;
    }
  }

  error(error: any) {
    this.mensaje = ({
      0: 'Sin conexión o CORS',
      400: 'Datos inválidos',
      401: 'Sesión no válida',
      403: 'Sin permiso',
      404: 'Curso no encontrado',
      409: 'Usuario existente',
      500: 'Error del servidor'
    } as Record<number, string>)[error.status] || 'Error inesperado';
  }
}
