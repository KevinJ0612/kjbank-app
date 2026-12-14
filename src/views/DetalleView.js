import { formatMoney, formatFechaRelativa, getBadgeMedioPago, getBadgeFechaPago } from './uiHelpers.js';

export class DetalleView {
  static render(container, {
    prestamo,
    onVolver,
    onEditarPrestamo,
    onEliminarPrestamo,
    onAbrirAbono,
    onEliminarAbono,
  }) {
    const inicial = prestamo.deudor_nombre.charAt(0).toUpperCase();
    const modoTexto =
      prestamo.tasa === 0
        ? 'Préstamo sin interés &bull; Solo capital'
        : `Interés: ${prestamo.tasa}% mensual &bull; Total S/ ${formatMoney(prestamo.totalAPagar)}`;

    const badgeFecha =
      prestamo.estado === 'Activo' ? getBadgeFechaPago(prestamo.fecha_pago, prestamo.diasParaPago) : null;

    container.innerHTML = `
      <div class="max-w-md mx-auto min-h-screen bg-white px-4 pt-5 pb-12 text-slate-900 select-none">
        <!-- Barra superior con acciones de Editar y Eliminar -->
        <header class="flex items-center justify-between pb-4 border-b border-slate-100">
          <button
            id="btn-volver"
            class="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-950 py-1 cursor-pointer"
          >
            <span class="text-lg leading-none">&larr;</span>
            <span>Volver</span>
          </button>

          <div class="flex items-center gap-2">
            <button
              id="btn-editar-prestamo"
              class="text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              Editar
            </button>
            <button
              id="btn-eliminar-prestamo"
              class="text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/80 px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        </header>

        <!-- Identidad del deudor -->
        <section class="flex items-center justify-between gap-3 mt-5">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="w-11 h-11 shrink-0 rounded-full bg-slate-100 border border-slate-200/70 flex items-center justify-center text-base font-bold text-slate-700">
              ${inicial}
            </div>
            <div class="min-w-0">
              <h1 class="text-base font-bold text-slate-900 truncate">
                ${prestamo.deudor_nombre} <span class="font-normal text-slate-500">(${prestamo.relacion})</span>
              </h1>
              <p class="text-xs text-slate-400 mt-0.5">${modoTexto}</p>
            </div>
          </div>

          ${
            badgeFecha
              ? `<span class="shrink-0 text-[11px] font-medium border px-2.5 py-1 rounded-full ${badgeFecha.clase}">${badgeFecha.texto}</span>`
              : ''
          }
        </section>

        <!-- Saldo pendiente y progreso -->
        <section class="mt-6 tabular-nums">
          <p class="text-3xl font-bold tracking-tight text-slate-900">
            S/ ${formatMoney(prestamo.saldoPendiente)} <span class="text-lg font-semibold text-slate-700">pendiente</span>
          </p>
          <p class="text-xs text-slate-400 mt-1">
            De S/ ${formatMoney(prestamo.totalAPagar)} ${prestamo.tasa === 0 ? 'prestados' : 'a cobrar'}
          </p>

          <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-4">
            <div
              class="h-full bg-[#334155] rounded-full transition-all duration-300"
              style="width: ${prestamo.porcentajePagado}%"
            ></div>
          </div>

          <p class="text-xs text-slate-500 mt-2">
            ${prestamo.porcentajePagado}% pagado (S/ ${formatMoney(prestamo.totalAbonado)} devueltos)
          </p>
        </section>

        ${
          prestamo.estado === 'Activo'
            ? `
              <button
                id="btn-registrar-abono-detalle"
                class="w-full mt-5 bg-[#1E293B] hover:bg-slate-800 active:scale-[0.99] text-white text-sm font-semibold py-3 rounded-xl shadow-xs transition cursor-pointer"
              >
                + Registrar Abono
              </button>
            `
            : `
              <div class="mt-5 bg-emerald-50 border border-emerald-200/70 text-emerald-800 text-xs font-medium text-center py-3 rounded-xl">
                Préstamo liquidado al 100%
              </div>
            `
        }

        <!-- Historial de abonos -->
        <section class="mt-7">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-semibold text-slate-900">Historial de abonos</h2>
            <span class="text-xs text-slate-400">${prestamo.abonos.length} movimientos</span>
          </div>

          <div class="divide-y divide-slate-100 border-t border-slate-100">
            ${prestamo.abonos
              .map(
                (abono) => `
                <div class="py-3.5 flex items-center justify-between gap-3">
                  <div class="min-w-0">
                    <p class="text-xs font-medium text-slate-700">${formatFechaRelativa(abono.fecha_abono)}</p>
                    ${
                      abono.nota
                        ? `<p class="text-[11px] text-slate-400 truncate mt-0.5">${abono.nota}</p>`
                        : ''
                    }
                  </div>

                  <div class="flex items-center gap-2.5 shrink-0 tabular-nums">
                    <span class="text-sm font-bold text-slate-900">+ S/ ${formatMoney(abono.monto)}</span>
                    <span class="text-[11px] font-medium px-2.5 py-0.5 rounded-full ${getBadgeMedioPago(abono.medio_pago)}">
                      ${abono.medio_pago}
                    </span>
                    <button
                      data-eliminar-abono="${abono.id}"
                      title="Eliminar abono"
                      class="text-slate-300 hover:text-rose-500 text-sm px-1 transition cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              `
              )
              .join('')}

            <div class="py-3.5 flex items-center justify-between text-xs text-slate-400 tabular-nums">
              <span>${formatFechaRelativa(prestamo.fecha_inicio)} &bull; Préstamo inicial</span>
              <span class="font-medium text-slate-600">S/ ${formatMoney(prestamo.capital)} prestados</span>
            </div>
          </div>
        </section>
      </div>
    `;

    container.querySelector('#btn-volver')?.addEventListener('click', onVolver);
    container.querySelector('#btn-editar-prestamo')?.addEventListener('click', () => {
      onEditarPrestamo(prestamo);
    });
    container.querySelector('#btn-eliminar-prestamo')?.addEventListener('click', () => {
      onEliminarPrestamo(prestamo);
    });
    container.querySelector('#btn-registrar-abono-detalle')?.addEventListener('click', () => {
      onAbrirAbono(prestamo.id);
    });

    container.querySelectorAll('[data-eliminar-abono]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onEliminarAbono(btn.dataset.eliminarAbono, prestamo.id);
      });
    });
  }
}