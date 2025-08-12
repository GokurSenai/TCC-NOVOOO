// Função para buscar itens do carrinho e exibir
async function exibirCarrinho() {
  if (document.querySelector("#cart-items")) {
    //if (!STATE.currentUser) return;
    const container = document.getElementById("cart-items");
    const totalEl = document.getElementById("cart-total");

    try {
      const res = await fetch("../../backend/php/carrinho.php");
      if (!res.ok) throw new Error("Erro ao buscar carrinho");
      const data = await res.json();

      if (!data.itens || data.itens.length === 0) {
        container.innerHTML = "<p>Seu carrinho está vazio.</p>";
        totalEl.style.display = "none";
        return;
      }

      let total = 0;
      container.innerHTML = "";

      data.itens.forEach((item) => {
        // Aplica desconto para preços >= 50
        const precoFinal =
          item.preco >= 50 ? Number(item.preco) * 0.8 : Number(item.preco);
        total += precoFinal;

        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <div>
            <strong>${item.nome}</strong><br>
            <small>${item.descricao || ""}</small>
            <br>
            ${
              item.preco >= 50
                ? '<small class="text-success">(20% off)</small>'
                : ""
            }
            </div>
            <div>R$ ${precoFinal.toFixed(2).replace(".", ",")}</div>
            <button class="btn btn-sm btn-danger" onclick="removerDoCarrinho(${
              item.id
            })">Remover</button>
        `;
        container.appendChild(div);
      });

      totalEl.style.display = "block";
      totalEl.innerText = `Total: R$ ${total.toFixed(2).replace(".", ",")}`;
    } catch (error) {
      container.innerHTML = "<p>Erro ao carregar carrinho.</p>";
      totalEl.style.display = "none";
      console.error(error);
    }
  }
}

// Função para adicionar item ao carrinho
async function adicionarAoCarrinho(id_template) {
  const confirmar = await confirmarAcao(
    "Deseja adicionar este item ao carrinho?"
  );
  if (!confirmar) return;

  try {
    const res = await fetch("../../backend/php/carrinho.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acao: "add", id_template }),
    });
    const data = await res.json();

    if (data.sucesso) {
      await mostrarMensagem(data.msg);
      exibirCarrinho();
    } else {
      await confirmarAcao(
        "Erro: " + (data.erro || "Não foi possível adicionar")
      );
    }
  } catch {
    await confirmarAcao("Erro de rede ao adicionar item");
  }
}

// Função para remover item do carrinho
async function removerDoCarrinho(id_template) {
  const confirmar = await confirmarAcao(
    "Deseja remover este item do carrinho?"
  );
  if (!confirmar) return;

  try {
    const res = await fetch("../../backend/php/carrinho.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acao: "remove", id_template }),
    });

    const data = await res.json();
    if (data.sucesso) {
      await mostrarMensagem("Item removido do seu carrinho com sucesso!");
      exibirCarrinho();
    } else {
      confirmarAcao("Erro: " + (data.erro || "Não foi possível remover"));
    }
  } catch {
    confirmarAcao("Erro de rede ao remover item");
  }
}

// Função para finalizar compra
async function finalizarCompra() {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  try {
    const resCarrinho = await fetch("../../backend/php/carrinho.php");
    if (!resCarrinho.ok) throw new Error("Erro ao buscar carrinho");
    const data = await resCarrinho.json();

    if (!data.itens || data.itens.length === 0) {
      alert("Seu carrinho está vazio.");
      return;
    }

    const res = await fetch("../../backend/php/carrinho.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acao: "finalizar", itens: data.itens }),
    });

    const dataFinalizar = await res.json();

    if (dataFinalizar.sucesso) {
      alert("Compra realizada com sucesso! Pedido #" + dataFinalizar.pedido_id);
      exibirCarrinho();
    } else {
      alert("Erro: " + (dataFinalizar.erro || "Tente novamente."));
    }
  } catch (e) {
    alert("Erro ao finalizar compra.");
    console.error(e);
  }
}