import nodemailer from 'nodemailer';

export class NotificacionService {
  #db;
  #transporter;
  #remitente;

  constructor(db) {
    this.#db = db;
    this.#remitente = process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@practiizy.edu.co';

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      this.#transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
    } else {
      // Transporte portable en memoria/JSON si no hay credenciales SMTP configuradas
      this.#transporter = nodemailer.createTransport({ jsonTransport: true });
    }
  }

  yaFueNotificado160Horas(estudianteId) {
    const row = this.#db
      .prepare("SELECT id FROM notificaciones WHERE estudiante_id = ? AND tipo = 'META_160_HORAS'")
      .get(Number(estudianteId));
    return Boolean(row);
  }

  async notificarMeta160Horas({ estudiante, supervisor, resumen }) {
    if (this.yaFueNotificado160Horas(estudiante.id)) {
      return { enviado: false, motivo: 'Ya se había notificado previamente.' };
    }

    const destinatarios = [estudiante.email, supervisor?.email].filter(Boolean);
    const asunto = `PractiIZY: Meta de ${resumen.horasRequeridas} horas completada - ${estudiante.nombre}`;
    const cuerpo = [
      `Hola ${estudiante.nombre}${supervisor ? ` y ${supervisor.nombre}` : ''},`,
      '',
      `Se informa que el estudiante ${estudiante.nombre} (${estudiante.email}) ha alcanzado las ${resumen.horasAprobadas} horas aprobadas de práctica profesional, cumpliendo la meta requerida de ${resumen.horasRequeridas} horas en PractiIZY.`,
      '',
      `Detalle del resumen:`,
      `- Horas aprobadas (Supervisor + Tutor): ${resumen.horasAprobadas} hrs`,
      `- Horas pendientes: ${resumen.horasPendientes} hrs`,
      `- Horas rechazadas: ${resumen.horasRechazadas} hrs`,
      '',
      'Atentamente,',
      'Plataforma PractiIZY'
    ].join('\n');

    const info = await this.#transporter.sendMail({
      from: this.#remitente,
      to: destinatarios.join(', '),
      subject: asunto,
      text: cuerpo
    });

    const enviadoEn = new Date().toISOString();
    this.#db
      .prepare(`
        INSERT INTO notificaciones (estudiante_id, destinatarios, asunto, mensaje, tipo, enviado_en)
        VALUES (?, ?, ?, ?, 'META_160_HORAS', ?)
      `)
      .run(estudiante.id, destinatarios.join(', '), asunto, cuerpo, enviadoEn);

    console.log(`[NotificacionService] Correo generado para: ${destinatarios.join(', ')}`);
    return {
      enviado: true,
      destinatarios,
      asunto,
      modoReal: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
      messageId: info.messageId
    };
  }
}