import { Bitacora } from '../models/Bitacora.js';
import { ProgresoCalculadora } from './ProgresoCalculadora.js';
import crypto from 'node:crypto';

export class BitacoraService {
  #db;
  #calculadora;

  constructor(db, horasRequeridas = 160) {
    this.#db = db;
    this.#calculadora = new ProgresoCalculadora(horasRequeridas);
  }

  crear(usuario, { fecha, horas, descripcion }) {
    if (!usuario.esEstudiante()) {
      throw new Error('Solo el estudiante puede crear bitácoras.');
    }
    const horasNum = Number(horas);
    if (!fecha || Number.isNaN(horasNum) || horasNum <= 0 || !String(descripcion || '').trim()) {
      throw new Error('Fecha, horas (> 0) y descripción son obligatorias.');
    }

    const bitacora = new Bitacora({
      estudianteId: usuario.id,
      estudianteNombre: usuario.nombre,
      fecha,
      horas: horasNum,
      descripcion
    });

    const res = this.#db
      .prepare(`
        INSERT INTO bitacoras (
          estudiante_id, fecha, horas, descripcion,
          estado_supervisor, estado_tutor, estado_general,
          observacion_supervisor, observacion_tutor,
          fecha_revision_supervisor, fecha_revision_tutor, actualizado_en
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        bitacora.estudianteId,
        bitacora.fecha,
        bitacora.horas,
        bitacora.descripcion,
        bitacora.estadoSupervisor,
        bitacora.estadoTutor,
        bitacora.estadoGeneral,
        bitacora.observacionSupervisor,
        bitacora.observacionTutor,
        bitacora.fechaRevisionSupervisor,
        bitacora.fechaRevisionTutor,
        bitacora.actualizadoEn
      );

    bitacora.id = Number(res.lastInsertRowid);
    return bitacora;
  }

  listar(usuario, estudianteIdFiltro = null) {
    const rows = usuario.esEstudiante()
      ? this.#db
          .prepare(`
            SELECT b.*, u.nombre AS estudiante_nombre
            FROM bitacoras b
            JOIN usuarios u ON u.id = b.estudiante_id
            WHERE b.estudiante_id = ?
            ORDER BY b.id DESC
          `)
          .all(usuario.id)
      : estudianteIdFiltro
        ? this.#db
            .prepare(`
              SELECT b.*, u.nombre AS estudiante_nombre
              FROM bitacoras b
              JOIN usuarios u ON u.id = b.estudiante_id
              WHERE b.estudiante_id = ?
              ORDER BY b.id DESC
            `)
            .all(Number(estudianteIdFiltro))
        : this.#db
            .prepare(`
              SELECT b.*, u.nombre AS estudiante_nombre
              FROM bitacoras b
              JOIN usuarios u ON u.id = b.estudiante_id
              ORDER BY b.id DESC
            `)
            .all();

    return rows.map((r) => this.#mapRow(r));
  }

  revisar(usuario, bitacoraId, decision, observacion = '') {
    if (!usuario.puedeRevisarBitacoras()) {
      throw new Error('No tiene permisos para revisar bitácoras.');
    }

    const row = this.#db
      .prepare(`
        SELECT b.*, u.nombre AS estudiante_nombre
        FROM bitacoras b
        JOIN usuarios u ON u.id = b.estudiante_id
        WHERE b.id = ?
      `)
      .get(Number(bitacoraId));

    if (!row) return null;
    const bitacora = this.#mapRow(row);

    if (usuario.rol === 'Supervisor') {
      bitacora.registrarRevisionSupervisor(decision, observacion);
    } else if (usuario.rol === 'Tutor') {
      bitacora.registrarRevisionTutor(decision, observacion);
    }

    this.#db
      .prepare(`
        UPDATE bitacoras
        SET estado_supervisor = ?,
            estado_tutor = ?,
            estado_general = ?,
            observacion_supervisor = ?,
            observacion_tutor = ?,
            fecha_revision_supervisor = ?,
            fecha_revision_tutor = ?,
            actualizado_en = ?
        WHERE id = ?
      `)
      .run(
        bitacora.estadoSupervisor,
        bitacora.estadoTutor,
        bitacora.estadoGeneral,
        bitacora.observacionSupervisor,
        bitacora.observacionTutor,
        bitacora.fechaRevisionSupervisor,
        bitacora.fechaRevisionTutor,
        bitacora.actualizadoEn,
        bitacora.id
      );

    return bitacora;
  }

  progreso(usuario, estudianteIdObjetivo = null) {
    const targetId = usuario.esEstudiante() ? usuario.id : Number(estudianteIdObjetivo);
    if (!targetId) {
      throw new Error('Debe especificar un estudianteId válido.');
    }
    const rows = this.#db.prepare('SELECT * FROM bitacoras WHERE estudiante_id = ?').all(targetId);
    const bitacoras = rows.map((r) => this.#mapRow(r));
    const calculo = this.#calculadora.calcular(bitacoras);
    const certificacion = this.#asegurarCertificacionSiCumple(targetId, calculo);

    return {
      estudianteId: targetId,
      ...calculo,
      certificacion
    };
  }

  #mapRow(row) {
    return new Bitacora({
      id: row.id,
      estudianteId: row.estudiante_id,
      estudianteNombre: row.estudiante_nombre ?? '',
      fecha: row.fecha,
      horas: row.horas,
      descripcion: row.descripcion,
      estadoSupervisor: row.estado_supervisor,
      estadoTutor: row.estado_tutor,
      estadoGeneral: row.estado_general,
      observacionSupervisor: row.observacion_supervisor,
      observacionTutor: row.observacion_tutor,
      fechaRevisionSupervisor: row.fecha_revision_supervisor,
      fechaRevisionTutor: row.fecha_revision_tutor,
      actualizadoEn: row.actualizado_en
    });
  }

  #asegurarCertificacionSiCumple(estudianteId, resumen) {
    if (!resumen?.cumplido) {
      return null;
    }

    const existente = this.#db
      .prepare('SELECT * FROM certificaciones WHERE estudiante_id = ?')
      .get(Number(estudianteId));

    if (existente) {
      return {
        certificado: true,
        codigoVerificacion: existente.codigo_verificacion,
        horasAprobadas: existente.horas_aprobadas,
        horasRequeridas: existente.horas_requeridas,
        emitidoEn: existente.emitido_en
      };
    }

    const codigoVerificacion = `PRAC-160-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const emitidoEn = new Date().toISOString();

    this.#db
      .prepare(`
        INSERT INTO certificaciones (
          estudiante_id, codigo_verificacion, horas_aprobadas, horas_requeridas, emitido_en
        ) VALUES (?, ?, ?, ?, ?)
      `)
      .run(
        Number(estudianteId),
        codigoVerificacion,
        resumen.horasAprobadas,
        resumen.horasRequeridas,
        emitidoEn
      );

    return {
      certificado: true,
      codigoVerificacion,
      horasAprobadas: resumen.horasAprobadas,
      horasRequeridas: resumen.horasRequeridas,
      emitidoEn
    };
  }
}