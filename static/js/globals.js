const currentPath = window.location.pathname;
const isInHtml = currentPath.includes("/html/");

const prefix = isInHtml ? "../" : "./";
const page = window.location.pathname.split("/").pop().replace(".html", "");

const pages = {
  home: `${prefix}index.html`,
  services: `${prefix}html/services.html`,
  produtos: `${prefix}html/produtos.html`,
  orcamentos: `${prefix}html/encomenda.html`,
  about: `${prefix}html/about.html`,
  contact: `${prefix}html/contact.html`,
  loginpage: `${prefix}html/login.html`,
  profilepage: `${prefix}html/profile.html`,
  carrinhopage: `${prefix}html/carrinho.html`,
  meuspedidos: `${prefix}html/meus-pedidos.html`,
};

const DOM = {};

// Para armazenar informações gerais
const STATE = {
  currentUser: null,
};

// Função geral para respostas de API
function handleResponse(response) {
  const contentType = response.headers.get("Content-Type");

  if (contentType && contentType.includes("application/json")) {
    return response.json().then((data) => {
      if (!response.ok) {
        throw new Error(data.error || "Erro na requisição");
      }
      return data;
    });
  } else {
    return response.text().then((text) => {
      if (!response.ok) {
        throw new Error(text || "Erro na requisição");
      }
      return {};
    });
  }
}

function escapeHtml(text) {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatPhone(numero) {
  // Remove tudo que não for dígito
  const digitos = numero.replace(/\D/g, "");

  // Valida e formata (DDD + 9 dígitos)
  if (digitos.length === 11) {
    const ddd = digitos.slice(0, 2);
    const parte1 = digitos.slice(2, 7);
    const parte2 = digitos.slice(7);
    return `(${ddd}) ${parte1}-${parte2}`;
  }

  // Formato inválido
  return "Telefone inválido";
}

function formatDate(dateString) {
  // Opções de formatação para o locale pt-BR
  var options = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  // Converte a string para objeto Date e formata
  return new Date(dateString).toLocaleDateString("pt-BR", options);
}

function criarPopupBase() {
  let popup = document.getElementById("popup-confirm");

  if (!popup) {
    popup = document.createElement("div");
    popup.id = "popup-confirm";
    popup.className = "popup-overlay";
    popup.innerHTML = `
      <div class="popup-box">
        <p id="popup-msg" class="popup-message"></p>
        <div id="popup-buttons" class="popup-buttons"></div>
      </div>
    `;
    document.body.appendChild(popup);
  }

  return popup;
}

function confirmarAcao(mensagem) {
  return new Promise((resolve) => {
    const popup = criarPopupBase();
    popup.style.display = "flex";

    const msg = popup.querySelector("#popup-msg");
    const btns = popup.querySelector("#popup-buttons");

    msg.textContent = mensagem;
    btns.innerHTML = "";

    const btnSim = document.createElement("button");
    btnSim.textContent = "Sim";
    btnSim.className = "btn-confirm";

    const btnNao = document.createElement("button");
    btnNao.textContent = "Cancelar";
    btnNao.className = "btn-cancel";

    btnSim.onclick = () => {
      popup.style.display = "none";
      resolve(true);
    };

    btnNao.onclick = () => {
      popup.style.display = "none";
      resolve(false);
    };

    btns.appendChild(btnSim);
    btns.appendChild(btnNao);
  });
}

function mostrarMensagem(mensagem) {
  return new Promise((resolve) => {
    const popup = criarPopupBase();
    popup.style.display = "flex";

    const msg = popup.querySelector("#popup-msg");
    const btns = popup.querySelector("#popup-buttons");

    msg.textContent = mensagem;
    btns.innerHTML = "";

    const btnOk = document.createElement("button");
    btnOk.textContent = "OK";
    btnOk.className = "btn-ok";

    btnOk.onclick = () => {
      popup.style.display = "none";
      resolve();
    };

    btns.appendChild(btnOk);
  });
}

function loadProfile() {
  if (STATE.currentUser) {
    console.log("Logged in");
    if (DOM.userName) {
      DOM.userName.textContent = STATE.currentUser.nome;
    }
    if (document.getElementById("mainuserpic")) {
      document.getElementById("mainuserpic").src = STATE.currentUser.foto_perfil
        ? `../static/images/pfp/${escapeHtml(STATE.currentUser.foto_perfil)}`
        : "../static/images/pfp/default.png";
    }
  } else {
    console.log("Not logged in");
  }
}

//Inicializa os elementos DOMContentLoader
document.addEventListener("DOMContentLoaded", function () {
  DOM.loginButton = document.getElementById("login-button");
  DOM.userTab = document.getElementById("userTab");
  DOM.userName = document.getElementById("user-name");
  DOM.logar = document.getElementById("submit-login");
  DOM.loginError = document.getElementById("login-error");
  DOM.logOutBtn = document.getElementById("logout-btn");
  DOM.profileName = document.getElementById("profile-name");
  DOM.cardContainer = document.getElementById("card-container");
  DOM.profileName = document.getElementById("profile-name");
  DOM.profileEmail = document.getElementById("profile-email");
  DOM.profileNumber = document.getElementById("profile-number");
  DOM.profileCreated = document.getElementById("profile-created");
  DOM.cartItems = document.getElementById("cart-items");
  DOM.mainUserPic = document.getElementById("mainuserpic");
  DOM.submitRegister = document.getElementById("submit-cadastro");
});

// if (!STATE.currentUser) {
//window.location.href = pages.loginpage
//}
