import { pool } from '../config/db.js';

function parseFotos(val) {
  if (val == null) return [];
  if (Array.isArray(val)) return val;
  try {
    const arr = JSON.parse(val);
    return Array.isArray(arr) ? arr : (arr ? [String(arr)] : []);
  } catch {
    const s = String(val).trim();
    if (!s) return [];
    // allow comma separated fallback
    if (s.includes(',')) return s.split(',').map(x => x.trim()).filter(Boolean);
    return [s];
  }
}

export const listUniversidades = async (req, res) => {
  const r = await pool.request().query('SELECT * FROM universidades ORDER BY id DESC');
  const rows = (r.recordset || []).map(u => ({ ...u, fotos: parseFotos(u.fotos) }));
  res.json(rows);
};

export const createUniversidad = async (req, res) => {
  const { nombre, pais, ciudad, tipo = null, estado = 'activa', fotos = [] } = req.body;
  if (!nombre || !pais || !ciudad) return res.status(400).json({ error: 'Campos requeridos: nombre, pais, ciudad' });
  const fotosStr = JSON.stringify(Array.isArray(fotos) ? fotos : []);
  const r = await pool.request()
    .input('nombre', nombre)
    .input('pais', pais)
    .input('ciudad', ciudad)
    .input('tipo', tipo)
    .input('estado', estado)
    .input('fotos', fotosStr)
    .query(`
      INSERT INTO universidades (nombre, pais, ciudad, tipo, estado, fotos)
      OUTPUT INSERTED.*
      VALUES (@nombre, @pais, @ciudad, @tipo, @estado, @fotos)
    `);
  const row = r.recordset?.[0];
  res.status(201).json({ ...row, fotos: parseFotos(row?.fotos) });
};

export const updateUniversidad = async (req, res) => {
  const { id } = req.params;
  const { nombre, pais, ciudad, tipo = null, estado, fotos = [] } = req.body;
  const fotosStr = JSON.stringify(Array.isArray(fotos) ? fotos : []);
  await pool.request()
    .input('id', id)
    .input('nombre', nombre)
    .input('pais', pais)
    .input('ciudad', ciudad)
    .input('tipo', tipo)
    .input('estado', estado)
    .input('fotos', fotosStr)
    .query(`UPDATE universidades SET nombre=@nombre, pais=@pais, ciudad=@ciudad, tipo=@tipo, estado=@estado, fotos=@fotos WHERE id=@id`);
  const r = await pool.request().input('id', id).query('SELECT * FROM universidades WHERE id=@id');
  const row = r.recordset?.[0] || null;
  res.json(row ? { ...row, fotos: parseFotos(row.fotos) } : null);
};

export const deleteUniversidad = async (req, res) => {
  const { id } = req.params;
  await pool.request().input('id', id).query('DELETE FROM universidades WHERE id=@id');
  res.json({ message: 'Universidad eliminada' });
};
