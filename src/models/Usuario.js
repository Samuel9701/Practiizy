import crypto from 'node:crypto';

export class Usuario {
  static ROLES_VALIDOS = ['Estudiante', 'Supervisor', 'Tutor'];

  constructor({ id = null, nombre, email, rol, passwordHash = null }) {
    if (!Usuario.ROLES_VALIDOS.includes(rol)) {
      throw new Error(`Rol inválido: ${rol}`);
    }
    this.id = id;
    this.nombre = String(nombre).trim();
    this.email = String(email).trim().toLowerCase();
    this.rol = rol;
    this.passwordHash = passwordHash;
  }

  static hashearPassword(passwordPlain) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(String(passwordPlain), salt, 64).toString('hex');
    return `${salt}:${derived}`;
  }

  verificarPassword(passwordPlain) {
    if (!this.passwordHash || !String(this.passwordHash).includes(':')) {
      return false;
    }
    const [salt, originalHex] = this.passwordHash.split(':');
    const derivedBuf = crypto.scryptSync(String(passwordPlain), salt, 64);
    const originalBuf = Buffer.from(originalHex, 'hex');
    if (derivedBuf.length !== originalBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, originalBuf);
  }

  puedeRevisarBitacoras() {
    return this.rol === 'Supervisor' || this.rol === 'Tutor';
  }

  esEstudiante() {
    return this.rol === 'Estudiante';
  }

  toPublicJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      email: this.email,
      rol: this.rol
    };
  }
}