import { getFechaEnUnMes } from './uiHelpers.js';

export class NuevoPrestamoModalView {
  static render(modalContainer, { prestamo = null, onCerrar, onGuardarPrestamo }) {
    const esEdicion = Boolean(prestamo);
    const relacionInicial = prestamo ? prestamo.relacion : 'Familia';
    const tasaInicial = prestamo ? prestamo.tasa : 0;

    modalContainer.innerHTML = `
      <div id="overlay-nuevo" class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div class="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-xl">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <button id="btn-cerrar-nuevo" class="text-slate-400 hover:text-slate-700 text-xl leading-none px-1 cursor-pointer">&times;</button>
            <h3 class="text-sm font-bold text-slate-900">${esEdicion ? 'Editar Préstamo' : 'Nuevo Préstamo'}</h3>
            <span class="w-5"></span>
          </div>

          <form id="form-nuevo-prestamo" class="mt-4 space-y-4">
            <div>
              <label class="block text-xs font-medium text-slate-500 mb-1.5">Nombre de la persona</label>
              <input
                id="input-deudor"
                type="text"
                value="${prestamo ? prestamo.deudor_nombre : ''}"
                placeholder="Ej. Papá, Jackeline, Pepe"
                required
                class="w-full text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-slate-400"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-slate-500 mb-1.5">Relación</label>
                <select
                  id="select-relacion"
                  class="w-full text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-slate-400"
                >
                  <option value="Familia" ${relacionInicial === 'Familia' ? 'selected' : ''}>Familia</option>
                  <option value="Amigos" ${relacionInicial === 'Amigos' ? 'selected' : ''}>Amigos</option>
                  <option value="Conocidos" ${relacionInicial === 'Conocidos' ? 'selected' : ''}>Conocidos</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-slate-500 mb-1.5">Monto prestado (S/)</label>
                <input
                  id="input-capital"
                  type="number"
                  step="0.01"
                  min="1"
                  value="${prestamo ? prestamo.capital : ''}"
                  placeholder="500"
                  required
                  class="w-full text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-slate-400 tabular-nums"
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="text-xs font-medium text-slate-500">Interés (%)</label>
                  <span id="hint-tasa" class="text-[10px] text-slate-400">${tasaInicial === 0 ? 'Solo capital' : 'Mensual'}</span>
                </div>
                <input
                  id="input-tasa"
                  type="number"
                  step="0.1"
                  min="0"
                  value="${tasaInicial}"
                  required
                  class="w-full text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-slate-400 tabular-nums"
                />
              </div>

              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="text-xs font-medium text-slate-500">Fecha de pago</label>
                  <button
                    type="button"
                    id="btn-un-mes"
                    class="text-[10px] font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded cursor-pointer"
                  >
                    + 1 mes
                  </button>
                </div>
                <input
                  id="input-fecha-pago"
                  type="date"
                  value="${prestamo && prestamo.fecha_pago ? prestamo.fecha_pago : ''}"
                  class="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <button
              id="btn-submit-prestamo"
              type="submit"
              class="w-full bg-[#1E293B] hover:bg-slate-800 disabled:opacity-50 text-white text-sm font-semibold py-3.5 rounded-xl transition cursor-pointer mt-2"
            >
              ${esEdicion ? 'Guardar Cambios' : 'Crear Préstamo'}
            </button>
          </form>
        </div>
      </div>
    `;

    const selectRelacion = modalContainer.querySelector('#select-relacion');
    const inputTasa = modalContainer.querySelector('#input-tasa');
    const hintTasa = modalContainer.querySelector('#hint-tasa');
    const inputFechaPago = modalContainer.querySelector('#input-fecha-pago');

    if (!esEdicion) {
      selectRelacion.addEventListener('change', () => {
        if (selectRelacion.value === 'Familia') {
          inputTasa.value = 0;
          hintTasa.textContent = 'Solo capital';
        } else {
          inputTasa.value = 15;
          hintTasa.textContent = 'Mensual';
        }
      });
    }

    modalContainer.querySelector('#btn-un-mes')?.addEventListener('click', () => {
      inputFechaPago.value = getFechaEnUnMes();
    });

    const cerrar = () => {
      modalContainer.innerHTML = '';
      if (onCerrar) onCerrar();
    };

    modalContainer.querySelector('#btn-cerrar-nuevo')?.addEventListener('click', cerrar);
    modalContainer.querySelector('#overlay-nuevo')?.addEventListener('click', (e) => {
      if (e.target.id === 'overlay-nuevo') cerrar();
    });

    modalContainer.querySelector('#form-nuevo-prestamo')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = modalContainer.querySelector('#btn-submit-prestamo');
      btn.disabled = true;
      btn.textContent = 'Guardando...';

      await onGuardarPrestamo({
        deudor_nombre: modalContainer.querySelector('#input-deudor').value,
        relacion: selectRelacion.value,
        monto_prestado: Number(modalContainer.querySelector('#input-capital').value),
        tasa_interes: Number(inputTasa.value),
        fecha_pago: inputFechaPago.value || null,
      });

      cerrar();
    });
  }
}