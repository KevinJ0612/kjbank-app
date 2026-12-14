import { formatMoney, formatFechaRelativa, getBadgeFechaPago } from './uiHelpers.js';

export class DashboardView {
  static render(container, {
    prestamos,
    filtroActual = 'Todos',
    onFiltrar,
    onVerDetalle,
    onAbrirAbono,
    onAbrirNuevoPrestamo,
  }) {
    const activos = prestamos.filter((p) => p.estado === 'Activo');
    const porCobrarTotal = activos.reduce((acc, p) => acc + p.saldoPendiente, 0);
    const totalPrestado = activos.reduce((acc, p) => acc + p.totalAPagar, 0);
    const totalRecibido = activos.reduce((acc, p) => acc + p.totalAbonado, 0);

    const listaFiltrada = prestamos.filter((p) => {
      if (filtroActual === 'Todos') return p.estado === 'Activo';
      if (filtroActual === 'Completados') return p.estado === 'Completado';
      return p.estado === 'Activo' && p.relacion === filtroActual;
    });

    const filtros = ['Todos', 'Familia', 'Amigos', 'Conocidos', 'Completados'];

    container.innerHTML = `
      <div class="max-w-md mx-auto min-h-screen bg-[#F8FAFC] px-4 pt-6 pb-12 text-slate-900 select-none">
        <header class="flex items-center justify-between mb-5">
          <div>
            <p class="text-[11px] font-semibold tracking-widest uppercase text-slate-400">KJBank</p>
            <h1 class="text-2xl font-bold tracking-tight text-slate-900">Mis Préstamos</h1>
          </div>
          <div class="w-9 h-9 rounded-full bg-slate-200/70 flex items-center justify-center text-xs font-bold text-slate-700">
            KJ
          </div>
        </header>

        <section class="bg-[#1E293B] text-white rounded-2xl p-5 shadow-sm mb-5">
          <p class="text-[11px] font-medium tracking-wider uppercase text-slate-300">Por cobrar total</p>
          <p class="text-3xl font-bold tracking-tight mt-1 tabular-nums">S/ ${formatMoney(porCobrarTotal)}</p>
          <p class="text-xs text-slate-300 mt-1.5 tabular-nums">
            S/ ${formatMoney(totalPrestado)} prestados &bull; S/ ${formatMoney(totalRecibido)} ya recibidos
          </p>
          <button
            id="btn-nuevo-prestamo"
            class="mt-4 inline-flex items-center gap-1.5 bg-white text-slate-900 text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-slate-100 active:scale-[0.98] transition cursor-pointer"
          >
            <span class="text-base leading-none">+</span> Nuevo préstamo
          </button>
        </section>

        <nav class="flex gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
          ${filtros
            .map((f) => {
              const activo = f === filtroActual;
              return `
                <button
                  data-filtro="${f}"
                  class="btn-filtro px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                    activo
                      ? 'bg-[#1E293B] text-white'
                      : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
                  }"
                >
                  ${f}
                </button>
              `;
            })
            .join('')}
        </nav>

        <main class="space-y-3">
          ${
            listaFiltrada.length === 0
              ? `
                <div class="bg-white border border-slate-200/80 rounded-2xl p-8 text-center">
                  <p class="text-sm font-medium text-slate-600">No hay préstamos en esta vista</p>
                  <p class="text-xs text-slate-400 mt-1">Toca "+ Nuevo préstamo" para registrar uno.</p>
                </div>
              `
              : listaFiltrada
                  .map((p) => {
                    const subtitulo =
                      p.tasa === 0
                        ? 'Sin intereses &bull; Capital puro'
                        : `Interés: ${p.tasa}% &bull; Total S/ ${formatMoney(p.totalAPagar)}`;

                    const badgeFecha =
                      p.estado === 'Activo' ? getBadgeFechaPago(p.fecha_pago, p.diasParaPago) : null;

                    const textoUltimo = p.ultimoAbono
                      ? `Último abono: S/ ${formatMoney(p.ultimoAbono.monto)} &bull; ${formatFechaRelativa(p.ultimoAbono.fecha_abono)} &bull; ${p.ultimoAbono.medio_pago}`
                      : 'Sin abonos registrados aún';

                    return `
                      <article
                        data-id="${p.id}"
                        class="card-prestamo bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-slate-300 transition cursor-pointer"
                      >
                        <div class="flex justify-between items-start gap-2">
                          <div class="min-w-0">
                            <h2 class="text-[15px] font-semibold text-slate-900 truncate">
                              ${p.deudor_nombre} <span class="font-normal text-slate-500">(${p.relacion})</span>
                            </h2>
                            <p class="text-xs text-slate-400 mt-0.5">${subtitulo}</p>
                          </div>
                          ${
                            p.estado === 'Completado'
                              ? `<span class="shrink-0 text-[11px] font-medium bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">Pagado</span>`
                              : badgeFecha
                              ? `<span class="shrink-0 text-[10px] font-medium border px-2 py-0.5 rounded-full ${badgeFecha.clase}">${badgeFecha.texto}</span>`
                              : ''
                          }
                        </div>

                        <div class="flex justify-between items-baseline mt-3.5 tabular-nums">
                          <p class="text-base font-bold text-slate-900">S/ ${formatMoney(p.saldoPendiente)} <span class="text-xs font-medium text-slate-500">por pagar</span></p>
                          <p class="text-xs text-slate-400">de S/ ${formatMoney(p.totalAPagar)}</p>
                        </div>

                        <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
                          <div
                            class="h-full bg-[#334155] rounded-full transition-all duration-300"
                            style="width: ${p.porcentajePagado}%"
                          ></div>
                        </div>

                        <div class="flex items-center justify-between gap-2 mt-3.5 pt-2.5 border-t border-slate-100">
                          <p class="text-[11px] text-slate-400 truncate">${textoUltimo}</p>
                          ${
                            p.estado === 'Activo'
                              ? `
                                <button
                                  data-abonar-id="${p.id}"
                                  class="btn-abonar-rapido shrink-0 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-lg transition cursor-pointer"
                                >
                                  Abonar
                                </button>
                              `
                              : ''
                          }
                        </div>
                      </article>
                    `;
                  })
                  .join('')
          }
        </main>
      </div>
    `;

    container.querySelector('#btn-nuevo-prestamo')?.addEventListener('click', onAbrirNuevoPrestamo);

    container.querySelectorAll('.btn-filtro').forEach((btn) => {
      btn.addEventListener('click', () => onFiltrar(btn.dataset.filtro));
    });

    container.querySelectorAll('.btn-abonar-rapido').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onAbrirAbono(btn.dataset.abonarId);
      });
    });

    container.querySelectorAll('.card-prestamo').forEach((card) => {
      card.addEventListener('click', () => onVerDetalle(card.dataset.id));
    });
  }
}