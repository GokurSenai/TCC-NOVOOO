const logoPaths = [
  "./static/images/logo.png",
  "../static/images/logo.png",
  "/static/images/logo.png",
];


const loginOrUserTab =
  STATE.currentUser != null
    ? `
  <a href="${prefix}html/login.html" id="login-button" style="display: none;" class="btn btn-primary btn-play">Login</a>
  <div class="user-tab" style="display: flex; align-items: center;" id="userTab">
    <img id="mainuserpic" src="" alt="Foto do usuário" class="user-photo">
    <a href="${pages.profilepage}" class="user-name" id="user-name">Nome do Usuário</a>
    <a href="${pages.carrinhopage}" id="cart-button" class="cart-icon">
      <!-- Usando o caminho do seu SVG -->
      <img src="${prefix}static/svgs/cart.svg" alt="Carrinho" class="cart-icon-img">
    </a>
  </div>
`
    : `
  <a href="${prefix}html/login.html" id="login-button" style="display: flex;" class="btn btn-primary btn-play">Login</a>
  <div class="user-tab" style="display: none;" id="userTab">
    <img id="mainuserpic" src="" alt="Foto do usuário" class="user-photo">
    <a href="${pages.profilepage}" class="user-name" id="user-name">Nome do Usuário</a>
    <a href="${pages.carrinhopage}" id="cart-button" class="cart-icon">
      <!-- Usando o caminho do seu SVG -->
      <img src="${prefix}static/svgs/cart.svg" alt="Carrinho" class="cart-icon-img">
    </a>
  </div>
`;

const header = document.createElement("header");
header.innerHTML = `
        <div class="loginContent">
            ${loginOrUserTab}
        </div>
        <div class="logo container-fluid d-flex align-items-center justify-content-center p-4">
            <a href="#">
                <img id="site-logo" alt="Logo da Barbearia">
            </a>
        </div>
        <nav class="menu-content">
            <section>
                <hr>
                <ul class="menu-desktop">
                    <li><a href="${pages.home}">Início</a></li>
                    <li><a href="${pages.services}">Serviços</a></li>
                    <li><a href="${pages.produtos}">Produtos</a></li>
                    <li><a href="${pages.orcamentos}">Encomendar</a></li>
                    <li><a href="${pages.about}">Sobre Nós</a></li>
                    <li><a href="${pages.contact}">Contato</a></li>
                </ul>
                <hr>
            </section>
            <button class="toggle-menu-btn" aria-label="Abrir Menu">
                <span class="bar"></span>
                <span class="bar"></span>
                <span class="bar"></span>
            </button>
            <ul class="menu-hamburguer">
                <li><a href="${pages.home}">Início</a></li>
                <li><a href="${pages.services}">Serviços</a></li>
                <li><a href="${pages.produtos}">Produtos</a></li>
                <li><a href="${pages.orcamentos}">Encomendar</a></li>
                <li><a href="${pages.about}">Sobre Nós</a></li>
                <li><a href="${pages.contact}">Contato</a></li>
            </ul>
        </nav>
    `;
document.body.insertBefore(header, document.body.firstChild);
// Cria as setinhas
const leftArrow = document.createElement("button");
leftArrow.className = "bg-arrow left-arrow";
leftArrow.innerHTML = "&#10094;"; // seta ‹

const rightArrow = document.createElement("button");
rightArrow.className = "bg-arrow right-arrow";
rightArrow.innerHTML = "&#10095;"; // seta ›

header.appendChild(leftArrow);
header.appendChild(rightArrow);

const bgFolder = `${prefix}static/images/banners/`; // pasta das imagens
const bgImages = [
  "1.png",
  "2.jpg",
  "3.avif",
  "4.png"
];

let currentBgIndex = 0;
let intervalId;

function updateHeaderBackground() {
  header.style.backgroundImage = `url("${bgFolder}${bgImages[currentBgIndex]}")`;
}

function nextImage() {
  currentBgIndex = (currentBgIndex + 1) % bgImages.length;
  updateHeaderBackground();
  resetAutoSlide();
}

function prevImage() {
  currentBgIndex = (currentBgIndex - 1 + bgImages.length) % bgImages.length;
  updateHeaderBackground();
  resetAutoSlide();
}

function resetAutoSlide() {
  clearInterval(intervalId);
  intervalId = setInterval(nextImage, 6000);
}

// Inicializa
updateHeaderBackground();
intervalId = setInterval(nextImage, 6000);

// Eventos dos botões
leftArrow.addEventListener("click", prevImage);
rightArrow.addEventListener("click", nextImage);

const logoImg = document.getElementById("site-logo");
let index = 0;

function tentaCaminho() {
  if (index >= logoPaths.length) return;

  const testImg = new Image();
  testImg.src = logoPaths[index];
  testImg.onload = () => {
    logoImg.src = logoPaths[index]; // Usa o caminho que funcionou
  };
  testImg.onerror = () => {
    index++;
    tentaCaminho(); // Tenta o próximo
  };
}

document.addEventListener("DOMContentLoaded", () => {
  tentaCaminho();

});