<?php
putenv("ENVIRONMENT=development");

$host = 'localhost';
$dbname = 'razorrelm';
$username = 'root';
$password = '';

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );

    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
    $pdo->setAttribute(PDO::ATTR_STRINGIFY_FETCHES, false);

    $conn = $pdo; // <- isso é essencial para o auth.php funcionar!

} catch (PDOException $e) {
    $errorMessage = "Erro na conexão com o banco de dados: ";
    if (getenv('ENVIRONMENT') === 'development') {
        $errorMessage .= $e->getMessage();
    } else {
        $errorMessage .= "Por favor, tente novamente mais tarde.";
    }

    error_log($e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => $errorMessage]);
    exit;
}
