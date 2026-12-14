import path from 'node:path';
import express from 'express';
import { DatabaseManager } from './db/DatabaseManager.js';
import { AuthService } from './services/AuthService.js';
import { BitacoraService } from './services/BitacoraService.js';
import { crearMiddlewareAuth } from './middleware/authMiddleware.js';

const app = express();
app.use(express.json());
app.use(express.static(path.resolve(process.cwd(), 'public')));

const dbManager = new DatabaseManager();
dbManager.seedUsuariosDemo();

const authService = new AuthService(dbManager.connection);
const bitacoraService = new BitacoraService(dbManager.connection, 160);
const { exigirSesion, exigirRol } = crearMiddlewareAuth(authService);

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const sesion = authService.login(email, password);
  if (!sesion) return res.status(401).json({ error: 'Credenciales inválidas.' });
  return res.json(sesion);
});

app.post('/api/auth/logout', exigirSesion, (req, res) => {
  const token = req.headers.authorization.slice(7).trim();
  authService.logout(token);
  return res.status(204).send();
});

app.get('/api/bitacoras', exigirSesion, (req, res) => {
  try {
    const estudianteId = req.query.estudianteId ? Number(req.query.estudianteId) : null;
    const lista = bitacoraService.listar(req.usuario, estudianteId);
    return res.json(lista.map((b) => (typeof b.toJSON === 'function' ? b.toJSON() : b)));
  } catch (err) {
    console.error('Error en GET /api/bitacoras:', err);
    return res.status(500).json({ error: err.message || 'Error interno al obtener bitácoras.' });
  }
});

app.post('/api/bitacoras', exigirSesion, exigirRol('Estudiante'), (req, res) => {
  try {
    const creada = bitacoraService.crear(req.usuario, req.body);
    const json = typeof creada.toJSON === 'function' ? creada.toJSON() : { ...creada };
    const etiqueta = typeof creada.obtenerEtiquetaEstudiante === 'function'
      ? creada.obtenerEtiquetaEstudiante()
      : (creada.etiquetaEstudiante || json.estadoGeneral || 'Pendiente');

    return res.status(201).json({
      ...json,
      etiquetaEstudiante: etiqueta
    });
  } catch (err) {
    console.error('Error en POST /api/bitacoras:', err);
    return res.status(400).json({ error: err.message || 'No se pudo crear la bitácora.' });
  }
});

app.patch('/api/bitacoras/:id/revisar', exigirSesion, exigirRol('Supervisor', 'Tutor'), (req, res) => {
  try {
    const { decision, observacion } = req.body || {};
    const actualizada = bitacoraService.revisar(req.usuario, req.params.id, decision, observacion);
    if (!actualizada) return res.status(404).json({ error: 'Bitácora no encontrada.' });

    const data = typeof actualizada.toJSON === 'function' ? actualizada.toJSON() : { ...actualizada };
    const etiqueta = typeof actualizada.obtenerEtiquetaEstudiante === 'function'
      ? actualizada.obtenerEtiquetaEstudiante()
      : (actualizada.etiquetaEstudiante || data.estadoGeneral || 'Pendiente');

    return res.json({
      ...data,
      etiquetaEstudiante: etiqueta
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.get('/api/progreso', exigirSesion, (req, res) => {
  try {
    const estudianteId = req.usuario.esEstudiante() ? req.usuario.id : req.query.estudianteId;
    const resumen = bitacoraService.progreso(req.usuario, estudianteId);
    return res.json(resumen);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.get('/api/estudiantes', exigirSesion, exigirRol('Supervisor', 'Tutor'), (req, res) => {
  try {
    const rows = dbManager.connection
      .prepare("SELECT id, nombre, email FROM usuarios WHERE rol = 'Estudiante' ORDER BY nombre ASC")
      .all();

    const estudiantes = rows.map((est) => {
      const prog = bitacoraService.progreso(req.usuario, est.id);
      const horasAprobadas = Number(prog.horasAprobadas ?? 0);
      const horasRequeridas = Number(prog.horasRequeridas ?? 160);

      return {
        ...est,
        horasAprobadas,
        horasRequeridas,
        cumplido: Boolean(prog.cumplido) || horasAprobadas >= horasRequeridas
      };
    });

    return res.json(estudiantes);
  } catch (err) {
    console.error('Error en GET /api/estudiantes:', err);
    return res.status(500).json({ error: err.message || 'Error al cargar estudiantes.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`PractiIZY corriendo en http://localhost:${PORT}`);
});