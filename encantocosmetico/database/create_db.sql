-- ===============================================
-- Script SQL para crear la base de datos de 
-- Encanto Cosmético
-- ===============================================

-- 1. Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS encanto_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 2. Seleccionar la base de datos
USE encanto_db;

-- ===============================================
-- TABLA: usuarios
-- Almacena información de usuarios registrados
-- ===============================================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    usuario VARCHAR(50) UNIQUE NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    contraseña VARCHAR(255) NOT NULL, -- Se guardará hash con password_hash()
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultima_conexion DATETIME NULL,
    activo TINYINT(1) DEFAULT 1, -- 1 = activo, 0 = inactivo
    INDEX idx_usuario (usuario),
    INDEX idx_correo (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===============================================
-- TABLA: categorias
-- Tipos principales de productos
-- ===============================================
CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT NULL,
    tipo ENUM('skincare', 'maquillaje', 'menstruacion', 'cabello', 'accesorios') NOT NULL,
    icono VARCHAR(255) NULL, -- URL de imagen representativa
    activo TINYINT(1) DEFAULT 1,
    INDEX idx_categoria_tipo (tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===============================================
-- TABLA: subcategorias
-- Subcategorías dentro de cada categoría principal
-- ===============================================
CREATE TABLE IF NOT EXISTS subcategorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    categoria_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT NULL,
    orden INT DEFAULT 0, -- Para ordenar en la UI
    activo TINYINT(1) DEFAULT 1,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE,
    INDEX idx_subcategoria_categoria (categoria_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===============================================
-- TABLA: productos
-- Productos individuales del catálogo
-- ===============================================
CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subcategoria_id INT NOT NULL,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT NULL,
    marca VARCHAR(100) NULL,
    precio DECIMAL(10, 2) NULL,
    imagen_url VARCHAR(500) NULL,
    popular TINYINT(1) DEFAULT 0, -- 1 = producto popular
    fecha_agregado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo TINYINT(1) DEFAULT 1,
    FOREIGN KEY (subcategoria_id) REFERENCES subcategorias(id) ON DELETE CASCADE,
    INDEX idx_producto_subcategoria (subcategoria_id),
    INDEX idx_producto_popular (popular)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===============================================
-- INSERTAR DATOS DE EJEMPLO
-- ===============================================

-- Categorías principales
INSERT INTO categorias (nombre, descripcion, tipo, icono) VALUES
('Skin care', 'Cuidado de la piel', 'skincare', 'https://euroestetika.com/wp-content/uploads/2023/07/13.skincare.jpg'),
('Maquillaje', 'Productos de maquillaje', 'maquillaje', 'https://img.freepik.com/fotos-premium/retrato-modelo-maquillaje-natural_266785-29.jpg'),
('Menstruación', 'Productos de higiene menstrual', 'menstruacion', 'https://www.reproduccionasistida.org/wp-content/uploads/2023/10/menstruacion-desprendimiento-endometrio.png.webp'),
('Cabello', 'Productos para el cuidado del cabello', 'cabello', 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da'),
('Accesorios', 'Accesorios de belleza', 'accesorios', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348');

-- Subcategorías de Skincare
INSERT INTO subcategorias (categoria_id, nombre, descripcion, orden) VALUES
(1, 'Limpiadores', 'Productos para limpiar el rostro', 1),
(1, 'Hidratantes', 'Cremas y lociones hidratantes', 2),
(1, 'Mascarillas', 'Mascarillas faciales', 3),
(1, 'Serums', 'Tratamientos concentrados', 4),
(1, 'Protector Solar', 'Protección UV', 5);

-- Subcategorías de Maquillaje
INSERT INTO subcategorias (categoria_id, nombre, descripcion, orden) VALUES
(2, 'Bases', 'Bases de maquillaje', 1),
(2, 'Correctores', 'Correctores y concealers', 2),
(2, 'Labiales', 'Labiales y gloss', 3),
(2, 'Sombras', 'Sombras para ojos', 4),
(2, 'Rubores', 'Rubores y contornos', 5);

-- Subcategorías de Menstruación
INSERT INTO subcategorias (categoria_id, nombre, descripcion, orden) VALUES
(3, 'Toallas', 'Toallas sanitarias', 1),
(3, 'Protectores', 'Protectores diarios', 2),
(3, 'Copa menstrual', 'Copas menstruales reutilizables', 3),
(3, 'Tampones', 'Tampones de diferentes absorbancias', 4);

-- Subcategorías de Cabello
INSERT INTO subcategorias (categoria_id, nombre, descripcion, orden) VALUES
(4, 'Shampoos', 'Shampoos para diferentes tipos de cabello', 1),
(4, 'Acondicionadores', 'Acondicionadores y tratamientos', 2),
(4, 'Mascarillas Capilares', 'Tratamientos intensivos', 3),
(4, 'Aceites', 'Aceites para el cabello', 4);

-- Subcategorías de Accesorios
INSERT INTO subcategorias (categoria_id, nombre, descripcion, orden) VALUES
(5, 'Brochas', 'Brochas y pinceles de maquillaje', 1),
(5, 'Esponjas', 'Esponjas para aplicación', 2),
(5, 'Organizadores', 'Organizadores de cosméticos', 3),
(5, 'Herramientas', 'Herramientas de belleza', 4);

-- Productos populares de Limpiadores (Skincare)
INSERT INTO productos (subcategoria_id, nombre, descripcion, marca, imagen_url, popular, precio) VALUES
(1, 'Bioderma Gel Limpiador', 'Gel limpiador suave para todo tipo de piel', 'Bioderma', 'https://http2.mlstatic.com/D_NQ_NP_787947-MLA83574130205_042025-O.webp', 1, 45000.00),
(1, 'Cetaphil Limpiador Facial', 'Limpiador facial dermatológico', 'Cetaphil', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcOoYjYpLmbCbFu9jMDw_rrVySUIPK0TIptMbI7KwTR1zrf0Vf6yW5ctf0NlIc029Vsoc&usqp=CAU', 1, 38000.00),
(1, 'Bioderma Atoderm Crema de Ducha', 'Crema de ducha hidratante', 'Bioderma', 'https://farmaciasenante.com/33138-large_default/bioderma-atoderm-crema-de-ducha-1l.jpg', 1, 52000.00),
(1, 'La Roche-Posay Effaclar Gel', 'Gel limpiador purificante para piel grasa', 'La Roche-Posay', 'https://www.laroche-posay.es/-/media/project/loreal/brand-sites/lrp/america/latam/simple-page/landing-page/effaclar/effaclar-gel-200ml/effaclar-gel-200ml.jpg', 1, 48000.00);

-- Productos de Hidratantes (Skincare)
INSERT INTO productos (subcategoria_id, nombre, descripcion, marca, imagen_url, popular, precio) VALUES
(2, 'CeraVe Loción Hidratante', 'Loción hidratante con ceramidas', 'CeraVe', 'https://www.cerave.co/-/media/project/loreal/brand-sites/cerave/americas/co/new_product_700x875/hidratantes/locion-hidratante-473ml/3337875597395.jpg', 1, 55000.00),
(2, 'Neutrogena Hydro Boost', 'Gel de agua hidratante con ácido hialurónico', 'Neutrogena', 'https://www.neutrogena.com/sites/neutrogena_us_2/files/product-images/07338870.png', 1, 42000.00),
(2, 'The Ordinary Natural Moisturizing Factors', 'Hidratante minimalista efectivo', 'The Ordinary', 'https://theordinary.com/dw/image/v2/BFKJ_PRD/on/demandware.static/-/Sites-deciem-master/default/dw7f4e8c9e/Images/products/The%20Ordinary/rdn-natural-moisturizing-factors-ha-100ml.png', 1, 32000.00);

-- Productos de Maquillaje - Bases
INSERT INTO productos (subcategoria_id, nombre, descripcion, marca, imagen_url, popular, precio) VALUES
(6, 'Maybelline Fit Me Matte', 'Base matificante de cobertura media', 'Maybelline', 'https://www.maybelline.com/-/media/project/loreal/brand-sites/mny/americas/us/foundation-makeup/face-makeup/fit-me-matte-poreless-foundation/fit_me_matte_poreless_foundation_120_classic_ivory.jpg', 1, 35000.00),
(6, 'L\'Oréal Infallible 24H', 'Base de larga duración', 'L\'Oréal', 'https://www.lorealparis.es/-/media/project/loreal/brand-sites/oap/emea/es/products/make-up/face/foundation/infallible-24h-fresh-wear/packshot-infallible-24h-fresh-wear-foundation-30ml.jpg', 1, 45000.00);

-- Productos de Menstruación - Toallas
INSERT INTO productos (subcategoria_id, nombre, descripcion, marca, imagen_url, popular, precio) VALUES
(11, 'Nosotras Invisible Normal', 'Toallas higiénicas con tecnología invisible', 'Nosotras', 'https://www.nosotras.com.co/sites/nosotras_co/files/styles/product_big/public/invisible-normal-con-alas.png', 1, 12000.00),
(11, 'Always Ultra Thin', 'Toallas ultra delgadas con alas', 'Always', 'https://always.com/sites/always_us/files/tfa_upload/always-ultra-thin-size-1-regular-pads-with-wings-unscented.png', 1, 14000.00),
(11, 'Kotex Natural Balance', 'Toallas higiénicas 100% algodón', 'Kotex', 'https://www.kotex.com/sites/kotex_us_2/files/styles/product_big/public/product-images/kotex-natural-balance-regular.png', 1, 15000.00);

-- Productos de Cabello - Shampoos
INSERT INTO productos (subcategoria_id, nombre, descripcion, marca, imagen_url, popular, precio) VALUES
(15, 'Pantene Pro-V Restauración', 'Shampoo reparador para cabello dañado', 'Pantene', 'https://www.pantene.com/sites/pantene_us_2/files/tfa_upload/pantene-pro-v-repair-and-protect-shampoo.png', 1, 22000.00),
(15, 'Head & Shoulders Suave', 'Shampoo anticaspa suave', 'Head & Shoulders', 'https://www.headandshoulders.com/sites/headandshoulders_us_2/files/styles/product_big/public/product-images/smooth-and-silky-shampoo.png', 1, 24000.00);

-- Productos de Accesorios - Brochas
INSERT INTO productos (subcategoria_id, nombre, descripcion, marca, imagen_url, popular, precio) VALUES
(19, 'Set de Brochas Real Techniques', 'Set de 5 brochas profesionales', 'Real Techniques', 'https://realtechniques.com/cdn/shop/products/RT-1406-Everyday-Essentials-Set.jpg', 1, 85000.00),
(19, 'Esponja Beauty Blender', 'Esponja para base de maquillaje', 'Beauty Blender', 'https://www.beautyblender.com/cdn/shop/products/BB_Original_Pink.jpg', 1, 65000.00);

-- ===============================================
-- INSERTAR USUARIO DE PRUEBA
-- ===============================================
-- Contraseña: test123
INSERT INTO usuarios (nombre, apellido, usuario, correo, contraseña, activo) VALUES
('María', 'García', 'mariagarcia', 'maria@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1),
('Ana', 'Rodríguez', 'anarodriguez', 'ana@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1);

-- ===============================================
-- VISTAS ÚTILES
-- ===============================================

-- Vista de productos populares con su categoría
CREATE OR REPLACE VIEW vista_productos_populares AS
SELECT 
    p.id,
    p.nombre,
    p.descripcion,
    p.marca,
    p.precio,
    p.imagen_url,
    s.nombre AS subcategoria,
    c.nombre AS categoria,
    c.tipo
FROM productos p
INNER JOIN subcategorias s ON p.subcategoria_id = s.id
INNER JOIN categorias c ON s.categoria_id = c.id
WHERE p.popular = 1 AND p.activo = 1
ORDER BY p.fecha_agregado DESC;

-- Vista de productos por categoría
CREATE OR REPLACE VIEW vista_productos_por_categoria AS
SELECT 
    c.tipo AS categoria_tipo,
    c.nombre AS categoria_nombre,
    s.nombre AS subcategoria_nombre,
    COUNT(p.id) AS total_productos,
    SUM(CASE WHEN p.popular = 1 THEN 1 ELSE 0 END) AS productos_populares
FROM categorias c
LEFT JOIN subcategorias s ON c.id = s.categoria_id
LEFT JOIN productos p ON s.id = p.subcategoria_id AND p.activo = 1
WHERE c.activo = 1
GROUP BY c.id, s.id
ORDER BY c.id, s.orden;

-- ===============================================
-- FIN DEL SCRIPT
-- ===============================================