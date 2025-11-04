<?php
/**
 * API DE REGISTRO DE USUARIOS
 * Ubicación: C:\xampp\htdocs\encantocosmetico\api\register.php
 */

// Incluir archivo de conexión
require_once '../config/db.php';

// Permitir solo método POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJsonResponse([
        'success' => false,
        'message' => 'Método no permitido'
    ], 405);
}

// Obtener datos JSON
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Validar que se recibieron datos
if (!$data) {
    sendJsonResponse([
        'success' => false,
        'message' => 'Datos inválidos'
    ], 400);
}

// Extraer campos
$nombre = trim($data['name'] ?? '');
$correo = trim($data['email'] ?? '');
$password = $data['password'] ?? '';
$confirmPassword = $data['confirmPassword'] ?? '';

// Validaciones básicas
if (empty($nombre) || empty($correo) || empty($password)) {
    sendJsonResponse([
        'success' => false,
        'message' => 'Por favor completa todos los campos'
    ], 400);
}

// Validar formato de email
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    sendJsonResponse([
        'success' => false,
        'message' => 'Formato de correo electrónico inválido'
    ], 400);
}

// Validar longitud de contraseña
if (strlen($password) < 6) {
    sendJsonResponse([
        'success' => false,
        'message' => 'La contraseña debe tener al menos 6 caracteres'
    ], 400);
}

// Validar que las contraseñas coincidan
if ($password !== $confirmPassword) {
    sendJsonResponse([
        'success' => false,
        'message' => 'Las contraseñas no coinciden'
    ], 400);
}

try {
    // Obtener conexión
    $pdo = getConnection();
    
    // Verificar si el correo ya existe
    $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE correo = :correo");
    $stmt->execute(['correo' => $correo]);
    
    if ($stmt->fetch()) {
        sendJsonResponse([
            'success' => false,
            'message' => 'Este correo electrónico ya está registrado'
        ], 409);
    }
    
    // Separar nombre completo en nombre y apellido
    $nombrePartes = explode(' ', $nombre, 2);
    $primerNombre = $nombrePartes[0];
    $apellido = isset($nombrePartes[1]) ? $nombrePartes[1] : '';
    
    // Generar nombre de usuario único
    $usuario_base = strtolower(str_replace(' ', '', $nombre));
    $usuario = $usuario_base;
    $contador = 1;
    
    // Verificar si el usuario ya existe y agregar número si es necesario
    while (true) {
        $stmtCheck = $pdo->prepare("SELECT id FROM usuarios WHERE usuario = :usuario");
        $stmtCheck->execute(['usuario' => $usuario]);
        
        if (!$stmtCheck->fetch()) {
            break;
        }
        
        $usuario = $usuario_base . $contador;
        $contador++;
    }
    
    // Hashear contraseña
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    
    // Insertar usuario
    $stmt = $pdo->prepare("
        INSERT INTO usuarios (nombre, apellido, usuario, correo, contraseña, fecha_registro, activo)
        VALUES (:nombre, :apellido, :usuario, :correo, :password, NOW(), 1)
    ");
    
    $stmt->execute([
        'nombre' => $primerNombre,
        'apellido' => $apellido,
        'usuario' => $usuario,
        'correo' => $correo,
        'password' => $passwordHash
    ]);
    
    $userId = $pdo->lastInsertId();
    
    // Iniciar sesión automáticamente
    session_start();
    $_SESSION['user_id'] = $userId;
    $_SESSION['user_nombre'] = $primerNombre;
    $_SESSION['user_apellido'] = $apellido;
    $_SESSION['user_usuario'] = $usuario;
    $_SESSION['user_correo'] = $correo;
    
    // Respuesta exitosa
    sendJsonResponse([
        'success' => true,
        'message' => '¡Cuenta creada exitosamente!',
        'user' => [
            'id' => $userId,
            'nombre' => $primerNombre,
            'apellido' => $apellido,
            'usuario' => $usuario,
            'correo' => $correo
        ]
    ], 201);
    
} catch (PDOException $e) {
    error_log("Error en registro: " . $e->getMessage());
    
    sendJsonResponse([
        'success' => false,
        'message' => 'Error al crear la cuenta. Por favor intenta nuevamente'
    ], 500);
}
?>