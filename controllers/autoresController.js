import { actualizarAutor, borrarAutor, crearAutor, getAutor, getAutores } from "../database.js";

export async function listar(req, res) {
    const autores = await getAutores();
    res.render('autores/autores', { autores, error: null });
}

export function formularioNuevo(req, res) {
    res.render('autores/nuevo-autor', { error: null, nombre: '' });
}

export async function crear(req, res) {
    const nombre = (req.body.nombre ?? '').trim();

    if (nombre === '') {
        return res.status(400).render('autores/nuevo-autor', { error: 'El nombre es obligatorio', nombre });
    }
    if (nombre.length > 150) {
        return res.status(400).render('autores/nuevo-autor', { error: 'El nombre no puede superar los 150 caracteres', nombre });
    }

    await crearAutor(nombre);
    res.redirect('/autores');
}

export async function formularioEditar(req, res) {
    const autor = await getAutor(req.params.id);

    if (!autor) {return res.status(404).send('Autor no encontrado');
    }

res.render('autores/editar-autor', { error: null, autor });
}

export async function actualizar(req, res) {
    const nombre = (req.body.nombre ?? '').trim();
    const id = req.params.id; 
    if (nombre === '') {
        return res.status(400).render('autores/editar-autor', { error: 'El nombre es obligatorio', autor : { id, nombre} });
    }
    if (nombre.length > 150) {
        return res.status(400).render('autores/editar-autor', { error: 'El nombre no puede superar los 150 carácteres', autor : { id, nombre}});
    }
    await actualizarAutor(id, nombre);
    res.redirect('/autores');
}

export async function borrar(req, res) {
    try {
     
    await borrarAutor(req.params.id);
    res.redirect('/autores');   
    } catch (err) {if (err.code !== 'ER_ROW_IS_REFERENCED_2') {
            throw err;
        }
        const autores = await getAutores();
        res.status(409).render('autores/autores', { autores, error: ' No se puede borrar: el autor tiene libros '})
    }
}

