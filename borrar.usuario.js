import { DatabaseManager } from './src/db/DatabaseManager.js';

const dbManager = new DatabaseManager();
const db = dbManager.connection;

const idObjetivo = 4;
const usuario = db.prepare('SELECT id, nombre, email, rol FROM usuarios WHERE id = ?').get(idObjetivo);

if (!usuario) {
  console.log(`No existe ningún usuario con id = ${idObjetivo}.`);
} else {
  // Por foreign keys (ON DELETE CASCADE), borrar el usuario elimina sus sesiones y bitácoras asociadas
  const res = db.prepare('DELETE FROM usuarios WHERE id = ?').run(idObjetivo);
  console.log(`Usuario eliminado (${usuario.nombre} - ${usuario.email}). Filas afectadas:`, res.changes);
}

const restantes = db.prepare('SELECT id, nombre, email, rol FROM usuarios ORDER BY id ASC').all();
console.log('Usuarios restantes:', restantes);