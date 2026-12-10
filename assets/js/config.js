
/* URL /exec do Google Apps Script da planilha "Leads Akoma".
   Preencha quando o script for publicado. Vazia = nada é enviado (só aviso no console). */
const LEADS_ENDPOINT = "";

/* RD Station Marketing: envio de conversão com o token PÚBLICO da conta
   (feito para uso no front-end, aparece no código da página por definição).
   É o mesmo método e o mesmo token da LP do e-book Tendências 2027
   (repositório akoma-lab-lps). Endpoint da API 1.3:
   POST https://www.rdstation.com.br/api/1.3/conversions
   { "token_rdstation": "...", "identificador": "...", "email": "...", "nome": "...", "tags": [...] }
   Cada formulário usa o seu identificador (ebook-crm, ebook-trafego, ebook-ia, site-contato).
   Com RD_PUBLIC_TOKEN vazio, o envio ao RD fica desligado. O envio em si está em assets/js/rd-station.js. */
const RD_CONVERSIONS_URL = "https://www.rdstation.com.br/api/1.3/conversions";
const RD_PUBLIC_TOKEN = "e30cc2e62a8e8f9d78e00236b08cc9c5";
