import { Router } from 'express';
import * as auth from '../controllers/authController.js';

const router = Router();

router.get('/login', auth.formularioLogin);
router.post('/login', auth.login);
router.post('/logout', auth.logout);

export default router;