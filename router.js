const express = require('express');
const router = express.Router();

const TIMEOUT_MS = 5000;

router.get('/cep/:cep', async (req, res) => {
  // Remove o hífen e espaços
  const cep = req.params.cep.replace(/-/g, '').trim();

  // Valida: exatamente 8 dígitos
  if (!/^\d{8}$/.test(cep)) {
    return res.status(400).json({
      erro: 'CEP inválido. Informe exatamente 8 dígitos numéricos.'
    });
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });

    if (!response.ok) {
      return res.status(502).json({
        erro: 'O serviço ViaCEP retornou um erro. Tente novamente mais tarde.'
      });
    }

    const data = await response.json();

    // A ViaCEP responde 200 com { "erro": true } quando o CEP não existe
    if (data.erro) {
      return res.status(404).json({ erro: 'CEP não encontrado.' });
    }

    // Retorna apenas as informações relevantes
    return res.status(200).json({
      cep: data.cep,
      logradouro: data.logradouro,
      bairro: data.bairro,
      cidade: data.localidade,
      estado: data.uf
    });
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      return res.status(504).json({
        erro: 'Tempo limite excedido ao consultar o ViaCEP (5 segundos).'
      });
    }
    return res.status(502).json({
      erro: 'Falha na conexão com o serviço de CEP.'
    });
  }
});

module.exports = router;
