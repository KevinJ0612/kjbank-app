import { formatMoney, getLocalDateTimeInput } from './uiHelpers.js';

export class AbonoModalView {
  static render(modalContainer, { prestamo, onCerrar, onConfirmarAbono }) {
    let medioSeleccionado = 'Yape';

    modalContainer.innerHTML = `
      <div id="overlay-abono" class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div class="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-xl animate-fade-in">
          <!-- Cabecera modal -->
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <button id="btn-cerrar-modal" class="text-slate-400 hover:text-slate-700 text-xl leading-none px-1 cursor-pointer">&times;</button>
            <h3 class="text-sm font-bold text-slate-900">Registrar Abono</h3>
            <span class="w-5"></span>
          </div>

          <form id="form-abono" class="mt-4">
            <p class="text-center text-xs text-slate-500">
              Abono para <strong class="text-slate-800">${prestamo.deudor_nombre}</strong> &bull; Saldo actual: S/ ${formatMoney(prestamo.saldoPendiente)}
            </p>

            <!-- Monto grande centrado -->
            <div class="flex items-baseline justify-center gap-1 my-5 tabular-nums">
              <span class="text-xl font-semibold text-slate-400">S/</span>
              <input
                id="input-monto-abono"
                type="number"
                step="0.01"
                min="0.1"
                max="${prestamo.saldoPendiente}"
                value="30"
                required
                class="w-32 text-center text-4xl font-bold text-slate-900 focus:outline-none border-b-2 border-transparent focus:border-slate-300"
              />
            </div>

            <!-- Botones rápidos de monto -->
            <div class="grid grid-cols-4 gap-2 mb-5">
              ${[10, 20, 30, 50]
                .map(
                  (val) => `
                  <button
                    type="button"
                    data-monto-rapido="${val}"
                    class="btn-monto-rapido py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-700 transition cursor-pointer"
                  >
                    + S/ ${val}
                  </button>
                `
                )
                .join('')}
            </div>

            <!-- Medio de pago -->
            <div class="mb-4">
              <label class="block text-xs font-medium text-slate-500 mb-2">Medio de pago</label>
              <div class="grid grid-cols-4 gap-2" id="grupo-medios">
                ${['Yape', 'Plin', 'Efectivo', 'Transferencia']
                  .map(
                    (medio) => `
                    <button
                      type="button"
                      data-medio="${medio}"
                      class="btn-medio py-2 px-1 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        medio === 'Yape'
                          ? 'bg-purple-100/90 border-purple-300 text-purple-900'
                          : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100'
                      }"
                    >
                      ${medio}
                    </button>
                  `
                  )
                  .join('')}
              </div>
            </div>

            <!-- Fecha y hora -->
            <div class="mb-4">
              <label class="block text-xs font-medium text-slate-500 mb-1.5">Fecha y hora</label>
              <input
                id="input-fecha-abono"
                type="datetime-local"
                value="${getLocalDateTimeInput()}"
                required
                class="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-slate-400"
              />
            </div>

            <!-- Nota opcional -->
            <div class="mb-5">
              <label class="block text-xs font-medium text-slate-500 mb-1.5">Nota (opcional)</label>
              <input
                id="input-nota-abono"
                type="text"
                placeholder="Ej. Abono diario"
                class="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-slate-400"
              />
            </div>

            <button
              id="btn-submit-abono"
              type="submit"
              class="w-full bg-[#1E293B] hover:bg-slate-800 disabled:opacity-50 text-white text-sm font-semibold py-3.5 rounded-xl transition cursor-pointer"
            >
              Confirmar Abono
            </button>
          </form>
        </div>
      </div>
    `;

    const inputMonto = modalContainer.querySelector('#input-monto-abono');

    // Chips de monto rápido
    modalContainer.querySelectorAll('.btn-monto-rapido').forEach((btn) => {
      btn.addEventListener('click', () => {
        inputMonto.value = btn.dataset.montoRapido;
      });
    });

    // Selección visual de medio de pago
    const estilosActivos = {
      Yape: 'bg-purple-100/90 border-purple-300 text-purple-900',
      Plin: 'bg-sky-100/90 border-sky-300 text-sky-900',
      Efectivo: 'bg-emerald-100/90 border-emerald-300 text-emerald-900',
      Transferencia: 'bg-slate-200 border-slate-400 text-slate-900',
    };

    modalContainer.querySelectorAll('.btn-medio').forEach((btn) => {
      btn.addEventListener('click', () => {
        medioSeleccionado = btn.dataset.medio;
        modalContainer.querySelectorAll('.btn-medio').forEach((b) => {
          b.className =
            'btn-medio py-2 px-1 rounded-xl text-xs font-semibold border transition cursor-pointer bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100';
        });
        btn.className = `btn-medio py-2 px-1 rounded-xl text-xs font-semibold border transition cursor-pointer ${estilosActivos[medioSeleccionado]}`;
      });
    });

    // Cerrar modal
    const cerrar = () => {
      modalContainer.innerHTML = '';
      if (onCerrar) onCerrar();
    };

    modalContainer.querySelector('#btn-cerrar-modal')?.addEventListener('click', cerrar);
    modalContainer.querySelector('#overlay-abono')?.addEventListener('click', (e) => {
      if (e.target.id === 'overlay-abono') cerrar();
    });

    // Envío del formulario
    modalContainer.querySelector('#form-abono')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btnSubmit = modalContainer.querySelector('#btn-submit-abono');
      btnSubmit.disabled = true;
      btnSubmit.textContent = 'Guardando...';

      await onConfirmarAbono({
        prestamo_id: prestamo.id,
        monto: Number(inputMonto.value),
        medio_pago: medioSeleccionado,
        fecha_abono: modalContainer.querySelector('#input-fecha-abono').value,
        nota: modalContainer.querySelector('#input-nota-abono').value,
      });

      cerrar();
    });
  }
}