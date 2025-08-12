document.addEventListener("DOMContentLoaded", async () => {
  try {
    const autorizado = await checkAuth();

    if (
      !autorizado ||
      !["admin", "funcionario"].includes(STATE.currentUser.perfil)
    ) {
      window.location.href = "../../index.html";
      return;
    }
    
    if (page === 'adminEncomendas'){
        carregarEncomendas();
        carregarLogs();
    }
  } catch (err) {
    console.error("Erro ao verificar autenticação:", err);
    alert("Erro na autenticação.");
    window.location.href = "../../index.html";
  }
});

// Carrega todas as encomendas com dados do usuário (exceto senha)
async function carregarEncomendas() {
  try {
      const response = await fetch("../../backend/php/encomendas.php", {
          method: "GET",
          credentials: "include"
      });
      
      const data = await response.json();

      if (!data.success || !Array.isArray(data.encomendas)) {
          throw new Error("Resposta do servidor inválida");
      }

      const tbody = document.getElementById("corpo-tabela-encomendas");
      tbody.innerHTML = "";

      data.encomendas.forEach((encomenda) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
              <td>${encomenda.id}</td>
              <td>${encomenda.usuario_id}</td>
              <td>${encomenda.usuario_nome}</td>
              <td>${encomenda.usuario_email}</td>
              <td>${formatPhone(encomenda.usuario_telefone)}</td>
              <td>${encomenda.titulo}</td>
              <td>${encomenda.descricao}</td>
              <td>
                  <select data-id="${encomenda.id}" class="form-select status-encomenda">
                      ${['pendente', 'aprovado', 'comprado', 'em_desenvolvimento', 'concluido', 'recusado']
                          .map(status => `
                              <option value="${status}" ${status === encomenda.status ? 'selected' : ''}>
                                  ${status}
                              </option>
                          `).join('')}
                  </select>
              </td>
              <td>${new Date(encomenda.data_encomenda).toLocaleDateString()}</td>
              <td>
                  <button class="btn btn-play" onclick="atualizarStatus(${encomenda.id})">
                      Salvar
                  </button>
              </td>
          `;
          tbody.appendChild(tr);
      });

  } catch (err) {
      console.error("Erro ao carregar encomendas:", err);
      mostrarMensagem("Erro ao carregar lista de encomendas", "danger");
  }
}

// Carrega todas as logs de encomendas
async function carregarLogs() {
  try {
      const response = await fetch("../../backend/php/logsEncomendas.php", {
          method: "GET",
          credentials: "include"
      });
      
      const data = await response.json();

      if (!data.success || !Array.isArray(data.logs)) {
          throw new Error("Resposta do servidor inválida");
      }

      const tbody = document.getElementById("corpo-log-encomendas");
      tbody.innerHTML = "";

      data.logs.forEach((logs) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
              <td>${logs.id}</td>
              <td>${logs.usuario_id}</td>
              <td>${logs.usuario_nome}</td>
              <td>${logs.usuario_email}</td>
              <td>${formatPhone(logs.usuario_telefone)}</td>
              <td>${logs.acao}</td>
              <td>${logs.detalhes}</td>
              <td>${new Date(logs.timestamp).toLocaleDateString()}</td>
          `;
          tbody.appendChild(tr);
      });

  } catch (err) {
      console.error("Erro ao carregar logs:", err);
      mostrarMensagem("Erro ao carregar lista de logs", "danger");
  }
}

// Envia o novo status da encomenda para o servidor
async function atualizarStatus(id) {
  try {
      const select = document.querySelector(`select[data-id="${id}"]`);
      if (!select) return;

      const novoStatus = select.value;
      const response = await fetch("../../backend/php/encomendas.php", {
          method: "POST",
          credentials: "include",
          headers: {
              "Content-Type": "application/json",
          },
          body: JSON.stringify({ id, status: novoStatus })
      });

      const data = await response.json();
      
      if (data.success) {
          mostrarMensagem(`Status atualizado para: ${data.newStatus}`, "success");
          // Atualiza apenas a linha modificada (opcional)
          const row = select.closest("tr");
          row.classList.add("table-success");
          setTimeout(() => row.classList.remove("table-success"), 2000);
      } else {
          throw new Error(data.error || "Erro ao atualizar");
      }
  } catch (err) {
      console.error("Erro ao atualizar status:", err);
      mostrarMensagem("Falha ao atualizar status", "danger");
  }
}
