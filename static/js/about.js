var contents = null;

function showContent(tab) {
  // Ocultar todas as seções de conteúdo
  contents.forEach((content) => content.classList.remove("active"));

  // Mostrar a seção selecionada
  document.getElementById(tab).classList.add("active");

  // Atualizar abas ativas
  const tabs = document.querySelectorAll(".about-tab");
  tabs.forEach((tab) => tab.classList.remove("active"));
  event.target.classList.add("active");
};

document.addEventListener("DOMContentLoaded", function () {
  contents = document.querySelectorAll(".about-content");
});
