import bcrypt from 'bcryptjs';
import { getUsuario } from '../database.js';

export function formularioLogin(req, res) {
    res.render('login/login', { error: null, nombre: '' });
}

export async function login(req, res) {
    const nombre = String(req.body.nombre ?? '').trim();
    const password = String(req.body.password ?? '');
    const usuario = await getUsuario(nombre);

    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
        return res.status(401).render('login/login', { error: 'Usuario o contraseña incorrectos', nombre });
    }

    req.session.usuario = usuario.nombre;
    res.redirect('/libros');
}

export function logout(req, res) {
    req.session.destroy(() => res.redirect('/login'));
}