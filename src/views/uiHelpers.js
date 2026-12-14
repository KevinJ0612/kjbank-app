export function formatMoney(amount) {
  const num = Number(amount || 0);
  const tieneDecimales = num % 1 !== 0;
  return num.toLocaleString('es-PE', {
    minimumFractionDigits: tieneDecimales ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export function formatFechaRelativa(isoString) {
  if (!isoString) return '';
  const fecha = new Date(isoString);
  const ahora = new Date();

  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const ayer = new Date(hoy);
  ayer.setDate(hoy.getDate() - 1);
  const soloDia = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());

  const hora = fecha.toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).toUpperCase();

  if (soloDia.getTime() === hoy.getTime()) return `Hoy • ${hora}`;
  if (soloDia.getTime() === ayer.getTime()) return `Ayer • ${hora}`;

  const diaMes = fecha.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
  });
  return `${diaMes} • ${hora}`;
}

export function getBadgeMedioPago(medio) {
  const estilos = {
    Yape: 'bg-purple-100/80 text-purple-800',
    Plin: 'bg-sky-100/80 text-sky-800',
    Efectivo: 'bg-emerald-100/80 text-emerald-800',
    Transferencia: 'bg-slate-200/80 text-slate-700',
  };
  return estilos[medio] || 'bg-slate-100 text-slate-700';
}

export function getLocalDateTimeInput() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export function getBadgeFechaPago(fechaStr, diasParaPago) {
  if (!fechaStr || diasParaPago === null) return null;

  const [y, m, d] = fechaStr.split('-').map(Number);
  const fechaCorta = new Date(y, m - 1, d).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
  });

  if (diasParaPago < 0) {
    return {
      texto: `Venció hace ${Math.abs(diasParaPago)}d (${fechaCorta})`,
      clase: 'bg-rose-50 text-rose-700 border-rose-200/80',
    };
  }
  if (diasParaPago === 0) {
    return {
      texto: 'Paga hoy',
      clase: 'bg-amber-50 text-amber-800 border-amber-200/80',
    };
  }
  if (diasParaPago <= 3) {
    return {
      texto: `Paga en ${diasParaPago}d (${fechaCorta})`,
      clase: 'bg-amber-50 text-amber-700 border-amber-200/70',
    };
  }
  return {
    texto: `Paga ${fechaCorta}`,
    clase: 'bg-slate-100 text-slate-600 border-slate-200/70',
  };
}

export function getFechaEnUnMes() {
  const fecha = new Date();
  fecha.setMonth(fecha.getMonth() + 1);
  fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset());
  return fecha.toISOString().slice(0, 10);
}