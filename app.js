import express from 'express'; 
import autorRoutes from './routes/autorRoutes.js';
import libroRoutes from './routes/libroRoutes.js';


const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended:true }));
app.use('/bootstrap', express.static('node_modules/bootstrap/dist'));
// ===================== PARTE AUTORES ========================
app.use('/autores', autorRoutes);
// ===================== PARTE LIBROS ========================
app.use('/libros', libroRoutes);

app.listen(3000, () => console.log('http://localhost:3000/autores'));