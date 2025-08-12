<?php
session_start();
require_once(__DIR__ . "/conn.php");

header('Content-Type: application/json');

if (!isset($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['erro' => 'Usuário não autenticado']);
    exit;
}

$id_usuario = intval($_SESSION['usuario_id']);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Buscar itens do carrinho do usuário
    $sql = "
    SELECT t.id, t.nome, t.descricao, t.preco, t.imagem_url
    FROM carrinhos c
    JOIN itens_carrinho ic ON ic.id_carrinho = c.id
    JOIN templates t ON t.id = ic.id_template
    WHERE c.id_usuario = ?
    ";
    $stmt = $conn->prepare($sql);
    $stmt->execute([$id_usuario]);
    $itens = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['itens' => $itens]);
    exit;
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $acao = $data['acao'] ?? '';

    // Busca ou cria carrinho do usuário
    $stmt = $conn->prepare("SELECT id FROM carrinhos WHERE id_usuario = ?");
    $stmt->execute([$id_usuario]);
    $carrinho = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$carrinho) {
        $stmtInsert = $conn->prepare("INSERT INTO carrinhos (id_usuario) VALUES (?)");
        $stmtInsert->execute([$id_usuario]);
        $id_carrinho = $conn->lastInsertId();
    } else {
        $id_carrinho = $carrinho['id'];
    }

    if ($acao === 'add') {
        $id_template = intval($data['id_template'] ?? 0);
        if ($id_template <= 0) {
            http_response_code(400);
            echo json_encode(["erro" => "ID do template inválido"]);
            exit;
        }
        $stmtCheck = $conn->prepare("SELECT id FROM templates WHERE id = ?");
        $stmtCheck->execute([$id_template]);
        if (!$stmtCheck->fetch()) {
            http_response_code(400);
            echo json_encode(["erro" => "Template não encontrado"]);
            exit;
        }
        $stmtCheckItem = $conn->prepare("SELECT id FROM itens_carrinho WHERE id_carrinho = ? AND id_template = ?");
        $stmtCheckItem->execute([$id_carrinho, $id_template]);
        if ($stmtCheckItem->fetch()) {
            echo json_encode(["sucesso" => true, "msg" => "Item já está no carrinho"]);
            exit;
        }
        $stmtInsertItem = $conn->prepare("INSERT INTO itens_carrinho (id_carrinho, id_template) VALUES (?, ?)");
        try {
            $stmtInsertItem->execute([$id_carrinho, $id_template]);
            echo json_encode(["sucesso" => true,"msg" => "Item Adicionado ao carrinho com sucesso!"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["erro" => "Erro ao adicionar item", "detalhes" => $e->getMessage(), "msg"=>"ERRO FATAL!"]);
        }
        exit;
    }

    if ($acao === 'remove') {
        $id_template = intval($data['id_template'] ?? 0);
        if ($id_template <= 0) {
            http_response_code(400);
            echo json_encode(["erro" => "ID do template inválido"]);
            exit;
        }
        $stmtDelete = $conn->prepare("DELETE FROM itens_carrinho WHERE id_carrinho = ? AND id_template = ?");
        try {
            $stmtDelete->execute([$id_carrinho, $id_template]);
            echo json_encode(["sucesso" => true, "msg"=> "Item removido com sucesso!"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["erro" => "Erro ao remover item", "detalhes" => $e->getMessage()]);
        }
        exit;
    }

    if ($acao === 'finalizar') {
        $itens = $data['itens'] ?? [];
        if (!is_array($itens) || count($itens) === 0) {
            http_response_code(400);
            echo json_encode(["erro" => "Nenhum item informado"]);
            exit;
        }
        $template_ids = array_map(fn($item) => intval($item['id']), $itens);
        $placeholders = implode(',', array_fill(0, count($template_ids), '?'));
        try {
            $stmt = $conn->prepare("SELECT id, preco FROM templates WHERE id IN ($placeholders)");
            $stmt->execute($template_ids);
            $produtos_no_banco = [];
            while ($row = $stmt->fetch()) {
                $produtos_no_banco[$row['id']] = $row;
            }
            $total = 0;
            $produtos_validos = [];
            foreach ($itens as $item) {
                $id_template = intval($item['id']);
                if (!isset($produtos_no_banco[$id_template])) {
                    http_response_code(400);
                    echo json_encode(["erro" => "Produto inválido: ID $id_template"]);
                    exit;
                }
                $preco_original = floatval($produtos_no_banco[$id_template]['preco']);
                $preco_final = $preco_original >= 50 ? $preco_original * 0.8 : $preco_original;
                $total += $preco_final;
                $produtos_validos[] = ['id' => $id_template, 'preco' => $preco_final];
            }
            if ($total <= 0) {
                http_response_code(400);
                echo json_encode(["erro" => "Total inválido"]);
                exit;
            }
            $conn->beginTransaction();
            $stmt = $conn->prepare("INSERT INTO pedidos (id_usuario, total) VALUES (?, ?)");
            $stmt->execute([$id_usuario, $total]);
            $id_pedido = $conn->lastInsertId();
            $stmt = $conn->prepare("INSERT INTO itens_pedido (id_pedido, id_template, preco_unitario) VALUES (?, ?, ?)");
            foreach ($produtos_validos as $item) {
                $stmt->execute([$id_pedido, $item['id'], $item['preco']]);
            }
            $stmtDelete = $conn->prepare("
                DELETE ic FROM itens_carrinho ic
                JOIN carrinhos c ON ic.id_carrinho = c.id
                WHERE c.id_usuario = ?
            ");
            $stmtDelete->execute([$id_usuario]);
            $conn->commit();
            echo json_encode(["sucesso" => true, "pedido_id" => $id_pedido]);
        } catch (Exception $e) {
            $conn->rollBack();
            http_response_code(500);
            echo json_encode(["erro" => "Erro ao finalizar compra", "detalhes" => $e->getMessage()]);
        }
        exit;
    }

    http_response_code(400);
    echo json_encode(["erro" => "Ação inválida"]);
    exit;
}

http_response_code(405);
echo json_encode(["erro" => "Método HTTP não permitido"]);
