// Função para carregar produtos via fetch, usando handleResponse do globals.js
function loadProdutos() {
  if (!DOM.cardContainer) {
    console.error("Container de cards não encontrado");
    return;
  }

  fetch("../../backend/php/produtos.php", { credentials: "include" })
    .then(handleResponse)
    .then((produtos) => {
      if (!Array.isArray(produtos) || produtos.length === 0) {
        DOM.cardContainer.innerHTML =
          "<h1>Nenhum produto disponível no momento.</h1>";
        return;
      }

      DOM.cardContainer.innerHTML = ""; // limpa container

      produtos.forEach((prod) => {
        const card = document.createElement("div");
        card.className = "card";

        const imgSrc = `../static/images/products/${escapeHtml(prod.imagem_url)}`
          ? `../static/images/products/${escapeHtml(prod.imagem_url)}`
          : "../static/images/products/default.png";
        const badgeHtml =
          parseFloat(prod.preco) > 30
            ? `<span class="badge">Promoção!</span>`
            : `<span class="badge">Especial</span>`;

        card.innerHTML = `
        <img src="${imgSrc}" alt="${escapeHtml(
          prod.nome
        )}" onerror="this.onerror=null;this.src='../static/images/products/default.png';" />
        <div class="card-content">
            <span class="card-category">Template</span>
            <div class="card-title">${escapeHtml(prod.nome)}</div>
            <p class="card-description">${escapeHtml(prod.descricao || "")}</p>
            ${badgeHtml}
            <p class="card-price">Preço:</p>
            <h3 class="card-value">R$ ${parseFloat(prod.preco).toFixed(2)}</h3>
            <button type="button" 
                    class="btn btn-primary btn-buy"
                    data-id="${prod.id}" 
                    data-nome="${escapeHtml(prod.nome)}" 
                    data-preco="${parseFloat(prod.preco)}">
              Adicionar ao Carrinho
            </button>
            <br>
            <div class="points">
            <img src="../static/images/card.webp" alt="Pontos" />
            <span>Descontos de 20% em preços acima de: <b>50R$</b></span>
            </div>
        </div>
        `;

        const btn = card.querySelector(".btn-buy");
        btn.addEventListener("click", () => {
          const id = parseInt(btn.dataset.id);
          const nome = btn.dataset.nome;
          const preco = parseFloat(btn.dataset.preco);
          adicionarAoCarrinho(id, nome, preco);
        });

        DOM.cardContainer.appendChild(card);
      });
    })
    .catch((err) => {
      DOM.cardContainer.innerHTML = `<p>Erro ao carregar produtos: ${escapeHtml(
        err.message
      )}</p>`;
    });
}

// Quando o DOM carregar, inicializa a referência e chama loadProdutos
document.addEventListener("DOMContentLoaded", () => {
  loadProdutos();
});
