document.addEventListener("DOMContentLoaded", async () => {
  // Verifica autenticação
  const isAuthenticated = await checkAuth();

  if (!isAuthenticated) {
    window.location.href = pages.loginpage;
    return;
  }

  // Carrega as encomendas do usuário
  await carregarEncomendas();
  await carregarPedidosUsuario();

  // Configura os filtros
  configurarFiltros();

  // Atualiza a UI com o perfil do usuário
  loadProfile();
});

async function carregarEncomendas() {
  try {
    const response = await fetch(
      "../../backend/php/pedidos.php?minhasEncomendas",
      {
        credentials: "include",
      }
    );

    const data = await handleResponse(response);

    const container = document.getElementById("orders-container");

    if (!data.encomendas || data.encomendas.length === 0) {
      container.innerHTML = `
                <div class="no-orders">
                    <img src="${prefix}static/images/empty-orders.svg" alt="Nenhuma encomenda" class="empty-icon">
                    <h3>Nenhuma encomenda encontrada</h3>
                    <p>Você ainda não realizou nenhuma encomenda em nossa loja.</p>
                    <a href="${pages.orcamentos}" class="btn btn-play">Solicitar um orçamento</a>
                </div>
            `;
      return;
    }

    // Ordena as encomendas do mais recente para o mais antigo
    data.encomendas.sort(
      (a, b) => new Date(b.data_encomenda) - new Date(a.data_encomenda)
    );

    container.innerHTML = data.encomendas
      .map(
        (encomenda) => `
            <div class="order-card" data-status="${encomenda.status}">
                <div class="order-header">
                    <div>
                        <span class="order-id">Encomenda #${encomenda.id}</span>
                        <span class="order-date">${formatDate(
                          encomenda.data_encomenda
                        )}</span>
                    </div>
                    <span class="order-status status-${
                      encomenda.status
                    }">${getStatusText(encomenda.status)}</span>
                </div>
                
                <div class="order-details">
                    <h5>${escapeHtml(encomenda.titulo)}</h5>
                    <p>${escapeHtml(encomenda.descricao)}</p>
                </div>
                
                ${
                  encomenda.status === "pendente"
                    ? `
                    <div class="order-actions">
                        <button class="btn btn-outline-danger btn-action" onclick="cancelarEncomenda(${encomenda.id})">Cancelar Encomenda</button>
                    </div>
                `
                    : ""
                }
                
                <div class="order-timeline">
                    <div class="timeline-title">Histórico da Encomenda</div>
                    ${encomenda.historico
                      .map(
                        (evento) => `
                        <div class="timeline-item">
                            <div class="timeline-date">${formatDate(
                              evento.timestamp
                            )}</div>
                            <div class="timeline-action">
                                ${escapeHtml(evento.acao)}<br>
                                <small>${escapeHtml(
                                  evento.detalhes || ""
                                )}</small>
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
            </div>
        `
      )
      .join("");
  } catch (error) {
    console.error("Erro ao carregar encomendas:", error);
    mostrarMensagem(
      "Erro ao carregar suas encomendas. " + (error.message || ""),
      "error"
    );

    const container = document.getElementById("orders-container");
    if (container) {
      container.innerHTML = `
                <div class="error-loading">
                    <p>Não foi possível carregar suas encomendas.</p>
                    <button class="btn btn-play retry-btn" onclick="carregarEncomendas()">Tentar novamente</button>
                </div>
            `;
    }
  }
}

function configurarFiltros() {
  const filterButtons = document.querySelectorAll(".btn-filter");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      // Remove a classe active de todos os botões
      filterButtons.forEach((btn) => btn.classList.remove("active"));

      // Adiciona a classe active ao botão clicado
      button.classList.add("active");

      // Filtra as encomendas
      filtrarEncomendas(button.dataset.status);
    });
  });
}

function filtrarEncomendas(status) {
  const allOrders = document.querySelectorAll(".order-card");

  allOrders.forEach((order) => {
    if (status === "all" || order.dataset.status === status) {
      order.style.display = "block";
    } else {
      order.style.display = "none";
    }
  });
}

function getStatusText(status) {
  const statusTexts = {
    pendente: "Pendente",
    aprovado: "Aprovado",
    comprado: "Comprado",
    em_desenvolvimento: "Em Desenvolvimento",
    concluido: "Concluído",
    recusado: "Recusado",
  };

  return statusTexts[status] || status;
}

async function cancelarEncomenda(encomendaId) {
  const confirmacao = await confirmarAcao(
    "Tem certeza que deseja cancelar esta encomenda?"
  );

  if (!confirmacao) return;

  try {
    const response = await fetch("../../backend/php/pedidos.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        acao: "cancelar_encomenda",
        id_encomenda: encomendaId,
      }),
      credentials: "include",
    });

    await handleResponse(response);
    mostrarMensagem("Encomenda cancelada com sucesso!", "success");
    await carregarEncomendas();
  } catch (error) {
    console.error("Erro ao cancelar encomenda:", error);
    mostrarMensagem(
      "Erro ao cancelar encomenda. " + (error.message || ""),
      "error"
    );
  }
}

// Carrega todas as encomendas com dados do usuário (exceto senha)
async function carregarPedidosUsuario() {
  try {
    const response = await fetch(
      "../../backend/php/pedidos.php?PedidosUsuario",
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    const container = document.getElementById("historico-templates");
    const tbody = document.getElementById("corpo-tabela-templates");
    tbody.innerHTML = "";

    if (!data.success || !Array.isArray(data.pedidos)) {
      container.innerHTML = `
            <div class="no-orders">
                <img src="${prefix}static/images/empty-orders.svg" alt="Nenhum pedido" class="empty-icon">
                <h3>Nenhum pedido encontrado</h3>
                <p>Você ainda não realizou nenhum pedido em nossa loja.</p>
                <a href="${pages.produtos}" class="btn btn-play">Ver Produtos</a>
            </div>
        `;
    }

    data.pedidos.forEach((pedido) => {
      const tr = document.createElement("tr");

      // Formata a data
      const dataPedido = new Date(pedido.data_pedido);

      // Formata o valor
      const valorFormatado = parseFloat(pedido.total).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });

      // Cria a lista de itens
      let itensHTML = '<ul class="pedido-itens">';
      pedido.itens.forEach((item) => {
        // Formata o preço unitário do item
        const precoItem = parseFloat(item.preco_unitario).toLocaleString(
          "pt-BR",
          {
            style: "currency",
            currency: "BRL",
          }
        );

        itensHTML += `
        <li>
            <div>
            <strong>${item.template_nome}</strong>
            <span>${precoItem}</span>
            ${
              pedido.status === "liberado"
                ? `<a href="${item.template_url}" class="btn-download" download>Download</a>`
                : ""
            }
            </div>
        </li>
        `;
      });
      itensHTML += "</ul>";

      tr.innerHTML = `
        <td>#${pedido.id}</td>
        <td>${formatDate(dataPedido)}</td>
        <td>${itensHTML}</td>
        <td>${valorFormatado}</td>
        <td><span class="status-badge ${pedido.status}">${
        pedido.status
      }</span></td>
        <td>
          <button class="btn-detalhes btn-play" data-pedido-id="${pedido.id}">
            Detalhes
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Adiciona eventos aos botões de detalhes
    document.querySelectorAll(".btn-detalhes").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const pedidoId = e.target.getAttribute("data-pedido-id");
        mostrarDetalhesPedido(pedidoId, data.pedidos);
      });
    });
  } catch (err) {
    console.error("Erro ao carregar pedidos:", err);
    mostrarMensagem("Erro ao carregar lista de pedidos", "danger");
  }
}

