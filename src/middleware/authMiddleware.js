// src/middleware/authMiddleware.js
export function crearMiddlewareAuth(authService) {
  function exigirSesion(req, res, next) {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : null;
    const usuario = authService.obtenerUsuarioPorToken(token);

    if (!usuario) {
      return res.status(401).json({ error: 'Sesión no válida o inexistente.' });
    }

    // Se ignora cualquier rol enviado en req.body o req.query
    req.usuario = usuario;
    next();
  } 

  function exigirRol(...roles) {
    return (req, res, next) => {
      if (!req.usuario) return res.status(401).json({ error: 'No autenticado.' });
      if (!roles.includes(req.usuario.rol)) {
        return res.status(403).json({ error: 'Acceso denegado para su rol.' });
      }
      next();
    };
  }

  return { exigirSesion, exigirRol };
}