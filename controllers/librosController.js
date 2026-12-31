import { getLibros, getAutores, getCategorias, getAutor, crearLibro, guardarCategorias, getLibro, getCategoriasDeLibro, actualizarLibro, borrarLibro } from '../database.js';

export async function listar(req, res) {
    const q = String(req.query.q ?? '').trim();
    const libros = await getLibros(q);
    res.render('libros/libros', { libros, error: null, q });
}

export async function formularioNuevo(req, res) {
    const autores = await getAutores();
    const categorias = await getCategorias();
res.render('libros/nuevo-libro', { error: null, nombre: '', autorId: null, autores, categorias, marcadas: [] });}

export async function crear(req, res) {
    const nombre = (req.body.nombre ?? '').trim();
    const autorId = req.body.autor_id;
    const autores = await getAutores();
    const categorias = await getCategorias();
    const elegidas = [].concat(req.body.categorias ?? []).map(Number);
    const marcadas = categorias.map(c => c.id).filter(cId => elegidas.includes(cId));


    if (nombre === '') {
        return res.status(400).render('libros/nuevo-libro', { error: 'El nombre es obligatorio', nombre, autorId, autores, categorias, marcadas });
    }
    if (nombre.length > 200) {
        return res.status(400).render('libros/nuevo-libro', { error: 'El nombre no puede sobrepasar los 200 caracteres', nombre, autorId, autores, categorias, marcadas });
    }
    if (!autorId || !(await getAutor(autorId))) {
        return res.status(400).render('libros/nuevo-libro', { error: 'El autor es obligatorio', nombre, autorId, autores, categorias, marcadas });
    }

    const id = await crearLibro(nombre, autorId);
    await guardarCategorias(id, marcadas);
    res.redirect('/libros');
}

export async function formularioEditar(req, res) {
    const libro = await getLibro(req.params.id);
    const autores = await getAutores();
    
    if (!libro) {
        return res.status(404).send('Libro no encontrado');
    }
    
    const categorias = await getCategorias();
    const marcadas = await getCategoriasDeLibro(libro.id);
    
    res.render('libros/editar-libro', {error: null, libro, autores, categorias, marcadas});
}

export async function actualizar(req, res) {
    const id = req.params.id;
    const nombre = (req.body.nombre ?? '').trim();
    const autorId = req.body.autor_id;
    const prestado = req.body.prestado === 'on';
    const fechaEntrega = prestado ? req.body.fechaEntrega : null;
    const libro = { id, nombre, autor_id: autorId, prestado, fechaEntrega };

    const autores = await getAutores();
    const categorias = await getCategorias();
    const elegidas = [].concat(req.body.categorias ?? []).map(Number);
    const marcadas = categorias.map(c => c.id).filter(cId => elegidas.includes(cId));

    let error = null;
    if (nombre === '') {
        error = 'El nombre es obligatorio';
    } else if (nombre.length > 200) {
        error = 'El nombre no puede superar los 200 caracteres';
    } else if (!autorId || !(await getAutor(autorId))) {
        error = 'Elige un autor valido'
    } else if (prestado && Number.isNaN(Date.parse(fechaEntrega))) {
        error = 'Indica una fecha de entrega valida'; 
    }

    if (error) {
        return res.status(400).render('libros/editar-libro', { error, libro, autores, categorias, marcadas });
    }

    await actualizarLibro(id, nombre, autorId , prestado, fechaEntrega);
    await guardarCategorias(id, marcadas);
    res.redirect('/libros');
}

export async function borrar(req, res) {
    await borrarLibro(req.params.id);
    res.redirect('/libros');
}

