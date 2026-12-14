import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Usuario } from '../models/Usuario.js';

export class DatabaseManager {
  #db;

  constructor(dbPath = path.resolve(process.cwd(), 'data', 'practiizy.db')) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.#db = new DatabaseSync(dbPath);
    this.#init();
  }

  get connection() {
    return this.#db;
  }

  #init() {
    this.#db.exec(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        rol TEXT NOT NULL CHECK(rol IN ('Estudiante', 'Supervisor', 'Tutor'))
      );

      CREATE TABLE IF NOT EXISTS sesiones (
        token TEXT PRIMARY KEY,
        usuario_id INTEGER NOT NULL,
        creado_en TEXT NOT NULL,
        expira_en TEXT NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS bitacoras (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        estudiante_id INTEGER NOT NULL,
        fecha TEXT NOT NULL,
        horas REAL NOT NULL,
        descripcion TEXT NOT NULL,
        estado_supervisor TEXT NOT NULL DEFAULT 'Pendiente',
        estado_tutor TEXT NOT NULL DEFAULT 'Pendiente',
        estado_general TEXT NOT NULL DEFAULT 'Pendiente',
        observacion_supervisor TEXT,
        observacion_tutor TEXT,
        fecha_revision_supervisor TEXT,
        fecha_revision_tutor TEXT,
        actualizado_en TEXT NOT NULL,
        FOREIGN KEY (estudiante_id) REFERENCES usuarios(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS certificaciones (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        estudiante_id INTEGER NOT NULL UNIQUE,
        codigo_verificacion TEXT NOT NULL,
        horas_aprobadas REAL NOT NULL,
        horas_requeridas REAL NOT NULL,
        emitido_en TEXT NOT NULL,
        FOREIGN KEY (estudiante_id) REFERENCES usuarios(id) ON DELETE CASCADE
      );
    `);

    // Este bloque va FUERA del this.#db.exec(`...`)
    const columnasBitacoras = this.#db
      .prepare('PRAGMA table_info(bitacoras)')
      .all()
      .map((col) => col.name);

    if (!columnasBitacoras.includes('fecha_revision_supervisor')) {
      this.#db.exec('ALTER TABLE bitacoras ADD COLUMN fecha_revision_supervisor TEXT');
    }
    if (!columnasBitacoras.includes('fecha_revision_tutor')) {
      this.#db.exec('ALTER TABLE bitacoras ADD COLUMN fecha_revision_tutor TEXT');
    }
  }

  seedUsuariosDemo() {
    const clave = process.env.DEMO_PASSWORD || '123456';
    const check = this.#db.prepare('SELECT id FROM usuarios WHERE email = ?');
    const insert = this.#db.prepare(
      'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)'
    );

    const usuariosDemo = [
      ['Oscar Mauricio Jaimes', 'oscar.jaimes@ibero.edu.co', 'Estudiante'],
      ['Samuel Bejarano', 'samuel.bejarano@ibero.edu.co', 'Estudiante'],
      ['Supervisor Empresa', 'supervisor@empresa.com', 'Supervisor'],
      ['Ana Milena Mosquera', 'ana.mosquera@ibero.edu.co', 'Tutor']
    ];

    for (const [nombre, email, rol] of usuariosDemo) {
      const existe = check.get(email);
      if (!existe) {
        insert.run(nombre, email, Usuario.hashearPassword(clave), rol);
      }
    }
  }
}