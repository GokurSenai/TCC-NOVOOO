const CodeEnabled = false;

document.getElementById('phone').addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length <= 2) {
        e.target.value = `(${value}`;
    } else if (value.length <= 6) {
        e.target.value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else {
        e.target.value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7, 11)}`;
    }
});

document.getElementById('usuario').addEventListener('input', function() {
    this.value = this.value.slice(0, 100);
});

document.getElementById('email').addEventListener('input', function() {
    this.value = this.value.slice(0, 100);
});

document.getElementById('contactForm').addEventListener('submit', function(event) {
    if (CodeEnabled == false) return;
    event.preventDefault();

    const usuario = document.getElementById('usuario').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const comentario = document.getElementById('comentario').value.trim();

    if (!comentario) {
        alert("Comentário não pode estar vazio.");
        return;
    }

    const formData = { usuario, email, phone, comentario };

    fetch('../../backend/php/form.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(async response => {
        const raw = await response.text();
        try {
            const data = JSON.parse(raw);
            console.log("Resposta JSON:", data);

            if (data.status === 'success') {
                alert('Mensagem enviada com sucesso!');
                document.getElementById('contactForm').reset();
            } else {
                alert(data.message || 'Erro ao enviar a mensagem.');
            }
        } catch (e) {
            console.error("Resposta malformada:", raw);
            alert('Erro inesperado: a resposta do servidor não é válida.');
        }
    })
    .catch(error => {
        console.error("Erro na requisição:", error);
        alert("Erro ao se comunicar com o servidor.");
    });
});
