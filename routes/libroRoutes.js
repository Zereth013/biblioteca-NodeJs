import { Router } from 'express';
import * as libros from '../controllers/librosController.js';
import { requiereLogin } from '../middleware/auth.js';

const router = Router();

router.get('/', libros.listar);
router.use(requiereLogin);
router.get('/nuevo', libros.formularioNuevo);
router.post('/', libros.crear);
router.get('/:id/editar', libros.formularioEditar);
router.post('/:id', libros.actualizar);
router.post('/:id/borrar', libros.borrar);

export default router;