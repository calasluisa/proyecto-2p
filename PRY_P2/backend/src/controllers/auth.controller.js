import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { signToken } from '../middleware/auth.js';

async function getRoleIdByName(nombre) {
  const r = await pool.request().input('nombre', nombre).query('SELECT id FROM roles WHERE nombre=@nombre');
  return r.recordset?.[0]?.id || null;
}

export const register = async (req, res) => {
  const { nombre, correo, password, rol = 'usuario', estado = 'activo' } = req.body;
  if (!nombre || nombre.trim().length < 2) return res.status(400).json({ error: 'Nombre inválido' });
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!correo || !emailRegex.test(correo)) return res.status(400).json({ error: 'Correo inválido' });
  const passRegex = /^\d{3}$/; // exactamente 3 dígitos
  if (!password || !passRegex.test(password)) return res.status(400).json({ error: 'La contraseña debe ser exactamente 3 dígitos' });
  try {
    const rol_id = await getRoleIdByName(rol);
    if (!rol_id) return res.status(400).json({ error: 'Rol no válido' });
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const insert = await pool.request()
      .input('nombre', nombre)
      .input('correo', correo)
      .input('contrasena_hash', hash)
      .input('estado', estado)
      .input('rol_id', rol_id)
      .query(`
        INSERT INTO usuarios (nombre, correo, contrasena_hash, estado, rol_id)
        OUTPUT INSERTED.id, INSERTED.nombre, INSERTED.correo, INSERTED.rol_id
        VALUES (@nombre, @correo, @contrasena_hash, @estado, @rol_id)
      `);
    const created = insert.recordset?.[0];
    const roleRow = await pool.request().input('id', created.rol_id).query('SELECT nombre FROM roles WHERE id=@id');
    const rolNombre = roleRow.recordset?.[0]?.nombre;
    const token = signToken({ id: created.id, correo: created.correo, rol_id: created.rol_id, rol: rolNombre });
    res.status(201).json({
      user: { id: created.id, nombre, correo, rol: rolNombre, estado },
      token,
    });
  } catch (e) {
    if (e.originalError?.info?.number === 2627) {
      return res.status(409).json({ error: 'Correo ya registrado' });
    }
    res.status(500).json({ error: 'Error al registrar' });
  }
};

export const login = async (req, res) => {
  const { correo, password } = req.body;
  if (!correo || !password) return res.status(400).json({ error: 'Credenciales incompletas' });
  try {
    const result = await pool.request().input('correo', correo).query('SELECT TOP 1 u.*, r.nombre as rol_nombre FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE u.correo=@correo');
    const user = result.recordset?.[0];
    if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });
    if (user.estado !== 'activo') return res.status(403).json({ error: 'Usuario inactivo' });
    const ok = await bcrypt.compare(password, user.contrasena_hash);
    if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });
    const token = signToken({ id: user.id, correo: user.correo, rol_id: user.rol_id, rol: user.rol_nombre });
    res.json({ user: { id: user.id, nombre: user.nombre, correo: user.correo, rol: user.rol_nombre, estado: user.estado }, token });
  } catch (e) {
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};
