CREATE DATABASE IF NOT EXISTS razorrelm;
USE razorrelm;

-- Usuários
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL CHECK (nome <> ''),
    email VARCHAR(100) NOT NULL UNIQUE CHECK (email LIKE '%@%.%'),
    senha VARCHAR(255) NOT NULL CHECK (senha <> ''),
    telefone VARCHAR(11) NOT NULL CHECK (CHAR_LENGTH(telefone) = 11 AND telefone REGEXP '^[0-9]+$'),
    foto_perfil VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    perfil ENUM('funcionario','usuario','admin') NOT NULL
);

-- Log de ações de usuários
CREATE TABLE IF NOT EXISTS log_usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    timestamp DATETIME,
    acao_realizada VARCHAR(255) NOT NULL CHECK (acao_realizada <> ''),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Templates (produtos digitais)
CREATE TABLE IF NOT EXISTS templates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL CHECK (nome <> ''),
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL CHECK (preco > 0),
    url_download VARCHAR(500) NOT NULL CHECK (url_download <> ''),
    imagem_url VARCHAR(500),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO templates (nome, descricao, preco, url_download, imagem_url) VALUES ("Frutiger","Template Frutiger oferece um design limpo, moderno e altamente legível. Inspirado na tipografia suíça, é ideal para sites profissionais que valorizam clareza, sofisticação e navegação intuitiva. Responsivo, leve e funcional.",
25.90,'http://localhost:3000/index.html','templatesite1'),
("Classic","Classic Barbershop traz um design tradicional e elegante, perfeito para barbearias que valorizam estilo retrô e profissionalismo. Com cores acolhedoras e visual clássico, oferece uma experiência autêntica e marcante para seus clientes.",
50.90,'http://localhost:3000/index.html','templatesite2');

-- Carrinhos
CREATE TABLE IF NOT EXISTS carrinhos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Itens no carrinho
CREATE TABLE IF NOT EXISTS itens_carrinho (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_carrinho INT NOT NULL,
    id_template INT NOT NULL,
    FOREIGN KEY (id_carrinho) REFERENCES carrinhos(id) ON DELETE CASCADE,
    FOREIGN KEY (id_template) REFERENCES templates(id) ON DELETE CASCADE
);

-- Pedidos
CREATE TABLE IF NOT EXISTS pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    data_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pendente', 'pago', 'liberado', 'cancelado') DEFAULT 'pendente',
    total DECIMAL(10,2) NOT NULL CHECK (total > 0),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id)
);

-- Itens do pedido
CREATE TABLE IF NOT EXISTS itens_pedido (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_template INT NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL CHECK (preco_unitario > 0),
    FOREIGN KEY (id_pedido) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (id_template) REFERENCES templates(id)
);

-- Log de pedidos
CREATE TABLE IF NOT EXISTS log_pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT,
    id_usuario INT,
    acao VARCHAR(100) NOT NULL CHECK (acao <> ''),
    detalhes TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_pedido) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- Log de carrinho
CREATE TABLE IF NOT EXISTS log_carrinho (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_carrinho INT,
    id_usuario INT,
    acao VARCHAR(100) NOT NULL CHECK (acao <> ''),
    detalhes TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_carrinho) REFERENCES carrinhos(id) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- Encomendas
-- Tabela de encomendas
CREATE TABLE IF NOT EXISTS encomendas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    titulo VARCHAR(150) NOT NULL CHECK (titulo <> ''),
    descricao TEXT NOT NULL,
    status ENUM('pendente', 'aprovado', 'comprado', 'em_desenvolvimento', 'concluido', 'recusado') DEFAULT 'pendente',
    data_encomenda TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Log de ações nas encomendas (quem fez, o que fez e quando)
CREATE TABLE IF NOT EXISTS log_encomendas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_encomenda INT NOT NULL,
    id_usuario INT, -- funcionário ou admin que aprovou/mudou status
    acao VARCHAR(100) NOT NULL CHECK (acao <> ''),
    detalhes TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_encomenda) REFERENCES encomendas(id) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- Tabela de tickets de suporte
CREATE TABLE IF NOT EXISTS tickets_suporte (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    titulo VARCHAR(100) NOT NULL,
    mensagem TEXT NOT NULL,
    status ENUM('aberto', 'respondido', 'fechado') DEFAULT 'aberto',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabela de respostas aos tickets
CREATE TABLE IF NOT EXISTS respostas_suporte (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_ticket INT NOT NULL,
    id_autor INT NOT NULL, -- Pode ser usuário ou admin
    mensagem TEXT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_ticket) REFERENCES tickets_suporte(id) ON DELETE CASCADE,
    FOREIGN KEY (id_autor) REFERENCES usuarios(id) ON DELETE CASCADE
);

--ALTER TABLE tickets_suporte ADD COLUMN data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

--TRIGGERS

DELIMITER //

-- Log de mudança de status
CREATE TRIGGER trg_update_encomenda_status
AFTER UPDATE ON encomendas
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO log_encomendas (id_encomenda, id_usuario, acao, detalhes)
        VALUES (
            NEW.id,
            NEW.id_usuario, -- você pode atualizar manualmente via UPDATE para registrar quem fez
            'status_alterado',
            CONCAT('Status de "', OLD.status, '" para "', NEW.status, '"')
        );
    END IF;
END;
//

-- Log de nova encomenda
CREATE TRIGGER trg_insert_encomenda
AFTER INSERT ON encomendas
FOR EACH ROW
BEGIN
    INSERT INTO log_encomendas (id_encomenda, id_usuario, acao, detalhes)
    VALUES (
        NEW.id,
        NEW.id_usuario,
        'encomenda_criada',
        CONCAT('Nova encomenda: ', NEW.titulo)
    );
END;
//

-- Log: novo pedido
CREATE TRIGGER trg_pedido_insert
AFTER INSERT ON pedidos
FOR EACH ROW
BEGIN
    INSERT INTO log_pedidos (id_pedido, id_usuario, acao, detalhes)
    VALUES (NEW.id, NEW.id_usuario, 'pedido_criado', CONCAT('Total: R$', NEW.total));
END;
//

-- Log: mudança de status
CREATE TRIGGER trg_update_pedido_status
AFTER UPDATE ON pedidos
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO log_pedidos (id_pedido, id_usuario, acao, detalhes)
        VALUES (NEW.id, NEW.id_usuario, 'status_alterado',
        CONCAT('Status alterado de "', OLD.status, '" para "', NEW.status, '"'));
    END IF;
END;
//

-- Log: novo usuário
CREATE TRIGGER insert_user
AFTER INSERT ON usuarios
FOR EACH ROW
BEGIN
    INSERT INTO log_usuario (id_usuario, timestamp, acao_realizada)
    VALUES (NEW.id, NOW(), 'Inserção');
END;
//

-- Log: edição de usuário
CREATE TRIGGER update_user
AFTER UPDATE ON usuarios
FOR EACH ROW
BEGIN
    INSERT INTO log_usuario (id_usuario, timestamp, acao_realizada)
    VALUES (NEW.id, NOW(), 'Atualização');
END;
//

-- Log: exclusão de usuário
CREATE TRIGGER trg_delete_user
AFTER DELETE ON usuarios
FOR EACH ROW
BEGIN
    INSERT INTO log_usuario (id_usuario, timestamp, acao_realizada)
    VALUES (OLD.id, NOW(), 'Exclusão');
END;
//

DELIMITER ;
