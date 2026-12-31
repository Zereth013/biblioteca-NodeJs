import { Router } from 'express';
import * as autores from '../controllers/autoresController.js';
import { requiereLogin } from '../middleware/auth.js';

const router = Router();

router.get('/', autores.listar);
router.use(requiereLogin);
router.get('/nuevo', autores.formularioNuevo);
router.post('/', autores.crear);
router.get('/:id/editar', autores.formularioEditar);
router.post('/:id', autores.actualizar);
router.post('/:id/borrar', autores.borrar);

export default router;