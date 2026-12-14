import { supabase } from '../config/supabase.js';

export class PrestamoModel {
  static _calcularMetricas(prestamo) {
    const abonos = (prestamo.abonos || []).sort(
      (a, b) => new Date(b.fecha_abono) - new Date(a.fecha_abono)
    );

    const capital = Number(prestamo.monto_prestado);
    const tasa = Number(prestamo.tasa_interes || 0);
    const interesTotal = capital * (tasa / 100);
    const totalAPagar = capital + interesTotal;

    const totalAbonado = abonos.reduce((acc, item) => acc + Number(item.monto), 0);
    const saldoPendiente = Math.max(0, totalAPagar - totalAbonado);
    const porcentajePagado =
      totalAPagar > 0 ? Math.min(100, Math.round((totalAbonado / totalAPagar) * 100)) : 0;

    // Cálculo de días hasta la fecha de pago (en hora local para evitar desfase UTC)
    let diasParaPago = null;
    if (prestamo.fecha_pago && prestamo.estado === 'Activo') {
      const [y, m, d] = prestamo.fecha_pago.split('-').map(Number);
      const fechaObj = new Date(y, m - 1, d);
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      diasParaPago = Math.round((fechaObj - hoy) / (1000 * 60 * 60 * 24));
    }

    return {
      ...prestamo,
      abonos,
      capital,
      tasa,
      totalAPagar,
      totalAbonado,
      saldoPendiente,
      porcentajePagado,
      ultimoAbono: abonos[0] || null,
      diasParaPago,
    };
  }

  static async listarTodos() {
    const { data, error } = await supabase
      .from('prestamos')
      .select('*, abonos(*)')
      .order('fecha_inicio', { ascending: false });

    if (error) throw error;
    return data.map((p) => this._calcularMetricas(p));
  }

  static async obtenerPorId(id) {
    const { data, error } = await supabase
      .from('prestamos')
      .select('*, abonos(*)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return this._calcularMetricas(data);
  }

  static async crear({ deudor_nombre, relacion, monto_prestado, tasa_interes = 0, fecha_pago = null }) {
    const { data, error } = await supabase
      .from('prestamos')
      .insert([
        {
          deudor_nombre: deudor_nombre.trim(),
          relacion,
          monto_prestado: Number(monto_prestado),
          tasa_interes: Number(tasa_interes),
          fecha_pago: fecha_pago || null,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async actualizar(id, { deudor_nombre, relacion, monto_prestado, tasa_interes = 0, fecha_pago = null }) {
    const { error } = await supabase
      .from('prestamos')
      .update({
        deudor_nombre: deudor_nombre.trim(),
        relacion,
        monto_prestado: Number(monto_prestado),
        tasa_interes: Number(tasa_interes),
        fecha_pago: fecha_pago || null,
      })
      .eq('id', id);

    if (error) throw error;

    // Recalcular estado por si cambió el monto total frente a lo ya abonado
    const actualizado = await this.obtenerPorId(id);
    const nuevoEstado = actualizado.saldoPendiente <= 0 ? 'Completado' : 'Activo';
    if (actualizado.estado !== nuevoEstado) {
      await this.actualizarEstado(id, nuevoEstado);
    }
  }

  static async eliminar(id) {
    const { error } = await supabase
      .from('prestamos')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  static async actualizarEstado(id, estado) {
    const { error } = await supabase
      .from('prestamos')
      .update({ estado })
      .eq('id', id);

    if (error) throw error;
  }
}