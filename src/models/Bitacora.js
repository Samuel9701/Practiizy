export class Bitacora {
  constructor({
    id = null,
    estudianteId,
    estudianteNombre = '',
    fecha,
    horas,
    descripcion,
    estadoSupervisor = 'Pendiente',
    estadoTutor = 'Pendiente',
    estadoGeneral = 'Pendiente',
    observacionSupervisor = null,
    observacionTutor = null,
    fechaRevisionSupervisor = null,
    fechaRevisionTutor = null,
    actualizadoEn = new Date().toISOString()
  }) {
    const horasNum = Number(horas);
    if (!estudianteId) {
      throw new Error('El ID del estudiante es obligatorio.');
    }
    if (!fecha || !String(fecha).trim()) {
      throw new Error('La fecha de la bitácora es obligatoria.');
    }
    if (!Number.isFinite(horasNum) || horasNum <= 0 || horasNum > 24) {
      throw new Error('Las horas deben estar entre 0.5 y 24.');
    }
    if (!descripcion || !String(descripcion).trim()) {
      throw new Error('La descripción de la actividad es obligatoria.');
    }

    this.id = id;
    this.estudianteId = Number(estudianteId);
    this.estudianteNombre = String(estudianteNombre || '').trim();
    this.fecha = String(fecha).trim();
    this.horas = horasNum;
    this.descripcion = String(descripcion).trim();
    this.estadoSupervisor = estadoSupervisor || 'Pendiente';
    this.estadoTutor = estadoTutor || 'Pendiente';
    this.estadoGeneral = estadoGeneral || 'Pendiente';
    this.observacionSupervisor = observacionSupervisor || null;
    this.observacionTutor = observacionTutor || null;
    this.fechaRevisionSupervisor = fechaRevisionSupervisor || null;
    this.fechaRevisionTutor = fechaRevisionTutor || null;
    this.actualizadoEn = actualizadoEn || new Date().toISOString();
  }

  get etiquetaEstudiante() {
    if (this.estadoGeneral === 'Aprobado') return 'Aprobado';
    if (this.estadoGeneral === 'Rechazado') return 'Rechazado';
    if (this.estadoSupervisor === 'Aprobado' && this.estadoTutor === 'Pendiente') {
      return 'Validado por Supervisor';
    }
    return 'Pendiente';
  }

  obtenerEtiquetaEstudiante() {
    return this.etiquetaEstudiante;
  }

  registrarRevisionSupervisor(decision, observacion = '') {
    if (!['Aprobado', 'Rechazado'].includes(decision)) {
      throw new Error('Decisión de supervisor inválida.');
    }
    if (this.estadoGeneral === 'Rechazado') {
      throw new Error('La bitácora ya fue rechazada.');
    }
    const obsLimpia = String(observacion || '').trim();
    if (decision === 'Rechazado' && !obsLimpia) {
      throw new Error('Debe ingresar un comentario o motivo al rechazar la bitácora.');
    }

    const ahora = new Date().toISOString();
    this.estadoSupervisor = decision;
    this.observacionSupervisor = obsLimpia || null;
    this.fechaRevisionSupervisor = ahora;
    this.actualizadoEn = ahora;

    if (decision === 'Rechazado') {
      this.estadoGeneral = 'Rechazado';
    } else {
      this.estadoGeneral = this.estadoTutor === 'Aprobado' ? 'Aprobado' : 'Validado por Supervisor';
    }
  }

  registrarRevisionTutor(decision, observacion = '') {
    if (!['Aprobado', 'Rechazado'].includes(decision)) {
      throw new Error('Decisión de tutor inválida.');
    }
    if (this.estadoGeneral === 'Rechazado') {
      throw new Error('La bitácora ya fue rechazada.');
    }
    if (this.estadoSupervisor !== 'Aprobado') {
      throw new Error('El Supervisor debe aprobar primero antes de que el Tutor revise.');
    }
    const obsLimpia = String(observacion || '').trim();
    if (decision === 'Rechazado' && !obsLimpia) {
      throw new Error('Debe ingresar un comentario o motivo al rechazar la bitácora.');
    }

    const ahora = new Date().toISOString();
    this.estadoTutor = decision;
    this.observacionTutor = obsLimpia || null;
    this.fechaRevisionTutor = ahora;
    this.actualizadoEn = ahora;

    if (decision === 'Rechazado') {
      this.estadoGeneral = 'Rechazado';
    } else if (this.estadoSupervisor === 'Aprobado' && this.estadoTutor === 'Aprobado') {
      this.estadoGeneral = 'Aprobado';
    }
  }

  toJSON() {
    return {
      id: this.id,
      estudianteId: this.estudianteId,
      estudianteNombre: this.estudianteNombre,
      fecha: this.fecha,
      horas: this.horas,
      descripcion: this.descripcion,
      estadoSupervisor: this.estadoSupervisor,
      estadoTutor: this.estadoTutor,
      estadoGeneral: this.estadoGeneral,
      etiquetaEstudiante: this.obtenerEtiquetaEstudiante(),
      observacionSupervisor: this.observacionSupervisor,
      observacionTutor: this.observacionTutor,
      fechaRevisionSupervisor: this.fechaRevisionSupervisor,
      fechaRevisionTutor: this.fechaRevisionTutor,
      actualizadoEn: this.actualizadoEn
    };
  }
}