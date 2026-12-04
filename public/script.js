const inputCep = document.getElementById('cep');
const btn = document.getElementById('btnConsultar');
const mensagem = document.getElementById('mensagem');
const resultado = document.getElementById('resultado');

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `visivel ${tipo}`;
}

function limparMensagem() {
  mensagem.textContent = '';
  mensagem.className = '';
}

// Máscara: formata como 00000-000 enquanto o usuário digita
inputCep.addEventListener('input', () => {
  let v = inputCep.value.replace(/\D/g, '').slice(0, 8);
  if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5);
  inputCep.value = v;
});

async function consultarCep() {
  const cep = inputCep.value.trim();

  resultado.hidden = true;
  limparMensagem();

  if (cep === '') {
    mostrarMensagem('Digite um CEP para consultar.', 'erro');
    inputCep.focus();
    return;
  }

  btn.disabled = true;
  btn.classList.add('carregando');
  mostrarMensagem('Carregando...', 'info');

  try {
    const response = await fetch(`/api/cep/${encodeURIComponent(cep)}`);
    const data = await response.json();

    if (!response.ok) {
      mostrarMensagem(data.erro || 'Erro ao consultar o CEP.', 'erro');
      return;
    }

    document.getElementById('logradouro').textContent = data.logradouro || '-';
    document.getElementById('bairro').textContent = data.bairro || '-';
    document.getElementById('cidade').textContent = data.cidade;
    document.getElementById('estado').textContent = data.estado;

    resultado.hidden = false;
    mostrarMensagem('Endereço encontrado', 'sucesso');
  } catch (error) {
    mostrarMensagem('Não foi possível conectar ao servidor.', 'erro');
  } finally {
    btn.disabled = false;
    btn.classList.remove('carregando');
  }
}

btn.addEventListener('click', consultarCep);
inputCep.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') consultarCep();
});
