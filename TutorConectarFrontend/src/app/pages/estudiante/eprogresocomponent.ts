import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Datos, Datosservice } from '../../core/datosservice';
import { Loginservice } from '../../core/loginservice';
import { Toastservice } from '../../core/toastservice';
import { Reporteprogresoservice } from '../../services/reporteprogresoservice';
import { ReporteProgresoDTO } from '../../models/ReporteProgresoDTO';
import { PROGRESOS } from '../../models/Constantes';

/** Mi progreso (estudiante): reportes que escribieron sus tutores, con filtro por tutor y por materia. Solo lectura. */
@Component({
  selector: 'app-eprogreso',
  imports: [FormsModule, DatePipe],
  templateUrl: './eprogresocomponent.html',
})
export class Eprogresocomponent implements OnInit {
  private dS = inject(Datosservice)
  private rS = inject(Reporteprogresoservice)
  private auth = inject(Loginservice)
  private toast = inject(Toastservice)

  d = new Datos()
  reportes: ReporteProgresoDTO[] = []
  idTutor: number | null = null
  idMateria: number | null = null
  cargando = true
  pct = PROGRESOS

  ngOnInit() {
    this.dS.cargar(['usuarios', 'tutores', 'materias', 'sesiones']).subscribe(d => {
      this.d = d
      // Backend: GET /api/reportes-progreso/estudiante/{id}
      this.rS.listByEstudiante(this.auth.id()).subscribe({
        next: r => { this.reportes = r; this.cargando = false },
        error: e => { this.cargando = false; this.toast.http(e) },
      })
    })
  }

  /** Tutores que le han escrito reportes (para el filtro) */
  get tutores() {
    const ids = new Set(this.reportes.map(r => r.idTutor))
    return this.d.tutores.filter(t => ids.has(t.idTutor))
  }
  /** Materias de sus reportes (para el filtro) */
  get materias() {
    const ids = new Set(this.reportes.map(r => this.d.sesion(r.idSesion)?.idMateria).filter(x => !!x))
    return this.d.materias.filter(m => ids.has(m.idMateria))
  }
  get lista(): ReporteProgresoDTO[] {
    return this.reportes
      .filter(r => !this.idTutor || r.idTutor === this.idTutor)
      .filter(r => !this.idMateria || this.d.sesion(r.idSesion)?.idMateria === this.idMateria)
      .sort((a, b) => (b.fechaReporte ?? '').localeCompare(a.fechaReporte ?? ''))
  }
  /** Promedio del avance (0-100) de los reportes mostrados */
  get avance(): number {
    const v = this.lista.map(r => this.pct[r.progreso]).filter(x => x !== undefined)
    return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0
  }
}
