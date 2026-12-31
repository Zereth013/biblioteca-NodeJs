import express from 'express'; 
import autorRoutes from './routes/autorRoutes.js';
import libroRoutes from './routes/libroRoutes.js';
import session from 'express-session';
import authRoutes from './routes/authRoutes.js';

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended:true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { sameSite: 'lax' },
}));
app.use('/bootstrap', express.static('node_modules/bootstrap/dist'));
app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario ?? null;
    next();
});
// RUTA GENERAL
app.use('/', authRoutes);
// ===================== PARTE AUTORES ========================
app.use('/autores', autorRoutes);
// ===================== PARTE LIBROS ========================
app.use('/libros', libroRoutes);

app.listen(3000, () => console.log('http://localhost:3000/autores'));