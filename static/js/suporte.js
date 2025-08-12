document.addEventListener("DOMContentLoaded", async () => {
  try {
    const autorizado = await checkAuth();

    if (page === "suporte") {
      if (!STATE.currentUser) {
        window.location.href = pages.loginpage;
        return;
      }
    }

    await carregarTickets();

    const formTicket = document.getElementById("form-ticket");
    if (formTicket) {
      formTicket.addEventListener("submit", async (e) => {
        e.preventDefault();
        const titulo = document.getElementById("titulo-ticket").value.trim();
        const mensagem = document
          .getElementById("mensagem-ticket")
          .value.trim();

        if (!titulo || !mensagem) {
          mostrarMensagem("Por favor, preencha todos os campos.", "error");
          return;
        }

        try {
          const response = await fetch("../../backend/php/suporte.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              acao: "criar_ticket",
              titulo,
              mensagem,
            }),
            credentials: "include",
          });

          await handleResponse(response);
          mostrarMensagem("Ticket criado com sucesso!", "success");
          document.getElementById("form-ticket").reset();
          await carregarTickets();
        } catch (error) {
          console.error("Erro ao criar ticket:", error);
          mostrarMensagem("Erro ao criar ticket. Tente novamente.", "error");
        }
      });
    }
  } catch (err) {
    console.error("Erro ao verificar autenticação:", err);
    mostrarMensagem("Erro na autenticação. Redirecionando...", "error");
    setTimeout(() => {
      window.location.href = "../../index.html";
    }, 2000);
  }
});

async function carregarTickets() {
  try {
    const response = await fetch("../../backend/php/suporte.php?myTickets", {
      credentials: "include",
    });
    const data = await handleResponse(response);

    const container = document.getElementById("tickets-container");
    if (container) {
      if (!data.tickets || data.tickets.length === 0) {
        container.innerHTML = `
          <div class="no-tickets-message">
            <img src="${prefix}static/images/empty-tickets.svg" alt="Nenhum ticket" class="empty-icon">
            <h3>Nenhum ticket encontrado</h3>
            <p>Você ainda não criou nenhum ticket de suporte.</p>
            <p>Clique no formulário acima para criar seu primeiro ticket.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = data.tickets
        .map(
          (ticket) => `
          <div class="ticket ${ticket.status.toLowerCase()}">
            <div class="ticket-header">
              <h3>${escapeHtml(ticket.titulo)}</h3>
              <span class="status-badge ${ticket.status.toLowerCase()}">${
            ticket.status
          }</span>
            </div>
            <div class="ticket-content">
              <p><strong>Sua mensagem:</strong> ${escapeHtml(
                ticket.mensagem
              )}</p>
              <small>Criado em: ${formatDate(ticket.criado_em)}</small>
            </div>
            
            ${
              ticket.respostas && ticket.respostas.length > 0
                ? `
                <div class="ticket-responses">
                  <h4>Histórico:</h4>
                  ${ticket.respostas
                    .map(
                      (resposta) => `
                    <div class="response response-${resposta.autor_tipo}">
                      <div class="response-header">
                        <span class="response-author">${
                          resposta.autor_tipo === "admin"
                            ? "Administrador"
                            : resposta.autor_tipo === "funcionario"
                            ? "Funcionário"
                            : "Você"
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
                : '<div class="no-responses">Ainda não há respostas para este ticket.</div>'
            }

            ${
              ticket.status !== "fechado"
                ? `
                <form class="form-resposta-usuario" data-ticket-id="${ticket.id}">
                  <textarea required placeholder="Digite sua resposta..." class="form-control"></textarea>
                  <button type="submit" class="btn-primary btn-play">Enviar Resposta</button>
                </form>
              `
                : '<div class="ticket-closed">Este ticket foi fechado e não aceita mais respostas.</div>'
            }
          </div>
        `
        )
        .join("");

      // Adiciona event listeners para os formulários de resposta do usuário
      document.querySelectorAll(".form-resposta-usuario").forEach((form) => {
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const ticketId = form.dataset.ticketId;
          const mensagem = form.querySelector("textarea").value.trim();

          if (!mensagem) {
            mostrarMensagem("Por favor, digite uma mensagem", "error");
            return;
          }

          try {
            const response = await fetch("../../backend/php/suporte.php", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                acao: "responder_usuario",
                id_ticket: ticketId,
                mensagem,
              }),
              credentials: "include",
            });

            await handleResponse(response);
            mostrarMensagem("Resposta enviada com sucesso!", "success");
            form.querySelector("textarea").value = "";
            await carregarTickets();
          } catch (error) {
            console.error("Erro ao enviar resposta:", error);
            mostrarMensagem(
              "Erro ao enviar resposta. Tente novamente.",
              "error"
            );
          }
        });
      });
    }
  } catch (error) {
    console.error("Erro ao carregar tickets:", error);
    mostrarMensagem(
      "Erro ao carregar tickets. " + (error.message || ""),
      "error"
    );

    const container = document.getElementById("tickets-container");
    if (container) {
      container.innerHTML = `
        <div class="error-loading">
          <p>Não foi possível carregar os tickets.</p>
          <button class="retry-btn" onclick="carregarTickets()">Tentar novamente</button>
        </div>
      `;
    }
  }
}
