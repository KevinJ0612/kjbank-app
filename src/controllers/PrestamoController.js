import { PrestamoModel } from '../models/PrestamoModel.js';
import { AbonoModel } from '../models/AbonoModel.js';
import { DashboardView } from '../views/DashboardView.js';
import { DetalleView } from '../views/DetalleView.js';
import { AbonoModalView } from '../views/AbonoModalView.js';
import { NuevoPrestamoModalView } from '../views/NuevoPrestamoModalView.js';

export class PrestamoController {
  constructor(appContainer, modalContainer) {
    this.appContainer = appContainer;
    this.modalContainer = modalContainer;

    this.prestamos = [];
    this.filtroActual = 'Todos';
    this.vistaActual = 'dashboard';
    this.prestamoSeleccionadoId = null;
  }

  async init() {
    this.appContainer.innerHTML = `
      <div class="max-w-md mx-auto min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <p class="text-xs font-medium text-slate-400 tracking-wide">Cargando KJBank...</p>
      </div>
    `;
    await this.recargarYRenderizar();
  }

  async recargarYRenderizar() {
    try {
      this.prestamos = await PrestamoModel.listarTodos();
      this.renderizarVista();
    } catch (error) {
      console.error('Error al sincronizar con Supabase:', error);
      this.appContainer.innerHTML = `
        <div class="max-w-md mx-auto min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
          <p class="text-sm font-semibold text-rose-600">Error de conexión con la base de datos</p>
          <p class="text-xs text-slate-500 mt-1">${error.message || 'Verifica tus claves en el archivo .env'}</p>
        </div>
      `;
    }
  }

  renderizarVista() {
    if (this.vistaActual === 'detalle' && this.prestamoSeleccionadoId) {
      const prestamo = this.prestamos.find((p) => p.id === this.prestamoSeleccionadoId);

      if (prestamo) {
        DetalleView.render(this.appContainer, {
          prestamo,
          onVolver: () => {
            this.vistaActual = 'dashboard';
            this.prestamoSeleccionadoId = null;
            this.renderizarVista();
          },
          onEditarPrestamo: (p) => this.abrirModalPrestamo(p),
          onEliminarPrestamo: async (p) => {
            if (!confirm(`¿Eliminar el préstamo de ${p.deudor_nombre} y todos sus abonos?`)) return;
            await PrestamoModel.eliminar(p.id);
            this.vistaActual = 'dashboard';
            this.prestamoSeleccionadoId = null;
            await this.recargarYRenderizar();
          },
          onAbrirAbono: (id) => this.abrirModalAbono(id),
          onEliminarAbono: async (abonoId, prestamoId) => {
            if (!confirm('¿Eliminar este abono del historial?')) return;
            await AbonoModel.eliminar(abonoId, prestamoId);
            await this.recargarYRenderizar();
          },
        });
        return;
      }
    }

    this.vistaActual = 'dashboard';
    DashboardView.render(this.appContainer, {
      prestamos: this.prestamos,
      filtroActual: this.filtroActual,
      onFiltrar: (nuevoFiltro) => {
        this.filtroActual = nuevoFiltro;
        this.renderizarVista();
      },
      onVerDetalle: (id) => {
        this.prestamoSeleccionadoId = id;
        this.vistaActual = 'detalle';
        this.renderizarVista();
      },
      onAbrirAbono: (id) => this.abrirModalAbono(id),
      onAbrirNuevoPrestamo: () => this.abrirModalPrestamo(null),
    });
  }

  abrirModalAbono(prestamoId) {
    const prestamo = this.prestamos.find((p) => p.id === prestamoId);
    if (!prestamo) return;

    AbonoModalView.render(this.modalContainer, {
      prestamo,
      onConfirmarAbono: async (datosAbono) => {
        await AbonoModel.registrar(datosAbono);
        await this.recargarYRenderizar();
      },
    });
  }

  abrirModalPrestamo(prestamoEditar = null) {
    NuevoPrestamoModalView.render(this.modalContainer, {
      prestamo: prestamoEditar,
      onGuardarPrestamo: async (datosPrestamo) => {
        if (prestamoEditar) {
          await PrestamoModel.actualizar(prestamoEditar.id, datosPrestamo);
        } else {
          await PrestamoModel.crear(datosPrestamo);
        }
        await this.recargarYRenderizar();
      },
    });
  }
}