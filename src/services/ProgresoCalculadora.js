export class ProgresoCalculadora {
  #horasRequeridas;

  constructor(horasRequeridas = 160) {
    this.#horasRequeridas = Number(horasRequeridas) || 160;
  }

  calcular(bitacoras = []) {
    let horasAprobadas = 0;
    let horasPendientes = 0;
    let horasRechazadas = 0;

    for (const b of bitacoras) {
      const horas = Number(b.horas) || 0;
      const estadoGeneral = b.estadoGeneral ?? b.estado_general ?? 'Pendiente';

      if (estadoGeneral === 'Aprobado') {
        horasAprobadas += horas;
      } else if (estadoGeneral === 'Rechazado') {
        horasRechazadas += horas;
      } else {
        horasPendientes += horas;
      }
    }

    const horasRestantes = Math.max(0, this.#horasRequeridas - horasAprobadas);
    const porcentajeRaw = (horasAprobadas / this.#horasRequeridas) * 100;
    const porcentaje = Number(Math.min(100, porcentajeRaw).toFixed(2));
    const cumplido = horasAprobadas >= this.#horasRequeridas;

    return {
      horasRequeridas: this.#horasRequeridas,
      horasAprobadas,
      horasPendientes,
      horasRechazadas,
      horasRestantes,
      porcentaje,
      cumplido
    };
  }
}