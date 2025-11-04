<?php
/**
 * API DE LOGOUT
 * Ubicación: C:\xampp\htdocs\encantocosmetico\api\logout.php
 */

require_once '../config/db.php';

session_start();
$_SESSION = array();

if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

session_destroy();

sendJsonResponse([
    'success' => true,
    'message' => 'Sesión cerrada exitosamente'
], 200);
?>