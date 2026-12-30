import express from 'express'; 
import { actualizarAutor, borrarAutor, crearAutor, getAutor, getAutores } from './database.js';

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended:true }));

app.get("/autores", async (req, res) => {
    const autores = await getAutores();
    res.render('autores', { autores, error: null  });
});

app.get('/autores/nuevo', (req, res) => {
    res.render('nuevo-autor', { error: null, nombre: ''});
});

app.post('/autores', async (req, res) => {
    const nombre = (req.body.nombre ?? '').trim();

    if (nombre === '') {
        return res.status(400).render('nuevo-autor', { error: 'El nombre es obligatorio', nombre });
    }
    if (nombre.length > 150) {
        return res.status(400).render('nuevo-autor', { error: 'El nombre no puede superar los 150 carácteres', nombre});
    }
    await crearAutor(nombre);
    res.redirect('/autores');
});

app.get('/autores/:id/Editar', async (req, res) => {
    const autor = await getAutor(req.params.id);

    if (!autor) {return res.status(404).send('Autor no encontrado');
    }

    res.render('editar-autor', { error: null, autor });
})
app.post('/autores/:id', async (req, res) => {
    const nombre = (req.body.nombre ?? '').trim();
    const id = req.params.id; 
    if (nombre === '') {
        return res.status(400).render('editar-autor', { error: 'El nombre es obligatorio', autor : { id, nombre} });
    }
    if (nombre.length > 150) {
        return res.status(400).render('editar-autor', { error: 'El nombre no puede superar los 150 carácteres', autor : { id, nombre}});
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
        res.status(409).render('autores', { autores, error: ' No se puede borrar: el autor tiene libros '})
    }});
app.listen(3000, () => console.log('http://localhost:3000/autores'));