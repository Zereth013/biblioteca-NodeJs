CREATE DATABASE IF NOT EXISTS biblioteca
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE biblioteca;

-- ---------- Tablas ----------

CREATE TABLE IF NOT EXISTS autores (
  id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL
);

CREATE TABLE IF NOT EXISTS categorias (
  id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE
);

-- fechaEntrega: fecha en que se debe devolver el libro (NULL si no está prestado)
CREATE TABLE IF NOT EXISTS libros (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(200) NOT NULL,
  prestado     BOOLEAN NOT NULL DEFAULT FALSE,
  fechaEntrega DATE NULL,
  autor_id     INT UNSIGNED NOT NULL,
  FOREIGN KEY (autor_id) REFERENCES autores (id) ON DELETE RESTRICT
);

-- Un libro puede tener varias categorías y una categoría varios libros
CREATE TABLE IF NOT EXISTS libros_categorias (
  libro_id     INT UNSIGNED NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (libro_id, categoria_id),
  FOREIGN KEY (libro_id) REFERENCES libros (id) ON DELETE CASCADE,
  FOREIGN KEY (categoria_id) REFERENCES categorias (id) ON DELETE RESTRICT
);

-- ---------- Vistas (para los SELECT de los modelos) ----------

-- id, nombre, librosEscritos, categorias
CREATE OR REPLACE VIEW vista_autores AS
SELECT
  a.id,
  a.nombre,
  COUNT(DISTINCT l.id) AS librosEscritos,
  GROUP_CONCAT(DISTINCT c.nombre ORDER BY c.nombre SEPARATOR ', ') AS categorias
FROM autores a
LEFT JOIN libros l             ON l.autor_id = a.id
LEFT JOIN libros_categorias lc ON lc.libro_id = l.id
LEFT JOIN categorias c         ON c.id = lc.categoria_id
GROUP BY a.id, a.nombre;

-- id, nombre, autor, categorias, prestado, fechaEntrega
CREATE OR REPLACE VIEW vista_libros AS
SELECT
  l.id,
  l.nombre,
  l.autor_id,
  a.nombre AS autor,
  GROUP_CONCAT(c.nombre ORDER BY c.nombre SEPARATOR ', ') AS categorias,
  l.prestado,
  l.fechaEntrega
FROM libros l
JOIN autores a                 ON a.id = l.autor_id
LEFT JOIN libros_categorias lc ON lc.libro_id = l.id
LEFT JOIN categorias c         ON c.id = lc.categoria_id
GROUP BY l.id, l.nombre, l.autor_id, a.nombre, l.prestado, l.fechaEntrega;

-- ---------- Datos de prueba ----------
-- IGNORE evita duplicarlos si se ejecuta el archivo más de una vez

INSERT IGNORE INTO autores (id, nombre) VALUES
  (1, 'Gabriel García Márquez'),
  (2, 'Isabel Allende'),
  (3, 'Jorge Luis Borges');

INSERT IGNORE INTO categorias (id, nombre) VALUES
  (1, 'Novela'),
  (2, 'Realismo mágico'),
  (3, 'Cuento'),
  (4, 'Fantasía');

INSERT IGNORE INTO libros (id, nombre, prestado, fechaEntrega, autor_id) VALUES
  (1, 'Cien años de soledad', FALSE, NULL, 1),
  (2, 'El amor en los tiempos del cólera', TRUE, '2027-01-15', 1),
  (3, 'La casa de los espíritus', FALSE, NULL, 2),
  (4, 'Ficciones', TRUE, '2027-01-20', 3);

INSERT IGNORE INTO libros_categorias (libro_id, categoria_id) VALUES
  (1, 1), (1, 2),
  (2, 1),
  (3, 1), (3, 2),
  (4, 3), (4, 4);
-- USUARIOS --
CREATE TABLE IF NOT EXISTS usuarios (
  id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL
);
INSERT IGNORE INTO usuarios (id, nombre, password) VALUES
  (1, 'admin', '$2b$10$ntcF3ZAaDhvh4i9zgVq3aOS./FxqG6lKDLNZR0x6vXkZPQKrYOakW');