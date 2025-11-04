<?php
/**
 * API DE LOGIN DE USUARIOS
 * Ubicación: C:\xampp\htdocs\encantocosmetico\api\login.php
 */

require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse([
        'success' => false,
        'message' => 'Método no permitido'
    ], 405);
}

// Leer datos JSON del body
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    sendJsonResponse([
        'success' => false,
        'message' => 'Datos inválidos'
    ], 400);
}

$correo = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (empty($correo) || empty($password)) {
    sendJsonResponse([
        'success' => false,
        'message' => 'Por favor completa todos los campos'
    ], 400);
}

try {
    $pdo = getConnection();

    // Buscar usuario por correo
    $stmt = $pdo->prepare("SELECT id, nombre, apellido, usuario, correo, contraseña FROM usuarios WHERE correo = :correo AND activo = 1");
    $stmt->execute(['correo' => $correo]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !password_verify($password, $user['contraseña'])) {
        sendJsonResponse([
            'success' => false,
            'message' => 'Correo o contraseña incorrectos'
        ], 401);
    }

    // Iniciar sesión
    session_start();
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_nombre'] = $user['nombre'];
    $_SESSION['user_apellido'] = $user['apellido'];
    $_SESSION['user_usuario'] = $user['usuario'];
    $_SESSION['user_correo'] = $user['correo'];

    // Respuesta exitosa
    sendJsonResponse([
        'success' => true,
        'message' => 'Inicio de sesión exitoso',
        'user' => [
            'id' => $user['id'],
            'nombre' => $user['nombre'],
            'apellido' => $user['apellido'],
            'usuario' => $user['usuario'],
            'correo' => $user['correo']
        ]
    ], 200);

} catch (PDOException $e) {
    error_log("Error en login: " . $e->getMessage());
    sendJsonResponse([
        'success' => false,
        'message' => 'Error en el servidor. Intenta nuevamente.'
    ], 500);
}
?>
