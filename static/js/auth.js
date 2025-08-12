//Função para checar se logado
function checkAuth(){
    //Requisição GET no codido auth.php
    return fetch("../../backend/php/auth.php",{
        method: "GET",
        credentials: "include",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json"
        },
    })
    .then(handleResponse) // Carrega a resposta
    .then(function(data){
        if (data.logado) {
            STATE.currentUser = data.usuario;
            updateUI(true);
            return true;
        }else{
            STATE.currentUser = null;
            updateUI(false);
            return false;
        }
    }).catch(function(error){
        console.error("Erro ao verificar autenticação ", error);
        return false;
    });
}

// Função para lidar com o cadastro
async function handleCadastroSubmit() {
    const nome = document.getElementById("nomeCadastro").value.trim();
    const email = document.getElementById("emailCadastro").value.trim();
    const telefoneInput = document.getElementById("telefoneCadastro");
    const telefone = telefoneInput.value.replace(/\D/g, '');
    const senha = document.getElementById("senhaCadastro").value;
    const confirmarSenha = document.getElementById("confirmarSenha").value;
    const fotoPerfil = document.getElementById("fotoPerfil").files[0];
    const validTypes = ['image/jpeg', 'image/tiff'];

    // Validações
    if (!nome || !email || !telefone || !senha || !confirmarSenha) {
        mostrarMensagem("Todos os campos são obrigatórios!");
        return;
    }

    if (senha !== confirmarSenha) {
        mostrarMensagem("As senhas não coincidem.");
        return;
    }

    if (telefone.length !== 11) {
        mostrarMensagem("Telefone deve conter 11 dígitos numéricos");
        telefoneInput.focus();
        return;
    }

    if (!validTypes.includes(fotoPerfil.type)) {
        mostrarMensagem("Apenas arquivos JPG e TIFF são permitidos");
        return;
    }
    
    if (fotoPerfil.size > 2 * 1024 * 1024) { // 2MB
        mostrarMensagem("A imagem deve ter no máximo 2MB");
        return;
    }

    // Cria FormData para enviar arquivo
    const formData = new FormData();
    formData.append('acao', 'cadastro');
    formData.append('nome', nome);
    formData.append('email', email);
    formData.append('telefone', telefone);
    formData.append('senha', senha);
    if (fotoPerfil) formData.append('fotoPerfil', fotoPerfil);

    // Envia para o servidor
    fetch("../../backend/php/auth.php", {
        method: "POST",
        body: formData, // Não definir Content-Type quando usar FormData!
        credentials: "include",
    })
    .then(handleResponse)
    .then(data => {
        if (data.success) {
            mostrarMensagem("Conta criada com sucesso! Redirecionando...");
            // Faz login automaticamente após cadastro
            return fetch("../../backend/php/auth.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, senha }),
                credentials: "include"
            });
        } else {
            throw new Error(data.error || "Erro ao criar conta");
        }
    })
    .then(handleResponse)
    .then(data => {
        if (data.success) {
            STATE.currentUser = data.usuario;
            updateUI(true);
            setTimeout(() => {
                window.location.href = "../index.html";
            }, 2000);
        }
    })
    .catch(error => mostrarMensagem(error.message));
}

function handleLoginSubmit(){
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    if (!email || !senha){ // Verifica se os campos não estão vazios
        mostrarMensagemErroLogin("Preencha os campos de E-Mail e Login.");
        return;
    }

    esconderErro();

    fetch("../../backend/php/auth.php",{
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({email,senha}), // credenciais formatadas como json
        credentials: "include",
    })
    .then(handleResponse) // processa a resposta no servidor puxando a função la do globals
    .then((data)=>{
        if (data.success){
            STATE.currentUser = data.usuario; // Atualiza o estado
            loadProfile();
            window.location.href = '../../index.html'
        } else {
            throw new Error(data.error || "Credenciais inválidas");
        }
    })
    .catch((error) => mostrarMensagemErroLogin(error.message));
}

function logout(){
    fetch("../../backend/php/auth.php",{
        method: "DELETE",
        credentials: "include", // inclui cookies na requisição
    })
    .then(handleResponse) // processa no servidor
    .then(function (data){
        if (data.success){
            STATE.currentUser = null;
            //inserir atualização de gui dps
            updateUI(false)
            //notificar
            var event = new Event("userLoggedOut");
            window.dispatchEvent(event);
            //muda a aba
            window.location.href = pages.home
        }
    })
    .catch(function(error){
        console.error("Erro ao fazer logout:",error)
    });
}

function loginModalUpdate(){
    
}

function mostrarMensagemErroLogin(message) {
    mostrarMensagem(message);
}

function esconderErro() {
  DOM.loginError.classList.add("d-none");
}

function updateUI(logState){
    if (!DOM.loginButton) return;
    if (logState === true){
        DOM.loginButton.style = "display: none";
        DOM.userTab.style = "display: flex";
    }else{
        DOM.loginButton.style = "display: flex";
        DOM.userTab.style = "display: none";
    }
}

document.addEventListener("DOMContentLoaded", () => {
  updateUI(STATE.currentUser != null);
});