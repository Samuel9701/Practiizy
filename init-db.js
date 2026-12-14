import { DatabaseManager } from './src/db/DatabaseManager.js';

const dbManager = new DatabaseManager();
dbManager.seedUsuariosDemo();

const tablas = dbManager.connection
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all();

console.log('Tablas creadas:', tablas.map((t) => t.name));

const usuarios = dbManager.connection
  .prepare('SELECT id, nombre, email, rol FROM usuarios')
  .all();

console.log('Usuarios registrados:', usuarios);