import express from 'express'; 
import { actualizarAutor, borrarAutor, crearAutor, crearLibro, getAutor, getAutores, getLibro, getLibros, actualizarLibro, borrarLibro, getCategorias, guardarCategorias, getCategoriasDeLibro } from './database.js';


const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended:true }));

app.get("/autores", async (req, res) => {
    const autores = await getAutores();
    res.render('autores/autores', { autores, error: null  });
});

app.get('/autores/nuevo', (req, res) => {
    res.render('autores/nuevo-autor', { error: null, nombre: ''});
});

app.post('/autores', async (req, res) => {
    const nombre = (req.body.nombre ?? '').trim();

    if (nombre === '') {
        return res.status(400).render('autores/nuevo-autor', { error: 'El nombre es obligatorio', nombre });
    }
    if (nombre.length > 150) {
        return res.status(400).render('autores/nuevo-autor', { error: 'El nombre no puede superar los 150 carácteres', nombre});
    }
    await crearAutor(nombre);
    res.redirect('/autores');
});

app.get('/autores/:id/Editar', async (req, res) => {
    const autor = await getAutor(req.params.id);

    if (!autor) {return res.status(404).send('Autor no encontrado');
    }

res.render('autores/editar-autor', { error: null, autor });
});

app.post('/autores/:id', async (req, res) => {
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
});

app.post("/autores/:id/borrar", async (req, res) => {
    try {
     
    await borrarAutor(req.params.id);
    res.redirect('/autores');   
    } catch (err) {if (err.code !== 'ER_ROW_IS_REFERENCED_2') {
            throw err;
        }
        const autores = await getAutores();
        res.status(409).render('autores/autores', { autores, error: ' No se puede borrar: el autor tiene libros '})
    }});
// ===================== PARTE LIBROS ========================
app.get('/libros', async (req, res) => {
    const libros = await getLibros();
    res.render('libros/libros', { libros, error: null });
});

app.get('/libros/nuevo', async (req, res) => {
    const autores = await getAutores();
    const categorias = await getCategorias();
    res.render('libros/nuevo-libro', { error: null, nombre: '', autores, categorias, marcadas: [] });
});

app.post('/libros', async (req, res) => {
    const nombre = (req.body.nombre ?? '').trim();
    const autorId = req.body.autor_id;
    const autores = await getAutores();
    const categorias = await getCategorias();
    const elegidas = [].concat(req.body.categorias ?? []).map(Number);
    const marcadas = categorias.map(c => c.id).filter(cId => elegidas.includes(cId));


    if (nombre === '') {
        return res.status(400).render('libros/nuevo-libro', { error: 'El nombre es obligatorio', nombre, autores, categorias, marcadas });
    }
    if (nombre.length > 200) {
        return res.status(400).render('libros/nuevo-libro', { error: 'El nombre no puede superar los 200 caracteres', nombre, autores, categorias, marcadas });
    }
    if (!autorId || !(await getAutor(autorId))) {
        return res.status(400).render('libros/nuevo-libro', { error: 'Elige un autor válido', nombre, autores, categorias, marcadas });
    }

    const id = await crearLibro(nombre, autorId);
    await guardarCategorias(id, marcadas);
    res.redirect('/libros');
});

app.get('/libros/:id/editar', async (req, res) => {
    const libro = await getLibro(req.params.id);
    const autores = await getAutores();
    
    if (!libro) {
        return res.status(404).send('Libro no encontrado');
    }
    
    const categorias = await getCategorias();
    const marcadas = await getCategoriasDeLibro(libro.id);
    
    res.render('libros/editar-libro', {error: null, libro, autores, categorias, marcadas});
});

app.post('/libros/:id', async (req, res) => {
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
});

app.post('/libros/:id/borrar', async (req, res) => {
    await borrarLibro(req.params.id);
    res.redirect('/libros');
});

app.listen(3000, () => console.log('http://localhost:3000/autores'));