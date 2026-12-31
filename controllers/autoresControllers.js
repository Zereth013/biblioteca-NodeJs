import { actualizarAutor, borrarAutor, crearAutor, getAutor, getAutores } from "../database";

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