import { supabase } from '../config/supabase.js';
import { PrestamoModel } from './PrestamoModel.js';

export class AbonoModel {
  // Registrar un pago parcial o total
  static async registrar({ prestamo_id, monto, medio_pago, nota = '', fecha_abono = null }) {
    const payload = {
      prestamo_id,
      monto: Number(monto),
      medio_pago,
      nota: nota.trim() || 'Abono diario',
    };

    if (fecha_abono) {
      payload.fecha_abono = new Date(fecha_abono).toISOString();
    }

    const { data, error } = await supabase
      .from('abonos')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;

    // Verificar si con este abono ya se liquidó el préstamo
    const prestamoActualizado = await PrestamoModel.obtenerPorId(prestamo_id);
    if (prestamoActualizado.saldoPendiente <= 0 && prestamoActualizado.estado !== 'Completado') {
      await PrestamoModel.actualizarEstado(prestamo_id, 'Completado');
    }

    return data;
  }

  // Eliminar un abono en caso de error de registro
  static async eliminar(abonoId, prestamoId) {
    const { error } = await supabase
      .from('abonos')
      .delete()
      .eq('id', abonoId);

    if (error) throw error;

    // Si estaba completado y al borrar el abono vuelve a tener deuda, reactivarlo
    const prestamo = await PrestamoModel.obtenerPorId(prestamoId);
    if (prestamo.saldoPendiente > 0 && prestamo.estado === 'Completado') {
      await PrestamoModel.actualizarEstado(prestamoId, 'Activo');
    }
  }
}