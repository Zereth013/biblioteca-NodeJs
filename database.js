import mysql from "mysql2";
 import dotenv from 'dotenv';
 dotenv.config();
//Conexion con la base sql
const pool = mysql
  .createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    allowPublicKeyRetrieval: true,
    dateStrings: true,
  })
  .promise();
// ======== AUTORES ======= 
export async function getAutores() {
  const [autores] = await pool.query("SELECT * FROM autores;");
  return autores;
}

export async function crearAutor(nombre) {
    const res =  await pool.query(`
        
            INSERT INTO autores (nombre)
            VALUES (?) 
            `, [nombre])
    return res;
}

export async function getAutor(id) {
    const [filas] = await pool.query('SELECT * FROM autores WHERE id = ? ', [id]);
    return filas[0];
}

export async function actualizarAutor(id, nombre) {
    await pool.query('UPDATE autores SET nombre = ? WHERE id = ?', [nombre, id]);
}

export async function borrarAutor(id){
  await pool.query('DELETE FROM autores WHERE id = ? ', [id]);
}


// =========== SECCION LIBROS ========================

export async function getLibros(texto = '') {
    const patron = `%${texto}%`;
    const [libros] = await pool.query(
        'SELECT * FROM vista_libros WHERE nombre LIKE ? OR autor LIKE ? ORDER BY nombre',
        [patron, patron]
    );
    return libros;
}

export async function crearLibro(nombre, autorId) {
  const [resultado] = await pool.query('INSERT INTO libros (nombre, autor_id) VALUES (?, ?)', [nombre, autorId]);

  return resultado.insertId;
}

export async function getLibro(id) {
    const [filas] = await pool.query('SELECT * FROM libros WHERE id = ? ', [id]);
    return filas[0];
}

export async function actualizarLibro(id, nombre, autorId, prestado, fechaEntrega) {
    await pool.query(
      'UPDATE libros SET nombre = ?, autor_id = ?, prestado = ?, fechaEntrega = ?  WHERE id = ?',
      [nombre, autorId, prestado, fechaEntrega, id]
    );
}

export async function getCategorias() {
  const [filas] = await pool.query('SELECT * FROM categorias ORDER BY nombre');
  return filas;
}

export async function getCategoriasDeLibro(libroId) {
  const [filas] = await pool.query('SELECT categoria_id FROM libros_categorias WHERE libro_id = ?', [libroId]);
  return filas.map(fila => fila.categoria_id);
}

export async function guardarCategorias(libroId, ids) {
  await pool.query('DELETE FROM libros_categorias WHERE libro_id = ?',[libroId]);
  for (const id of ids) {
    await pool.query('INSERT INTO libros_categorias (libro_id, categoria_id) VALUES (?, ?)', [libroId, id]);
    
  }
}

export async function borrarLibro(id){
  await pool.query('DELETE FROM libros WHERE id = ? ', [id]);
}
//====== USUARIOS =======
export async function getUsuario(nombre) {
    const [filas] = await pool.query('SELECT * FROM usuarios WHERE nombre = ?', [nombre]);
    return filas[0];
}