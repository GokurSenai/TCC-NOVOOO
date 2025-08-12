// static/js/admin-suporte.js
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const autorizado = await checkAuth();

    // Verificação mais robusta de autorização e perfil
    if (page === "adminSupport") {
      if (!STATE.currentUser || STATE.currentUser.perfil === "usuario") {
        window.location.href = "../../index.html";
        return;
      }

      // Verificação mais precisa da página atual
      await carregarTicketsAdmin();
    }
  } catch (err) {
    console.error("Erro ao verificar autenticação:", err);
    mostrarMensagem("Erro na autenticação. Redirecionando...", "error");
    /*setTimeout(() => {
      window.location.href = "../../index.html";
    }, 2000); */
  }
});

async function carregarTicketsAdmin() {
  try {
    const response = await fetch("../../backend/php/suporte.php?acao=ticketsAdmin", {
      credentials: "include",
    });
    const data = await handleResponse(response);

    const container = document.getElementById("tickets-admin");
    if (!container) return;

    container.innerHTML = data.tickets
      .map(
        (ticket) => `
      <div class="ticket-admin ${ticket.status.toLowerCase()}">
        <div class="ticket-header">
          <h3>Ticket #${ticket.id} - ${escapeHtml(ticket.usuario_nome)}</h3>
          <span class="ticket-status ${ticket.status.toLowerCase()}">${ticket.status.toUpperCase()}</span>
        </div>
        <div class="ticket-meta">
          <small>Criado em: ${formatDate(ticket.criado_em)}</small>
          ${
            ticket.data_atualizacao
              ? `<small>Última atualização: ${formatDate(
                  ticket.data_atualizacao
                )}</small>`
              : ""
          }
        </div>
        <div class="ticket-content">
          <p><strong>Assunto:</strong> ${escapeHtml(ticket.titulo)}</p>
          <p><strong>Mensagem:</strong> ${escapeHtml(ticket.mensagem)}</p>
          
          ${
            ticket.respostas && ticket.respostas.length > 0
              ? `
            <div class="ticket-responses">
              <h4>Histórico:</h4>
              ${ticket.respostas
                .map(
                  (resposta) => `
                <div class="ticket-response response-${resposta.autor_tipo}">
                  <div class="response-header">
                    <span class="response-author">${
                      resposta.autor_tipo === "admin"
                        ? "Administrador"
                        : resposta.autor_tipo === "funcionario"
                        ? "Funcionário"
                        : escapeHtml(ticket.usuario_nome)
                    }</span>
                    <small>${formatDate(resposta.criado_em)}</small>
                  </div>
                  <p>${escapeHtml(resposta.mensagem)}</p>
                </div>
              `
                )
                .join("")}
            </div>
          `
              : ""
          }
        </div>
        
        ${
          ticket.status.toLowerCase() !== "fechado"
            ? `
            <form class="form-resposta" data-ticket-id="${ticket.id}">
              <textarea required placeholder="Digite sua resposta aqui..." class="form-control"></textarea>
              <div class="form-actions">
                <button type="submit" class="btn-primary">Enviar Resposta</button>
                <button type="button" class="btn-secondary close-ticket" data-ticket-id="${ticket.id}">Fechar Ticket</button>
              </div>
            </form>
            `
            : '<div class="ticket-closed-message">Este ticket foi fechado e não aceita mais respostas.</div>'
        }
      </div>
    `
      )
      .join("");

    // Adiciona event listeners
    document.querySelectorAll(".form-resposta").forEach((form) => {
      form.addEventListener("submit", handleTicketResponse);
    });

    document.querySelectorAll(".close-ticket").forEach((button) => {
      button.addEventListener("click", handleCloseTicket);
    });

    // Scroll automático para o final
    container.scrollTop = container.scrollHeight;
  } catch (error) {
    console.error("Erro ao carregar tickets:", error);
    mostrarMensagem("Erro ao carregar tickets. Tente novamente.", "error");
  }
}

async function handleTicketResponse(e) {
  e.preventDefault();
  const form = e.target;
  const ticketId = form.dataset.ticketId;
  const textarea = form.querySelector("textarea");
  const mensagem = textarea.value.trim();

  if (!mensagem) {
    mostrarMensagem("Por favor, digite uma resposta.", "warning");
    return;
  }

  try {
    const response = await fetch("../../backend/php/suporte.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        acao: "responder_ticket",
        id_ticket: ticketId,
        mensagem,
      }),
      credentials: "include",
    });

    await handleResponse(response);
    mostrarMensagem("Resposta enviada com sucesso!", "success");
    textarea.value = "";
    await carregarTicketsAdmin();
  } catch (error) {
    console.error("Erro ao enviar resposta:", error);
    mostrarMensagem("Erro ao enviar resposta. Tente novamente.", "error");
  }
}

async function handleClearAllTickets() {
    const confirmado = await confirmarAcao(
        "ATENÇÃO: Isso irá remover TODOS os tickets e respostas permanentemente. Tem certeza que deseja continuar?"
    );
    if (!confirmado) return;

    try {
        const response = await fetch("../../backend/php/suporte.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                acao: "limpar_tickets",
            }),
            credentials: "include",
        });

        const result = await handleResponse(response);
        if (result.success) {
            mostrarMensagem("Todos os tickets foram removidos com sucesso!", "success");
            await carregarTicketsAdmin();
        }
    } catch (error) {
        console.error("Erro ao limpar tickets:", error);
        mostrarMensagem(
            error.message || "Erro ao limpar tickets. Tente novamente.",
            "error"
        );
    }
}

async function handleCloseTicket(e) {
  const ticketId = e.target.dataset.ticketId;

  const confirmado = await confirmarAcao(
    "Tem certeza que deseja fechar este ticket? Esta ação não pode ser desfeita."
  );
  if (!confirmado) return;

  try {
    const response = await fetch("../../backend/php/suporte.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        acao: "fechar_ticket",
        id_ticket: ticketId,
      }),
      credentials: "include",
    });

    const result = await handleResponse(response);
    if (result.success) {
      mostrarMensagem("Ticket fechado com sucesso!", "success");
      await carregarTicketsAdmin();
    }
  } catch (error) {
    console.error("Erro ao fechar ticket:", error);
    mostrarMensagem(
      error.message || "Erro ao fechar ticket. Tente novamente.",
      "error"
    );
  }
}

document.getElementById("limpar-tickets-btn")?.addEventListener("click", handleClearAllTickets);