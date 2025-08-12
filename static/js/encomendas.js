document.addEventListener("DOMContentLoaded", () => {
    checkAuth().then(isAuthenticated => {
        if (!isAuthenticated) {
            confirmarAcao("É necessário estar logado para acessar a página!")
                .then(confirmado => {
                    if (confirmado) {
                        window.location.href = pages.loginpage;
                    }
                });
            return;
        }
        
        initEncomendaForm();
    });
});

function initEncomendaForm() {
    const form = document.getElementById("encomendaForm");
    const cancelBtn = document.getElementById("cancelBtn");
    
    // Submit do formulário
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const titulo = document.getElementById("titulo").value.trim();
        const descricao = document.getElementById("descricao").value.trim();
        
        if (!titulo || !descricao) {
            await mostrarMensagem("Preencha todos os campos obrigatórios");
            return;
        }
        
        try {
            const response = await fetch("../../backend/php/encomenda.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    titulo: escapeHtml(titulo),
                    descricao: escapeHtml(descricao)
                })
            });
            
            const data = await handleResponse(response);
            
            if (data.success) {
                await mostrarMensagem("Encomenda registrada com sucesso!");
                window.location.href = pages.home; // Redireciona após sucesso
            }
        } catch (error) {
            console.error("Erro ao enviar encomenda:", error);
            await mostrarMensagem(error.message || "Erro ao registrar encomenda");
        }
    });
    
    // Botão cancelar
    cancelBtn.addEventListener("click", () => {
        if (confirmarAcao("Deseja cancelar esta encomenda? Os dados preenchidos serão perdidos.")) {
            window.location.href = pages.home;
        }
    });
}

// Adiciona ao objeto pages (se já existir)
if (typeof pages === 'object') {
    pages.encomendapage = "../pages/encomenda.html";
}