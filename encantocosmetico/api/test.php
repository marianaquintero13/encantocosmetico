<?php
/**
 * Test de conectividad de la API
 * Ubicación: C:\xampp\htdocs\encantocosmetico\api\test.php
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

echo json_encode([
    'status' => 'ok',
    'message' => 'API funcionando correctamente',
    'timestamp' => date('Y-m-d H:i:s')
]);
?>