function mostrarDetalhesPedido(pedidoId, pedidos) {
  const pedido = pedidos.find((p) => p.id == pedidoId);
  if (!pedido) return;

  // Cria o modal de detalhes
  const modalHTML = `
    <div class="modal-pedido">
      <div class="modal-overlay"></div>
      <div class="modal-content">
        <h3>Detalhes do Pedido #${pedido.id}</h3>
        
        <div class="pedido-info">
          <p><strong>Data:</strong> ${new Date(
            pedido.data_pedido
          ).toLocaleString("pt-BR")}</p>
          <p><strong>Status:</strong> <span class="status-badge ${
            pedido.status
          }">${pedido.status}</span></p>
          <p><strong>Total:</strong> ${pedido.total.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          })}</p>
        </div>
        
        <h4>Itens do Pedido</h4>
        <ul class="itens-list">
          ${pedido.itens
            .map(
              (item) => `
            <li>
              <div>
                <h5>${item.template_nome}</h5>
                <p>${item.template_descricao.substring(0, 100)}...</p>
                <p>Preço: ${item.preco_unitario.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}</p>
                ${
                  pedido.status === "liberado"
                    ? `<a href="${item.template_url}" class="btn-download" download>Download</a>`
                    : ""
                }
              </div>
            </li>
          `
            )
            .join("")}
        </ul>
        
        <h4>Histórico do Pedido</h4>
        <ul class="historico-list">
          ${pedido.historico
            .map(
              (log) => `
            <li>
              <span class="log-date">${new Date(log.timestamp).toLocaleString(
                "pt-BR"
              )}</span>
              <span class="log-action">${log.acao.replace(/_/g, " ")}</span>
              ${
                log.detalhes
                  ? `<span class="log-details">${log.detalhes}</span>`
                  : ""
              }
              ${
                log.usuario_nome
                  ? `<span class="log-user">por ${log.usuario_nome}</span>`
                  : ""
              }
            </li>
          `
            )
            .join("")}
        </ul>
        
        <button class="btn-fechar-modal">Fechar</button>
      </div>
    </div>
  `;

  // Adiciona o modal ao DOM
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  // Adiciona evento para fechar o modal
  document.querySelector(".btn-fechar-modal").addEventListener("click", () => {
    document.querySelector(".modal-pedido").remove();
  });

  // Fecha o modal ao clicar no overlay
  document.querySelector(".modal-overlay").addEventListener("click", () => {
    document.querySelector(".modal-pedido").remove();
  });
}
