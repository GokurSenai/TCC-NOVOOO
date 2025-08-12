function userProfileThing() {
  fetch("../../backend/php/auth.php", {
    method: "GET",
    credentials: "include",
  })
    .then(handleResponse)
    .then(function (data) {
      if (data.logado) {
        const user = data.usuario;

        if (DOM.profileName) {
          DOM.profileName.textContent = user.nome;
        }



        const emailEl = document.getElementById("profile-email");
        const telefoneEl = document.getElementById("profile-number");
        const perfilEl = document.getElementById("profile-perfil");
        const criadoEl = document.getElementById("profile-created");
        const profilePhoto = document.getElementById("profile-photo");

        if (emailEl) emailEl.textContent = `📧 ${user.email}`;
        if (telefoneEl) telefoneEl.textContent = `📱 ${formatPhone(user.telefone)}`;
        if (perfilEl) perfilEl.textContent = `👤 ${user.perfil}`;
        if (criadoEl && user.created_at)
          criadoEl.textContent = `🗓️ Membro desde: ${formatDate(
            user.created_at
          )}`;

        if (profilePhoto && user.foto_perfil) {
          const testeImagem = new Image();
          testeImagem.onload = () => {
            profilePhoto.src = `../static/images/pfp/${escapeHtml(user.foto_perfil)}`;
          };
          testeImagem.onerror = () => {
            profilePhoto.src = "../static/images/pfp/default-profile.jpg";
          };
          testeImagem.src = `../static/images/pfp/${escapeHtml(user.foto_perfil)}`;
        } else if (profilePhoto) {
          profilePhoto.src = "../static/images/pfp/default-profile.jpg";
        }

        if (user.perfil === 'admin') {
          addAdminButtons();
        }
      } else {
        console.warn("Usuário não logado.");
      }
    })
    .catch((err) => console.error("Erro ao carregar perfil:", err));
}

function addAdminButtons() {
  const buttonsContainer = document.querySelector('.hero-content .col-md-8');
  
  if (!buttonsContainer) return;

  // Cria container para botões de admin
  const adminButtonsDiv = document.createElement('div');
  adminButtonsDiv.className = 'admin-buttons mt-4';
  
  // Título da seção de admin
  const adminTitle = document.createElement('h2');
  adminTitle.className = 'admin-section-title';
  adminTitle.textContent = 'Painel Administrativo';
  adminButtonsDiv.appendChild(adminTitle);

  // Botão de Gerenciar Encomendas
  const manageOrdersBtn = document.createElement('a');
  manageOrdersBtn.href = './adminEncomendas.html';
  manageOrdersBtn.className = 'btn btn-action btn-admin';
  manageOrdersBtn.innerHTML = '📋 Gerenciar Encomendas';
  adminButtonsDiv.appendChild(manageOrdersBtn);

   // Botão de Gerenciar Tickets
  const manageTickets = document.createElement('a');
  manageTickets.href = './adminSupport.html';
  manageTickets.className = 'btn btn-action btn-admin';
  manageTickets.innerHTML = '✉ Gerenciar Tickets';
  adminButtonsDiv.appendChild(manageTickets);

  // Botão de Gerenciar Usuários
  const manageUsersBtn = document.createElement('a');
  manageUsersBtn.href = './adminUsuarios.html';
  manageUsersBtn.className = 'btn btn-action btn-admin';
  manageUsersBtn.innerHTML = '👥 Gerenciar Usuários';
  adminButtonsDiv.appendChild(manageUsersBtn);

  // Botão de Estatísticas
  const statsBtn = document.createElement('a');
  statsBtn.href = './adminEstatisticas.html';
  statsBtn.className = 'btn btn-action btn-admin';
  statsBtn.innerHTML = '📊 Visualizar Estatísticas';
  adminButtonsDiv.appendChild(statsBtn);

  // Adiciona ao DOM
  buttonsContainer.appendChild(adminButtonsDiv);
}