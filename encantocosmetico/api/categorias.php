<?php
/**
 * ===============================================
 * API DE CATEGORÍAS
 * Obtiene categorías y subcategorías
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
    
    // Obtener parámetro
    $includeSubcategorias = $_GET['includeSubcategorias'] ?? 'true';
    
    // Obtener todas las categorías activas
    $sqlCategorias = "
        SELECT id, nombre, descripcion, tipo, icono
        FROM categorias
        WHERE activo = 1
        ORDER BY id
    ";
    
    $stmt = $pdo->prepare($sqlCategorias);
    $stmt->execute();
    $categorias = $stmt->fetchAll();
    
    // Si se solicitan subcategorías, obtenerlas
    if ($includeSubcategorias === 'true') {
        foreach ($categorias as &$categoria) {
            $sqlSub = "
                SELECT id, nombre, descripcion, orden
                FROM subcategorias
                WHERE categoria_id = :categoria_id AND activo = 1
                ORDER BY orden, nombre
            ";
            
            $stmtSub = $pdo->prepare($sqlSub);
            $stmtSub->execute(['categoria_id' => $categoria['id']]);
            $categoria['subcategorias'] = $stmtSub->fetchAll();
            
            // Contar productos en cada subcategoría
            foreach ($categoria['subcategorias'] as &$subcategoria) {
                $sqlCount = "
                    SELECT COUNT(*) as total
                    FROM productos
                    WHERE subcategoria_id = :subcategoria_id AND activo = 1
                ";
                
                $stmtCount = $pdo->prepare($sqlCount);
                $stmtCount->execute(['subcategoria_id' => $subcategoria['id']]);
                $subcategoria['total_productos'] = (int)$stmtCount->fetch()['total'];
            }
        }
    }
    
    sendJsonResponse([
        'success' => true,
        'categorias' => $categorias
    ], 200);
    
} catch (PDOException $e) {
    error_log("Error en categorías: " . $e->getMessage());
    
    sendJsonResponse([
        'success' => false,
        'message' => 'Error al obtener categorías'
    ], 500);
}
?>