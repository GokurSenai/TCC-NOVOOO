document.getElementById('telefoneCadastro').addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length <= 2) {
        e.target.value = `(${value}`;
    } else if (value.length <= 6) {
        e.target.value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else {
        e.target.value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7, 11)}`;
    }
});

document.getElementById('nomeCadastro').addEventListener('input', function() {
    this.value = this.value.slice(0, 100);
});

document.getElementById('emailCadastro').addEventListener('input', function() {
    this.value = this.value.slice(0, 100);
});