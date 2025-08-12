document.addEventListener("DOMContentLoaded", () => {
  //Inicia o init
  init();

  // Inicia os event listeners
  iniciarEvenListeners();
});

async function init() {
  const isAuthenticated = await checkAuth();

  if (isAuthenticated) {
    loadProfile();
  } else {
    loadProfile();
  }

  window.addEventListener("userLoggedOut", function () {
    loadProfile();
  });

  if (typeof exibirCarrinho == "function") {
    exibirCarrinho();
  }
  if (pages) {
    if (typeof userProfileThing == "function") {
      if (!STATE.currentUser) {
        window.location.href = pages.loginpage;
      }
      userProfileThing();
    }
    if (window.location.href == pages.carrinhopage) {
      if (!STATE.currentUser) {
        window.location.href = pages.loginpage;
      }
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.querySelector(".toggle-menu-btn")) {
    const toggleMenuBtn = document.querySelector(".toggle-menu-btn");
    const menuHamburguer = document.querySelector(".menu-hamburguer");

    // Alterna a visibilidade do menu ao clicar no botão
    toggleMenuBtn.addEventListener("click", () => {
      menuHamburguer.classList.toggle("active");
    });
  }
});

function iniciarEvenListeners() {
  if (DOM.logar) {
    DOM.logar.addEventListener("click", handleLoginSubmit);
  }
  if (DOM.submitRegister){
    DOM.submitRegister.addEventListener("click",handleCadastroSubmit)
  }
  if (DOM.logOutBtn) {
    DOM.logOutBtn.addEventListener("click", logout);
  }
}
