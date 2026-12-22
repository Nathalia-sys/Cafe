const $ = id => document.getElementById(id);
const HORARIOS = ['08:00','10:00','12:00','14:00','16:00','18:00'];
let escolhido = '14:00';
const horario = () => escolhido;
const iso = d => d.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const hoje = iso(new Date());
$('data').min = $('data').value = hoje;
const chip = (valor, texto, ativo) => `<button type="button" class="chip" data-v="${valor}" aria-pressed="${ativo}">${texto}</button>`;
const marcar = (id, valor) => $(id).querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.v === valor));
function aoTocar(id, fazer) {
  $(id).onclick = e => {
    const c = e.target.closest('.chip');
    if (c) { marcar(id, c.dataset.v); fazer(c.dataset.v); }
  };
}

let [ano, mes] = hoje.split('-').map(Number);
function calendario() {
  const primeiro = new Date(Date.UTC(ano, mes - 1, 1));
  $('mes').textContent = primeiro.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const total = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  $('dias').innerHTML = '<span></span>'.repeat(primeiro.getUTCDay()) + Array.from({ length: total }, (_, n) => {
    const d = `${ano}-${String(mes).padStart(2, '0')}-${String(n + 1).padStart(2, '0')}`;
    const botao = chip(d, n + 1, d === $('data').value);
    return d < hoje ? botao.replace('<button', '<button disabled') : botao;
  }).join('');
}
function mudarMes(passo) {
  const d = new Date(Date.UTC(ano, mes - 1 + passo, 1));
  ano = d.getUTCFullYear(); mes = d.getUTCMonth() + 1;
  calendario();
}
$('mesAnt').onclick = () => mudarMes(-1);
$('mesProx').onclick = () => mudarMes(1);
calendario();
$('horarios').innerHTML = HORARIOS.map(h => chip(h, h, h === escolhido)).join('');
aoTocar('dias', v => { $('data').value = v; atualizarStatus(); });
aoTocar('horarios', v => { escolhido = v; atualizarStatus(); });

const CARDAPIO = {
  'Cafés': ['☕', ['Espresso|Curto e encorpado|6', 'Cappuccino|Com canela|12', 'Latte de caramelo|Cremoso|14', 'Mocha|Café e chocolate|15', 'Café gelado|Com leite e gelo|13']],
  'Bolos': ['🍰', ['Cenoura|Cobertura de chocolate|12', 'Chocolate|Massa molhadinha|14', 'Red velvet|Creme de baunilha|16', 'Limão|Com raspas|12', 'Fubá|Receita de fazenda|10', 'Coco|Bem úmido|12', 'Churros|Canela e açúcar|15']],
  'Recheios': ['🍫', ['Brigadeiro|Para o seu bolo|4', 'Doce de leite|Para o seu bolo|4', 'Ninho|Para o seu bolo|5', 'Morango|Geleia da casa|5', 'Maracujá|Mousse leve|4', 'Nozes|Creme crocante|6']],
  'Salgados': ['🥐', ['Pão de queijo|Porção com 6|12', 'Croissant|Presunto e queijo|16', 'Quiche|Alho-poró|17']]
};
// Foto opcional em img/<nome>.jpg; sem ela, aparece o ícone.
const arquivo = nome => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replaceAll(' ', '-');
const foto = (nome, icone) => `<i aria-hidden="true">${icone}<img src="img/${arquivo(nome)}.jpg" alt="" onerror="this.remove()"></i>`;
const buscar = (categoria, n) => CARDAPIO[categoria][1][n].split('|');
function cartao(categoria, n) {
  const [nome, detalhe, preco] = buscar(categoria, n);
  return `<button type="button" class="item" data-c="${categoria}" data-n="${n}">${foto(nome, CARDAPIO[categoria][0])}<span><b>${nome}</b><small>${detalhe}</small>R$ ${preco},00</span><em aria-hidden="true">+</em></button>`;
}
function mostrarItens(categoria) {
  marcar('categorias', categoria);
  $('itens').innerHTML = CARDAPIO[categoria][1].map((_, n) => `<li>${cartao(categoria, n)}</li>`).join('');
}
function abrir(e) {
  const item = e.target.closest('.item');
  if (!item) return;
  const { c, n } = item.dataset;
  const [nome, detalhe, preco] = buscar(c, n);
  const tamanhos = c === 'Cafés' ? ['Pequeno', 'Médio', 'Grande'].map((t, i) => `<span>${t}<br>R$ ${Number(preco) + i * 2},00</span>`).join('') : `<span>R$ ${preco},00</span>`;
  $('detalhe').innerHTML = `<form method="dialog">${foto(nome, CARDAPIO[c][0])}<h2>${nome}</h2><p>${detalhe}</p><div class="tamanhos">${tamanhos}</div><button class="btn">Fechar</button></form>`;
  $('detalhe').showModal();
}
$('itens').onclick = $('destaques').onclick = abrir;
$('categorias').innerHTML = Object.keys(CARDAPIO).map((c, n) => chip(c, c, n === 0)).join('');
aoTocar('categorias', mostrarItens);
mostrarItens('Cafés');
$('destaques').innerHTML = [['Cafés', 1], ['Bolos', 2], ['Cafés', 4], ['Salgados', 1]].map(([c, n]) => cartao(c, n)).join('');
$('atalhos').innerHTML = Object.entries(CARDAPIO).map(([c, [icone]]) => `<a href="#cardapio" data-c="${c}"><i>${icone}</i>${c}</a>`).join('');
$('atalhos').onclick = e => { const a = e.target.closest('a'); if (a) mostrarItens(a.dataset.c); };

function navegar() {
  const alvo = $(location.hash.slice(1));
  const tela = alvo?.closest('[data-tela]')?.dataset.tela || 'inicio';
  document.querySelectorAll('[data-tela]').forEach(t => t.hidden = t.dataset.tela !== tela);
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + tela ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (alvo && alvo.dataset.tela !== tela) alvo.scrollIntoView();
  else scrollTo(0, 0);
}
addEventListener('hashchange', navegar);
navegar();

let timer;
function avisar(texto, erro) {
  $('aviso').textContent = texto;
  $('aviso').className = erro ? 'erro' : '';
  $('aviso').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => $('aviso').hidden = true, 6000);
}

// Troque pelo número da cafeteria: 55 + DDD + número, só dígitos.
const WHATSAPP = '';
function whatsapp(texto) {
  if (!WHATSAPP) return avisar('O número de WhatsApp da cafeteria ainda não foi configurado.', true);
  location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}
function atualizarStatus() {}

$('formReserva').onsubmit = e => {
  e.preventDefault();
  if (!$('data').value) return avisar('Escolha um dia.', true);
  whatsapp(`Olá! Quero reservar ${$('quantidade').value} lugar(es) em ${$('data').value.split('-').reverse().join('/')} às ${horario()}. Nome: ${$('nome').value}. Telefone: ${$('telefone').value}.`);
};
$('formCancelar').onsubmit = e => {
  e.preventDefault();
  whatsapp(`Olá! Quero cancelar a reserva de ${$('nomeCancelar').value}, em ${$('quandoCancelar').value}.`);
};

$('data').onchange = () => { marcar('dias', $('data').value); atualizarStatus(); };
atualizarStatus();
