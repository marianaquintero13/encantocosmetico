<?php
/**
 * ===============================================
 * API DE PRODUCTOS
 * Obtiene productos del catálogo
 * ===============================================
 */

require_once '../db.php';

// Permitir método GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendJsonResponse([
        'success' => false,
        'message' => 'Método no permitido'
    ], 405);
}

try {
    $pdo = getConnection();
    
    // Obtener parámetros de la URL
    $categoria = $_GET['categoria'] ?? null;
    $subcategoria = $_GET['subcategoria'] ?? null;
    $popular = $_GET['popular'] ?? null;
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
    $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
    
    // Construir consulta base
    $sql = "
        SELECT 
            p.id,
            p.nombre,
            p.descripcion,
            p.marca,
            p.precio,
            p.imagen_url,
            p.popular,
            s.nombre AS subcategoria,
            c.nombre AS categoria,
            c.tipo AS categoria_tipo
        FROM productos p
        INNER JOIN subcategorias s ON p.subcategoria_id = s.id
        INNER JOIN categorias c ON s.categoria_id = c.id
        WHERE p.activo = 1
    ";
    
    $params = [];
    
    // Filtrar por categoría
    if ($categoria) {
        $sql .= " AND c.tipo = :categoria";
        $params['categoria'] = $categoria;
    }
    
    // Filtrar por subcategoría
    if ($subcategoria) {
        $sql .= " AND s.id = :subcategoria";
        $params['subcategoria'] = $subcategoria;
    }
    
    // Filtrar solo populares
    if ($popular === 'true' || $popular === '1') {
        $sql .= " AND p.popular = 1";
    }
    
    // Ordenar por fecha de agregado (más recientes primero)
    $sql .= " ORDER BY p.popular DESC, p.fecha_agregado DESC";
    
    // Agregar límite y offset
    $sql .= " LIMIT :limit OFFSET :offset";
    
    $stmt = $pdo->prepare($sql);
    
    // Vincular parámetros
    foreach ($params as $key => $value) {
        $stmt->bindValue(":$key", $value);
    }
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    
    $stmt->execute();
    $productos = $stmt->fetchAll();
    
    // Contar total de productos (sin límite)
    $sqlCount = str_replace('SELECT p.id, p.nombre, p.descripcion, p.marca, p.precio, p.imagen_url, p.popular, s.nombre AS subcategoria, c.nombre AS categoria, c.tipo AS categoria_tipo', 'SELECT COUNT(*) as total', $sql);
    $sqlCount = str_replace(' ORDER BY p.popular DESC, p.fecha_agregado DESC', '', $sqlCount);
    $sqlCount = str_replace(' LIMIT :limit OFFSET :offset', '', $sqlCount);
    
    $stmtCount = $pdo->prepare($sqlCount);
    foreach ($params as $key => $value) {
        $stmtCount->bindValue(":$key", $value);
    }
    $stmtCount->execute();
    $total = $stmtCount->fetch()['total'];
    
    sendJsonResponse([
        'success' => true,
        'productos' => $productos,
        'total' => (int)$total,
        'limit' => $limit,
        'offset' => $offset
    ], 200);
    
} catch (PDOException $e) {
    error_log("Error en productos: " . $e->getMessage());
    
    sendJsonResponse([
        'success' => false,
        'message' => 'Error al obtener productos'
    ], 500);
}
?>