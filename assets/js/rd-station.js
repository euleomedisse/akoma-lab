/* Akoma · envio de conversões ao RD Station Marketing (API 1.3, token público).
   Um só lugar pra todos os formulários do site e das LPs dos e-books.
   Depende de RD_CONVERSIONS_URL e RD_PUBLIC_TOKEN, definidos em assets/js/config.js.
   Não bloqueia o fluxo do formulário: se o RD falhar, o visitante segue normalmente. */
(function (root) {
  'use strict';

  var UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

  function semAcento(txt) {
    return String(txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function slug(txt) {
    return semAcento(txt).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  /* Lê as UTMs da URL e guarda na sessão, pra não perder se a pessoa navegar antes de enviar. */
  function lerUtms() {
    var out = {};
    var params = null;
    try { params = new URLSearchParams(window.location.search); } catch (e) {}
    UTMS.forEach(function (nome) {
      var valor = '';
      try {
        if (params && params.get(nome)) {
          valor = params.get(nome);
          sessionStorage.setItem('akoma_' + nome, valor);
        } else {
          valor = sessionStorage.getItem('akoma_' + nome) || '';
        }
      } catch (e) {}
      out[nome] = String(valor).trim();
    });
    return out;
  }

  /* dados: { identificador, email, nome, empresa, celular, mensagem, tags: [] } */
  function montar(dados) {
    var utms = lerUtms();
    var tags = [dados.identificador];
    (dados.tags || []).forEach(function (t) { if (t) tags.push(t); });
    if (utms.utm_content) tags.push('utm-content-' + slug(utms.utm_content));

    var corpo = {
      token_rdstation: RD_PUBLIC_TOKEN,
      identificador: dados.identificador,
      email: String(dados.email || '').trim().toLowerCase(),
      nome: String(dados.nome || '').trim(),
      tags: tags
    };
    if (dados.empresa) corpo.empresa = String(dados.empresa).trim();
    if (dados.celular) corpo.celular = String(dados.celular).trim();
    if (dados.mensagem) corpo.mensagem = String(dados.mensagem).trim();
    if (utms.utm_source) corpo.traffic_source = utms.utm_source;
    if (utms.utm_medium) corpo.traffic_medium = utms.utm_medium;
    if (utms.utm_campaign) corpo.traffic_campaign = utms.utm_campaign;
    if (utms.utm_term) corpo.traffic_value = utms.utm_term;
    return corpo;
  }

  function enviar(dados) {
    var chave = (typeof RD_PUBLIC_TOKEN === 'string') ? RD_PUBLIC_TOKEN.trim() : '';
    if (!chave) {
      console.warn('[Akoma] RD_PUBLIC_TOKEN vazio em assets/js/config.js: lead não enviado ao RD Station.');
      return Promise.resolve(null);
    }
    try {
      return fetch(RD_CONVERSIONS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(montar(dados)),
        keepalive: true
      }).then(function (r) {
        return r.text().then(function (txt) {
          if (r.ok) console.info('[Akoma] Lead enviado ao RD Station (HTTP ' + r.status + ').', txt);
          else console.error('[Akoma] RD Station recusou o lead (HTTP ' + r.status + ').', txt);
          return { status: r.status, body: txt };
        });
      }).catch(function (err) {
        console.error('[Akoma] Falha de rede ao enviar o lead ao RD Station.', err);
        return null;
      });
    } catch (err) {
      console.error('[Akoma] Falha ao enviar o lead ao RD Station.', err);
      return Promise.resolve(null);
    }
  }

  root.AkomaRD = { enviar: enviar, slug: slug };
})(window);
