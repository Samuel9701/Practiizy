// src/services/AuthService.js
import crypto from 'node:crypto';
import { Usuario } from '../models/Usuario.js';

export class AuthService {
  #db;
  #ttlMs;

  constructor(db, ttlMs = 1000 * 60 * 60 * 8) {
    this.#db = db;
    this.#ttlMs = ttlMs;
  }

  login(email, password) {
    if (!email || !password) return null;
    const row = this.#db
      .prepare('SELECT id, nombre, email, password_hash, rol FROM usuarios WHERE email = ?')
      .get(String(email).trim().toLowerCase());

    if (!row) return null;

    const usuario = new Usuario({
      id: row.id,
      nombre: row.nombre,
      email: row.email,
      rol: row.rol,
      passwordHash: row.password_hash
    });

    if (!usuario.verificarPassword(password)) return null;

    const token = crypto.randomBytes(32).toString('hex');
    const expiraEn = Date.now() + this.#ttlMs;
    this.#db
      .prepare('INSERT INTO sesiones (token, usuario_id, expira_en) VALUES (?, ?, ?)')
      .run(token, usuario.id, expiraEn);

    return { token, expiraEn, usuario: usuario.toPublicJSON() };
  }

  obtenerUsuarioPorToken(token) {
    if (!token) return null;
    const row = this.#db
      .prepare(`
        SELECT s.token, s.expira_en, u.id, u.nombre, u.email, u.rol
        FROM sesiones s
        JOIN usuarios u ON u.id = s.usuario_id
        WHERE s.token = ?
      `)
      .get(token);

    if (!row) return null;
    if (row.expira_en <= Date.now()) {
      this.#db.prepare('DELETE FROM sesiones WHERE token = ?').run(token);
      return null;
    }

    return new Usuario({
      id: row.id,
      nombre: row.nombre,
      email: row.email,
      rol: row.rol
    });
  }

  logout(token) {
    if (!token) return;
    this.#db.prepare('DELETE FROM sesiones WHERE token = ?').run(token);
  }
}