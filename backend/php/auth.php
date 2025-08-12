<?php

session_start();

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Credentials: true"); // <- ESSENCIAL
header("Content-Type: application/json");

// Inclui o arquivo de conexão com o banco de dados (usando PDO)
require_once(__DIR__ . "/conn.php");

// Captura o método HTTP da requisição (POST, GET, DELETE, etc.)
$method = $_SERVER['REQUEST_METHOD'];

// Trata requisições POST (login)
if ($method === 'POST') {
    // Lê o corpo da requisição JSON e o transforma em array associativo
    $contentType = isset($_SERVER["CONTENT_TYPE"]) ? trim($_SERVER["CONTENT_TYPE"]) : '';

    if (strpos($contentType, 'application/json') !== false) {
        // Requisição JSON (login normal)
        $data = json_decode(file_get_contents('php://input'), true);
    } else {
        // FormData (cadastro com foto)
        $data = $_POST;
    }

    if (isset($data['acao']) && $data['acao'] === 'cadastro') {
        // Configurações do upload
        $diretorioUploads = __DIR__ . '/../../static/images/pfp/';
        $urlBase = 'static/images/pfp/';

        // Verifica/cria o diretório
        if (!file_exists($diretorioUploads)) {
            mkdir($diretorioUploads, 0755, true);
        }

        // Processa o upload da foto
        if (isset($_FILES['fotoPerfil']) && $_FILES['fotoPerfil']['error'] === UPLOAD_ERR_OK) {
            // Verifica o tipo de imagem
            $allowedTypes = [IMAGETYPE_JPEG, IMAGETYPE_TIFF_II, IMAGETYPE_TIFF_MM];
            $tipo = exif_imagetype($_FILES['fotoPerfil']['tmp_name']);

            if (!$tipo || !in_array($tipo, $allowedTypes)) {
                http_response_code(400);
                echo json_encode(['error' => 'Apenas arquivos JPG e TIFF são permitidos']);
                exit;
            }

            // Define a extensão correta
            $extensao = ($tipo === IMAGETYPE_JPEG) ? 'jpg' : 'tiff';

            // Gera nome único e salva apenas o nome do arquivo
            $nomeArquivo = 'user_' . uniqid() . '.' . $extensao;
            $caminhoCompleto = $diretorioUploads . $nomeArquivo;

            // Move o arquivo para o diretório
            if (!move_uploaded_file($_FILES['fotoPerfil']['tmp_name'], $caminhoCompleto)) {
                http_response_code(500);
                echo json_encode(['error' => 'Falha ao salvar a imagem']);
                exit;
            }

            // Armazena apenas o nome do arquivo no banco
            $nomeArquivoParaBanco = $nomeArquivo;
        } else {
            $nomeArquivoParaBanco = null;
        }

        // Validação dos campos
        $requiredFields = ['nome', 'email', 'telefone', 'senha'];
        foreach ($requiredFields as $field) {
            if (empty($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "O campo $field é obrigatório"]);
                exit;
            }
        }

        // Validação do email
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['error' => 'Email inválido']);
            exit;
        }

        // Validação do telefone (11 dígitos)
        if (!preg_match('/^[0-9]{11}$/', $data['telefone'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Telefone deve conter 11 dígitos']);
            exit;
        }

        // Verifica se email já existe
        $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE email = ?");
        $stmt->execute([$data['email']]);
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode(['error' => 'Email já cadastrado']);
            exit;
        }

        try {
            // Hash da senha
            $senhaHash = password_hash($data['senha'], PASSWORD_DEFAULT);

            // Insere novo usuário
            $sql = "INSERT INTO usuarios (nome, email, senha, telefone, perfil, foto_perfil) 
                    VALUES (?, ?, ?, ?, 'usuario', ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                htmlspecialchars($data['nome']),
                $data['email'],
                $senhaHash,
                $data['telefone'],
                $nomeArquivoParaBanco,
            ]);

            echo json_encode(['success' => true, 'message' => 'Conta criada com sucesso']);
        } catch (PDOException $e) {
            // Remove a foto se foi enviada mas houve erro no banco
            if ($nomeArquivo && file_exists($diretorioUploads . basename($nomeArquivo))) {
                unlink($diretorioUploads . basename($nomeArquivo));
            }
            http_response_code(500);
            echo json_encode(['error' => 'Erro ao criar conta']);
            error_log("Erro ao criar conta: " . $e->getMessage());
        }
    } else {
        // Verifica se os campos obrigatórios foram preenchidos
        if (empty($data['email']) || empty($data['senha'])) {
            http_response_code(400); // Requisição malformada
            echo json_encode(['error' => 'Email e senha são obrigatórios']);
            exit;
        }

        try {
            // Prepara e executa a consulta SQL para buscar o usuário pelo email
            $sql = "SELECT id, nome, email, senha, telefone, foto_perfil, perfil, created_at FROM usuarios WHERE email = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['email']]);
            $usuario = $stmt->fetch();

            // Se o usuário for encontrado e a senha estiver correta
            if ($usuario && password_verify($data['senha'], $usuario['senha'])) {
                // Salva informações do usuário na sessão para persistência
                $_SESSION['usuario_id'] = $usuario['id'];
                $_SESSION['usuario_nome'] = $usuario['nome'];
                $_SESSION['usuario_email'] = $usuario['email'];
                $_SESSION['usuario_telefone'] = $usuario['telefone'];
                $_SESSION['usuario_foto'] = $usuario['foto_perfil'];
                $_SESSION['perfil'] = $usuario['perfil'];
                $_SESSION['created_at'] = $usuario['created_at'];

                // Retorna os dados do usuário logado
                echo json_encode([
                    'success' => true,
                    'usuario' => [
                        'id' => $usuario['id'],
                        'nome' => $usuario['nome'],
                        'email' => $usuario['email'],
                        'telefone' => $usuario['telefone'],
                        'foto_perfil' => $usuario['foto_perfil'],
                        'perfil' => $usuario['perfil'],
                        'created_at' => $usuario['perfil']
                    ]
                ]);
            } else {
                // Credenciais inválidas (usuário não encontrado ou senha incorreta)
                http_response_code(401); // Não autorizado
                echo json_encode(['error' => 'Credenciais inválidas']);
            }
        } catch (PDOException $e) {
            // Em caso de erro de banco, retorna erro genérico e registra log
            http_response_code(500); // Erro interno do servidor
            echo json_encode(['error' => 'Erro no servidor']);
            error_log("Erro de login: " . $e->getMessage()); // Log para desenvolvedores/admins
        }
    }
}

// Trata requisições DELETE (logout)
elseif ($method === 'DELETE') {
    // Remove todas as variáveis da sessão
    session_unset();

    // Destroi a sessão completamente
    session_destroy();

    // Retorna sucesso no logout
    echo json_encode(['success' => true]);
}

// Trata requisições GET (verifica se há usuário autenticado)
elseif ($method === 'GET') {
    // Verifica se há usuário logado via sessão
    if (isset($_SESSION['usuario_id'])) {
        // Retorna os dados básicos do usuário autenticado
        echo json_encode([
            'logado' => true,
            'usuario' => [
                'id' => $_SESSION['usuario_id'],
                'nome' => $_SESSION['usuario_nome'],
                'email' => $_SESSION['usuario_email'],
                'telefone' => $_SESSION['usuario_telefone'],
                'foto_perfil' => $_SESSION['usuario_foto'],
                'perfil' => $_SESSION['perfil'],
                'created_at' => $_SESSION['created_at']
            ]
        ]);
    } else {
        // Sessão não encontrada, usuário não autenticado
        echo json_encode(['logado' => false]);
    }
}

// Método HTTP não suportado
else {
    http_response_code(405); // Método não permitido
    echo json_encode(['error' => 'Método não permitido']);
}
