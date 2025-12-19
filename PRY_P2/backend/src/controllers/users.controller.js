import { pool } from "../config/db.js";
import bcrypt from 'bcryptjs';

async function getRoleIdByName(nombre) {
  const r = await pool.request().input('nombre', nombre).query('SELECT id FROM roles WHERE nombre=@nombre');
  return r.recordset?.[0]?.id || null;
}

const rolesPermitidos = new Set(["admin", "usuario", "editor"]);
const estadosPermitidos = new Set(["activo", "inactivo"]);

function validarUsuario({ nombre, correo, rol, estado }) {
  if (!nombre || typeof nombre !== "string" || nombre.trim().length < 2) {
    return "El nombre es obligatorio y debe tener al menos 2 caracteres";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!correo || !emailRegex.test(correo)) {
    return "El correo no es válido";
  }
  if (!rolesPermitidos.has(rol)) {
    return "El rol debe ser admin, usuario o editor";
  }
  if (!estadosPermitidos.has(estado)) {
    return "El estado debe ser activo o inactivo";
  }
  return null;
}

export const getUsers = async (req, res) => {
  const result = await pool.request().query("SELECT u.id, u.nombre, u.correo, u.estado, r.nombre as rol FROM usuarios u JOIN roles r ON r.id=u.rol_id ORDER BY u.id DESC");
  res.json(result.recordset);
};

export const createUser = async (req, res) => {
  const { nombre, correo, rol, estado } = req.body;
  const error = validarUsuario({ nombre, correo, rol, estado });
  if (error) return res.status(400).json({ error });
  const rol_id = await getRoleIdByName(rol);
  if (!rol_id) return res.status(400).json({ error: 'Rol inválido' });
  const salt = await bcrypt.genSalt(10);
  const defaultHash = await bcrypt.hash('123', salt);
  const insert = await pool.request()
    .input("nombre", nombre)
    .input("correo", correo)
    .input("estado", estado)
    .input("rol_id", rol_id)
    .input("contrasena_hash", defaultHash)
    .query(`
      INSERT INTO usuarios (nombre, correo, estado, rol_id, contrasena_hash)
      OUTPUT INSERTED.id, INSERTED.nombre, INSERTED.correo, INSERTED.estado
      VALUES (@nombre, @correo, @estado, @rol_id, @contrasena_hash)
    `);
  const created = insert.recordset?.[0] || null;
  created.rol = rol;
  res.status(201).json(created);
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { nombre, correo, rol, estado } = req.body;
  const error = validarUsuario({ nombre, correo, rol, estado });
  if (error) return res.status(400).json({ error });
  const rol_id = await getRoleIdByName(rol);
  if (!rol_id) return res.status(400).json({ error: 'Rol inválido' });
  await pool.request()
    .input("id", id)
    .input("nombre", nombre)
    .input("correo", correo)
    .input("estado", estado)
    .input("rol_id", rol_id)
    .query(`
      UPDATE usuarios
      SET nombre=@nombre, correo=@correo, estado=@estado, rol_id=@rol_id
      WHERE id=@id
    `);
  const select = await pool.request().input("id", id).query("SELECT u.id, u.nombre, u.correo, u.estado, r.nombre as rol FROM usuarios u JOIN roles r ON r.id=u.rol_id WHERE u.id=@id");
  const updated = select.recordset?.[0] || null;
  res.json(updated);
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;

  await pool.request()
    .input("id", id)
    .query("DELETE FROM usuarios WHERE id=@id");

  res.json({ message: "Usuario eliminado" });
};
