import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export function authenticate(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'No autenticado' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; 
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.rol === 'admin') return next();
  return res.status(403).json({ error: 'Requiere rol admin' });
}

export function authorize(resource, action) {
  const actionColumn = {
    create: 'can_create',
    read: 'can_read',
    update: 'can_update',
    delete: 'can_delete',
  }[action];
  return async (req, res, next) => {
    try {
      const roleId = req.user?.rol_id;
      if (!roleId) return res.status(403).json({ error: 'Acceso denegado' });
      const result = await pool.request()
        .input('role_id', roleId)
        .input('recurso', resource)
        .query(`SELECT ${actionColumn} AS allowed FROM role_permissions WHERE role_id=@role_id AND recurso=@recurso`);
      const allowed = result.recordset?.[0]?.allowed;
      if (allowed) return next();
      return res.status(403).json({ error: 'Permiso insuficiente' });
    } catch (e) {
      return res.status(500).json({ error: 'Error de autorización' });
    }
  };
}

export function signToken(user) {
  const payload = { id: user.id, correo: user.correo, rol_id: user.rol_id, rol: user.rol };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });
}
