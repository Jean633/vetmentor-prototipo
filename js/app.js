import * as D from './dados.js';
import { GUIAS } from './guias.js';
import { somarDias, diasEntre, textoPrazo, idade, proximosCuidados, situacaoVacina, filtrarPosts, responderDuvida, gradeMes, linkDoItem, telaDeCima, caminhoAte } from './logica.js';

// Telas copiadas do Lovable da Lara ("Pet Pal Health", 12/12/2026); o que é nosso está em
// pendentes/parceria-app-12-12/vet-melhorias-propostas.md.

// ---------- estado (localStorage, só neste aparelho) ----------
const CHAVE = 'vetmentor-v2';
const hoje = () => new Date();
const iso = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const emDias = n => iso(somarDias(hoje(), n));
const agora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

function estadoInicial() {
  return {
    entrou: false,
    animais: D.ANIMAIS_EXEMPLO.map(a => ({ ...a, nascimento: emDias(a.nascimento), vacinas: a.vacinas.map(v => ({ ...v, aplicada: emDias(v.aplicada), proxima: emDias(v.proxima) })) })),
    cuidados: D.CUIDADOS_EXEMPLO.map(c => ({ id: c.id, animal: c.animal, tipo: c.tipo, data: emDias(c.dia), feito: false })),
    posts: D.POSTS_EXEMPLO.map(p => ({ cidade: 'Uberlândia', uf: 'MG', ...p, data: emDias(-p.dias) })),
    curtidos: {}, carteiras: {}, conversa: [], letra: 'normal', cidade: '', uf: 'MG', filtro: 'todos',
    mensagens: Object.fromEntries(D.CONVERSAS_EXEMPLO.map(c => [c.id, c.msgs.map(m => ({ ...m }))])),
  };
}
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[\w-]{1,40}$/; // ids vão para href e data-*: só letras, números, _ e -
const dataOk = s => typeof s === 'string' && ISO.test(s) && iso(deIso(s)) === s; // string e data que existe
const idOk = s => typeof s === 'string' && ID.test(s);
const especieOk = s => D.ESPECIES.some(e => e.id === s);
const txt = x => typeof x === 'string' && x.trim() !== '';
// Foto só entra no src se for imagem data: de verdade (dado adulterado no localStorage não vira código).
const fotoSegura = s => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : null;
const ROTULO_TIPO = { perdido: 'Perdido', encontrado: 'Encontrado', adocao: 'Procurando lar' };
const LETRAS = [['normal', 'Normal'], ['grande', 'Grande'], ['maior', 'Maior']];
// Cada registro é conferido campo a campo: registro quebrado sai, a tela não cai.
const VALIDOS = {
  animais: a => a && idOk(a.id) && txt(a.nome) && especieOk(a.especie) && dataOk(a.nascimento) && Array.isArray(a.vacinas)
    && (a.raca = typeof a.raca === 'string' ? a.raca : '', a.peso = typeof a.peso === 'string' ? a.peso : '', true)
    && (a.foto = typeof a.foto === 'string' && /^[\w-]+$/.test(a.foto) ? a.foto : null, true)
    && (a.vacinas = a.vacinas.filter(v => v && txt(v.nome) && dataOk(v.aplicada) && dataOk(v.proxima)), true),
  cuidados: c => c && idOk(c.id) && idOk(c.animal) && txt(c.tipo) && dataOk(c.data),
  posts: p => p && idOk(p.id) && Object.hasOwn(ROTULO_TIPO, p.tipo) && txt(p.titulo) && txt(p.texto) && txt(p.bairro) && txt(p.cidade) && dataOk(p.data) && (p.uf = D.UFS.includes(p.uf) ? p.uf : 'MG', p.especie = especieOk(p.especie) ? p.especie : 'outros', p.autor = txt(p.autor) ? p.autor : 'Tutor', true)
    && Number.isFinite(p.curtidas) && Number.isFinite(p.comentarios) && (p.foto = p.foto && !String(p.foto).startsWith('data:') ? (/^[\w-]+$/.test(p.foto) ? p.foto : null) : fotoSegura(p.foto), true),
  conversa: m => m && (m.de === 'eu' ? txt(m.texto) : m.de === 'app' && (m.tipo === 'emergencia' || txt(m.texto))),
};
function carregar() {
  const base = estadoInicial();
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (!salvo || typeof salvo !== 'object' || Array.isArray(salvo)) return base;
    for (const k of Object.keys(base)) {
      const v = salvo[k];
      if (v == null || Array.isArray(v) !== Array.isArray(base[k]) || typeof v !== typeof base[k]) continue;
      base[k] = VALIDOS[k] ? v.filter(VALIDOS[k]) : v;
    }
    base.carteiras = Object.fromEntries(Object.entries(base.carteiras).filter(([, f]) => fotoSegura(f)));
    if (!LETRAS.some(([id]) => id === base.letra)) base.letra = 'normal';
    if (!D.UFS.includes(base.uf)) base.uf = 'MG';
    if (!D.TIPOS_POST.some(t => t.id === base.filtro)) base.filtro = 'todos';
    for (const [id, l] of Object.entries(base.mensagens)) {
      if (!D.CONVERSAS_EXEMPLO.some(c => c.id === id) || !Array.isArray(l)) delete base.mensagens[id];
      else base.mensagens[id] = l.filter(m => m && ['eu', 'ele'].includes(m.de) && txt(m.texto));
    }
    base.curtidos = Object.fromEntries(Object.entries(base.curtidos).filter(([, v]) => v === true));
  } catch { /* fica com o inicial */ }
  return base;
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); return true; }
  catch { avisar('A memória do celular encheu. Apague a foto de uma carteira para liberar espaço.'); return false; }
}

// ---------- ajudantes ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (nome, cls = '') => `<span class="ic ${cls}" style="--i:url(icons/${nome}.svg)" aria-hidden="true"></span>`;
// Fotos do Unsplash (licença Unsplash). shortcut: carregadas da internet, sem cópia local.
const foto = (id, w, h) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&crop=faces,center&q=70&auto=format`;
const especie = id => D.ESPECIES.find(e => e.id === id) || D.ESPECIES.at(-1);
const animal = id => E.animais.find(a => a.id === id);
const dataCurta = s => deIso(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
function retrato(a, tam) {
  if (a?.foto) return `<img class="retrato" src="${foto(a.foto, tam * 2, tam * 2)}" width="${tam}" height="${tam}" alt="" loading="lazy">`;
  return `<span class="retrato retrato-emoji" style="width:${tam}px;height:${tam}px;font-size:${Math.round(tam * 0.5)}px" aria-hidden="true">${especie(a?.especie).emoji}</span>`;
}
let timerAviso;
function avisar(t) { const el = $('#aviso'); el.textContent = t; el.classList.add('visivel'); clearTimeout(timerAviso); timerAviso = setTimeout(() => el.classList.remove('visivel'), 3200); }
const prazoClasse = d => d < 0 ? 'prazo-atrasado' : d <= 1 ? 'prazo-perto' : '';
const btRedondo = (href, icone, rotulo, extra = '') => `<a class="bt-redondo ${extra}" href="${href}" aria-label="${rotulo}">${ic(icone)}</a>`;
const btBusca = () => btRedondo('#busca', 'search', 'Busca geral');
// Topo de cada tela, como no desenho dela: voltar redondo, título azul-marinho, subtítulo e botões redondos.
const cabeca = (titulo, sub, { voltar = '', direita = btBusca() } = {}) =>
  `<header class="cabeca">${voltar ? `<a class="bt-redondo bt-voltar" href="${voltar}" aria-label="Voltar">${ic('chevron-left')}</a>` : ''}
    <div class="cabeca-txt"><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="cabeca-acoes">${direita}</div></header>`;
const rodape = (t = 'O VetMentor não substitui atendimento veterinário.') => `<p class="rodape-aviso">${t}</p>`;

// ---------- barra de baixo (6 abas, como a dela) ----------
const MENU = [['inicio', 'Início', 'house'], ['animais', 'Meus', 'paw-print'], ['agenda', 'Agenda', 'calendar-days'], ['ia', 'IA', 'message-circle'], ['mensagens', 'Mensagens', 'messages-square'], ['ajustes', 'Ajustes', 'settings']];
const RAIZ = { animal: 'animais', carteira: 'animais', qr: 'inicio', achados: 'inicio', 'publicar-achado': 'inicio', curiosidade: 'inicio', guia: 'inicio', grupo: 'inicio', especie: 'inicio', notificacoes: 'inicio', perfil: 'inicio', busca: '' };
function menu(rota) {
  const raiz = RAIZ[rota] ?? rota;
  $('#menu').innerHTML = MENU.map(([id, nome, icone]) =>
    `<a href="#${id}" class="menu-item" ${raiz === id ? 'aria-current="page"' : ''}><span class="menu-ic">${ic(icone)}</span><span class="menu-txt">${nome}</span></a>`).join('');
}

// ---------- entrada (tela de login dela; no protótipo só "Continuar sem conta" segue) ----------
let termosAbertos = false, abaEntrar = 'entrar';
function telaEntrada() {
  return `<section class="entrada"><img class="logo-lara" src="img/logo-lara.png" width="72" height="72" alt="VetMentor">
    <h1>Bem-vindo de volta</h1><p class="entrada-sub">Organize a saúde dos seus animais e compartilhe informações com segurança.</p>
    <div class="abas" role="group" aria-label="Entrar ou criar conta">${[['entrar', 'Entrar'], ['criar', 'Criar conta']].map(([id, t]) => `<button data-aba="${id}" aria-pressed="${abaEntrar === id}">${t}</button>`).join('')}</div>
    <form id="form-login" class="form-entrada"><label class="sr" for="email">E-mail</label><input id="email" type="email" autocomplete="off" placeholder="E-mail">
      <label class="sr" for="senha">Senha</label><input id="senha" type="password" autocomplete="off" placeholder="Senha (mínimo de 6 caracteres)">
      <button class="btn btn-marinho btn-grande" type="submit">${abaEntrar === 'entrar' ? 'Entrar' : 'Criar conta'}</button></form>
    <button class="btn-texto-cinza" data-acao="sem-login">Esqueci minha senha</button>
    <div class="ou"><span>ou</span></div>
    <div class="entrada-redes"><button class="btn btn-branco" data-acao="sem-login"><span class="g" aria-hidden="true">G</span>Continuar com Google</button><button class="btn btn-marinho" data-acao="sem-login">Continuar com Apple</button></div>
    <button class="btn-texto-cinza btn-sem-conta" data-acao="sem-conta">Continuar sem conta</button></section>
    ${termosAbertos ? `<div class="folha-fundo"><section class="folha" role="dialog" aria-modal="true" aria-labelledby="t-termos"><h2 id="t-termos">Termos de Uso</h2>
      <p>Você concorda que este aplicativo não substitui cuidados veterinários. Seu objetivo é conscientizar sobre cuidados básicos e auxiliar na organização das informações do animal.</p>
      <p>No perfil do tutor, itens públicos podem ser vistos por quem localizar seu apelido. Itens privados só são liberados quando você aceita um pedido de acesso.</p>
      <p>Em qualquer situação de dor intensa, alteração de comportamento, dificuldade respiratória ou emergência, procure imediatamente um médico-veterinário.</p>
      <button class="btn btn-verde btn-grande" data-acao="concordo">${ic('check')}Concordo</button></section></div>` : ''}`;
}

// ---------- início ----------
// Conscientização por espécie em telas (Lara 16/12 16:22): inicial (barrinhas) > grupo (raças) > guia, cada uma com a seta.
const grupoDoItem = item => D.GRUPOS.find(g => g.itens.includes(item));
function telaGrupo(id) {
  const g = D.GRUPOS.find(x => x.id === id);
  if (!g) return cabeca('Conscientização', '', { voltar: '#inicio' }) + '<p class="vazio">Grupo não encontrado.</p>';
  const comGuia = g.itens.some(i => guiaDe(i));
  return cabeca(esc(g.nome), comGuia ? 'Toque para abrir o guia de saúde' : 'Toque para ver os cuidados', { voltar: '#inicio' })
    + `<ul class="lista-busca">${g.itens.map(i => { const gu = GUIAS[guiaDe(i)], img = gu?.inicio.find(b => b.t === 'img');
      return `<li><a class="cartao linha-cartao esp-item" href="${linkDoItem(i, GUIAS)}">${img ? `<img class="esp-item-foto" src="${esc(img.src)}" width="56" height="56" alt="" loading="lazy">` : `<span class="emoji-caixa" aria-hidden="true">${g.emoji}</span>`}
        <span class="linha-txt"><strong>${esc(i)}</strong>${gu?.resumo ? `<small class="esp-item-resumo">${esc(gu.resumo)}</small>` : ''}</span>${ic('chevron-right', 'seta')}</a></li>`; }).join('')}</ul>
    <p class="esp-nota">${D.CARTAO_ESPECIE.nota}</p>${rodape()}`;
}
// Raça ou espécie ainda sem guia (cães e gatos): as dicas do grupo, como no cartão de antes.
function telaEspecie(arg) {
  let nome = ''; try { nome = decodeURIComponent(arg || ''); } catch { /* link quebrado */ }
  const g = grupoDoItem(nome);
  if (!g) return cabeca('Conscientização', '', { voltar: '#inicio' }) + '<p class="vazio">Animal não encontrado.</p>';
  const coelho = nome === 'Coelho'; // fica em Roedores (Lara 14/12), mas tem foto e dicas próprias
  const dicas = D.DICAS[coelho ? 'coelhos' : g.id] || [];
  return cabeca(esc(nome), esc(g.nome), { voltar: `#grupo/${g.id}` })
    + `<section class="esp-cartao"><img src="${foto(coelho ? D.FOTO_COELHO : g.foto, 760, 570)}" alt="" loading="lazy">
      ${dicas.length ? `<ul class="esp-dicas">${dicas.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p>Conteúdo em preparação com os veterinários parceiros.</p>'}
      <p class="esp-nota">${D.CARTAO_ESPECIE.nota}</p></section>${rodape()}`;
}
function telaInicio() {
  return cabeca('VetMentor', 'Cuidado simples para cada animal', { direita: btBusca() + btRedondo('#notificacoes', 'bell', 'Notificações') + btRedondo('#perfil', 'user', 'Perfil do tutor') })
    + `<nav class="atalhos" aria-label="Atalhos">
      <a class="atalho" href="#qr"><span class="atalho-ic">${ic('qr-code')}</span>QR Code</a>
      <a class="atalho" href="#achados"><span class="atalho-ic">${ic('heart-handshake')}</span>Cadê meu dono</a>
      <a class="atalho" href="#animais?novo=1"><span class="atalho-ic">${ic('plus')}</span>Cadastrar animal</a></nav>
    <section class="secao" aria-labelledby="t-pub"><p class="rotulo">${ic('megaphone')}Publicidade</p>
      <div class="secao-linha"><h2 id="t-pub">Novidades da semana</h2><button class="link-verde" data-acao="shopping">Ver shopping</button></div>
      <div class="trilho">${D.ANUNCIOS.map(a => `<article class="anuncio"><img src="${foto(a.foto, 560, 300)}" alt="" loading="lazy">
        <p class="anuncio-cat">${esc(a.loja)} · ${esc(a.categoria)}</p><h3>${esc(a.titulo)}</h3><p>${esc(a.texto)}</p>
        <button class="link-marinho" data-anuncio="${a.id}">${ic('shopping-bag')}Conhecer ofertas${ic('arrow-right')}</button></article>`).join('')}</div></section>
    <section class="secao" aria-labelledby="t-cur"><p class="rotulo">${ic('lightbulb')}Aprendizado semanal</p><h2 id="t-cur">Curiosidades da semana</h2>
      <article class="cartao curiosidade"><img src="${foto(D.CURIOSIDADE.foto, 760, 360)}" alt="" loading="lazy"><p class="anuncio-cat">${D.CURIOSIDADE.rotulo}</p>
        <h3>${esc(D.CURIOSIDADE.titulo)}</h3><p>${esc(D.CURIOSIDADE.texto)}</p><a class="link-verde" href="#curiosidade">Ler curiosidade completa${ic('arrow-right')}</a></article>
      <h3 class="sub-titulo">Semanas anteriores</h3>
      ${D.SEMANAS_ANTERIORES.map(s => `<button class="linha-cartao" data-acao="semana-anterior"><span class="emoji-caixa" aria-hidden="true">${s.emoji}</span><span class="linha-txt"><strong>${esc(s.titulo)}</strong><small>${esc(s.quando)}</small></span>${ic('arrow-right', 'seta-verde')}</button>`).join('')}</section>
    <section class="secao" aria-labelledby="t-esp"><h2 id="t-esp">Conscientização por espécie</h2><p class="secao-sub">Toque no grupo para ver as raças e espécies.</p>
      <ul class="esp-lista">${D.GRUPOS.map(g => `<li class="esp-grupo">
        <a class="esp-bt" href="#grupo/${g.id}"><span aria-hidden="true">${g.emoji}</span><strong>${g.nome}</strong>${ic('chevron-right', 'seta')}</a></li>`).join('')}</ul></section>
    ${rodape('O VetMentor não substitui atendimento veterinário. Em emergências procure imediatamente um médico-veterinário.')}`;
}

// ---------- guia de saúde (textos da Lara em guias/textos, gerados em js/guias.js) ----------
const guiaDe = nome => Object.keys(GUIAS).find(k => GUIAS[k].nome === nome);
const NIVEL = { GRAVE: ['grave', 'Grave'], MODERADO: ['moderado', 'Moderado'], 'ATENÇAO': ['atencao', 'Atenção'], LEVE: ['leve', 'Leve'] };
const ORDEM_NIVEL = Object.keys(NIVEL); // do mais grave ao mais leve
const niveis = l => l.flatMap(b => b.t === 'urg' ? [b.nivel] : niveis(b.blocos || []));
const linkar = s => esc(s).replace(/https?:\/\/[^\s<]*[^\s<.,;:)]/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
const abreFecha = (b, classe) => {
  const n = ORDEM_NIVEL.find(x => niveis(b.blocos).includes(x));
  const ponto = b.t === 'item' && n ? `<span class="g-ponto g-${NIVEL[n][0]}" aria-hidden="true"></span><span class="sr">Urgência ${NIVEL[n][1]}: </span>` : '';
  return `<details class="${classe}"><summary>${ponto}<span class="g-titulo">${esc(b.titulo)}</span>${ic('chevron-down', 'seta')}</summary><div class="g-corpo">${blocosGuia(b.blocos)}</div></details>`;
};
function blocosGuia(lista) {
  let h = '', ul = [];
  const fecha = () => { if (ul.length) { h += `<ul class="g-lista">${ul.join('')}</ul>`; ul = []; } };
  for (const b of lista) {
    if (b.t === 'li') { ul.push(`<li>${linkar(b.x)}</li>`); continue; }
    fecha();
    if (b.t === 'p') h += `<p>${linkar(b.x)}</p>`;
    else if (b.t === 'rot') h += `<p class="g-rot">${esc(b.x)}</p>`;
    else if (b.t === 'resumo') h += `<p class="g-resumo">${esc(b.x)}</p>`;
    else if (b.t === 'h') h += `<h2 class="g-h">${esc(b.x)}</h2>`;
    else if (b.t === 'grupo') h += `<h3 class="g-grupo">${esc(b.x)}</h3>`;
    else if (b.t === 'img') h += `<figure class="g-fig"><img src="${esc(b.src)}" alt="${esc(b.x)}" loading="lazy"><figcaption>${esc(b.x)}<small>${esc(b.credito)}</small></figcaption></figure>`;
    else if (b.t === 'urg') h += `<div class="g-urg g-${NIVEL[b.nivel][0]}"><p class="g-selo">${ic('triangle-alert')}Nível de urgência: <strong>${NIVEL[b.nivel][1]}</strong></p><p>${linkar(b.x)}</p></div>`;
    else if (b.t === 'item') h += abreFecha(b, 'g-item');
    else if (b.t === 'sub') h += abreFecha(b, 'g-sub');
  }
  fecha(); return h;
}
function telaGuia(id) {
  const g = GUIAS[id];
  if (!g) return cabeca('Guia de saúde', '', { voltar: '#inicio' }) + '<p class="vazio">Guia não encontrado.</p>';
  return cabeca('Guia de saúde', esc(g.titulo), { voltar: telaDeCima(`#guia/${id}`, D.GRUPOS, GUIAS) }) // volta à tela do grupo
    + `<aside class="g-aviso" role="note">${ic('triangle-alert')}<div><p class="g-aviso-tit">Nota de aviso</p><p>${esc(g.aviso)}</p></div></aside>
    <section class="cartao g-inicio${/^(cao|gato)-/.test(id) ? ' g-raca' : ''}">${blocosGuia(g.inicio)}</section>
    ${g.secoes.map(s => `<details class="cartao g-secao"><summary><span class="g-titulo">${esc(s.titulo)}</span>${ic('chevron-down', 'seta')}</summary><div class="g-corpo">${blocosGuia(s.blocos)}</div></details>`).join('')}
    ${g.referencias.length ? `<section class="cartao g-refs"><h2>Referências</h2><ul>${g.referencias.map(r => { const m = r.match(/^\[?(\d+)\]?\.?\s+(.*)$/); // "1. ..." ou "[1] ...": o número bate com o "Fontes: [n]" do texto
      return m ? `<li><b>[${m[1]}]</b> ${linkar(m[2])}</li>` : `<li>${linkar(r)}</li>`; }).join('')}</ul></section>` : ''}
    ${rodape('Este guia serve para conscientizar e não substitui o veterinário. Em emergência, procure um médico-veterinário de animais exóticos.')}`;
}

function telaCuriosidade() {
  const c = D.CURIOSIDADE;
  return cabeca('Curiosidade da semana', '', { voltar: '#inicio' }) + `<article class="cartao curiosidade"><img src="${foto(c.foto, 760, 420)}" alt="" loading="lazy">
    <p class="anuncio-cat">${c.rotulo}</p><h2>${esc(c.titulo)}</h2>${c.completo.map(p => `<p>${esc(p)}</p>`).join('')}</article>${rodape()}`;
}

// ---------- meus animais ----------
let novoAnimal = false, especieNova = 'caes';
function telaAnimais(param) {
  const lista = E.animais.length ? `<ul class="lista-animais">${E.animais.map(a => {
      const atras = a.vacinas.filter(x => situacaoVacina(deIso(x.proxima), hoje()).estado === 'atrasada').length;
      return `<li><a class="cartao animal-linha" href="#animal/${a.id}">${retrato(a, 64)}<span class="linha-txt"><strong>${esc(a.nome)}</strong><small>${especie(a.especie).emoji} ${esc(especie(a.especie).um)} · ${idade(deIso(a.nascimento), hoje())}</small>
        ${atras ? `<span class="selo selo-atrasada">${ic('syringe')}${atras === 1 ? '1 vacina atrasada' : `${atras} vacinas atrasadas`}</span>` : a.vacinas.length ? `<span class="selo selo-em-dia">${ic('shield-check')}Vacinas em dia</span>` : ''}</span>${ic('chevron-right', 'seta')}</a></li>`;
    }).join('')}</ul>`
    : `<section class="cartao vazio-cartao"><span class="emoji-grande" aria-hidden="true">🐾</span><h2>Nenhum animal cadastrado</h2><p>Cadastre "Mel", por exemplo, e todo o conteúdo será filtrado para a espécie dela.</p><button class="btn btn-verde" data-acao="novo-animal">Cadastrar animal</button></section>`;
  return cabeca('Meus Animais', 'Cada animal tem seu próprio perfil de saúde', { direita: btBusca() + `<button class="bt-redondo bt-mais" data-acao="novo-animal" aria-label="Cadastrar animal">${ic('plus')}</button>` })
    + lista + (novoAnimal ? folhaNovoAnimal() : '');
}
function folhaNovoAnimal() {
  return `<div class="folha-fundo" data-acao="fechar-folha"><section class="folha" role="dialog" aria-modal="true" aria-labelledby="t-novo">
    <div class="folha-topo"><h2 id="t-novo">Novo animal</h2><button class="bt-x" data-acao="fechar-folha" aria-label="Fechar">${ic('x')}</button></div>
    <form id="form-animal"><label class="rotulo-campo" for="nome-animal">Nome</label><input id="nome-animal" name="nome" maxlength="40" autocomplete="off" placeholder="Ex.: Mel">
      <p class="rotulo-campo" id="t-especie">Espécie</p>
      <div class="grade-especies" role="radiogroup" aria-labelledby="t-especie">${D.ESPECIES.filter(e => !e.foraDoCadastro).map(e => `<button type="button" role="radio" aria-checked="${especieNova === e.id}" data-especie="${e.id}"><span aria-hidden="true">${e.emoji}</span>${e.nome}</button>`).join('')}</div>
      <button class="btn btn-verde btn-grande" type="submit" id="criar-perfil" disabled>Criar perfil</button></form></section></div>`;
}

function telaAnimal(id) {
  const a = animal(id); if (!a) return cabeca('Animal', '', { voltar: '#animais' }) + '<p class="vazio">Animal não encontrado.</p>';
  const cs = proximosCuidados(E.cuidados.filter(c => c.animal === a.id), hoje(), 3);
  const dicas = D.DICAS[a.especie];
  return cabeca(esc(a.nome), `${especie(a.especie).emoji} ${esc(especie(a.especie).um)} · ${idade(deIso(a.nascimento), hoje())}`, { voltar: '#animais' })
    + `<section class="cartao perfil-animal">${retrato(a, 96)}<div><p>${esc(a.raca || 'Raça não informada')}</p>${a.peso ? `<p>${esc(a.peso)}</p>` : ''}</div></section>
    <nav class="atalhos" aria-label="Ações">
      <a class="atalho" href="#carteira/${a.id}"><span class="atalho-ic">${ic('syringe')}</span>Carteira de vacina</a>
      <a class="atalho" href="#qr/${a.id}"><span class="atalho-ic">${ic('qr-code')}</span>QR Code</a>
      <a class="atalho" href="#agenda?animal=${a.id}&novo=1"><span class="atalho-ic">${ic('calendar-days')}</span>Agendar cuidado</a></nav>
    <section class="cartao"><h2 class="titulo-cartao">Vacinas</h2>${a.vacinas.length ? `<ul class="vacinas">${a.vacinas.map(v => { const s = situacaoVacina(deIso(v.proxima), hoje());
      return `<li><div><strong>${esc(v.nome)}</strong><small>Tomou em ${dataCurta(v.aplicada)} · próxima ${dataCurta(v.proxima)}</small></div><span class="selo selo-${s.estado}">${esc(s.texto)}</span></li>`; }).join('')}</ul>`
      : '<p class="vazio">Nenhuma vacina anotada. Fotografe a carteira e anote as datas.</p>'}</section>
    <section class="cartao"><h2 class="titulo-cartao">Próximos cuidados</h2>${cs.length ? `<ul class="lista-cuidados">${cs.map(linhaCuidado).join('')}</ul>` : '<p class="vazio">Nada marcado para este animal.</p>'}</section>
    ${dicas ? `<section class="cartao"><h2 class="titulo-cartao">Para prevenir e observar</h2><ul class="esp-dicas">${dicas.map(d => `<li>${esc(d)}</li>`).join('')}</ul></section>` : ''}${rodape()}`;
}

// ---------- carteira de vacina por foto ----------
function telaCarteira(id) {
  const a = animal(id); if (!a) return cabeca('Carteira de vacina', '', { voltar: '#animais' }) + '<p class="vazio">Animal não encontrado.</p>';
  const ft = fotoSegura(E.carteiras[a.id]);
  return cabeca('Carteira de vacina', `Do ${esc(a.nome)}. A foto fica só neste celular.`, { voltar: `#animal/${a.id}` })
    + `<section class="cartao carteira">${ft ? `<img class="carteira-foto" src="${ft}" alt="Foto da carteira de vacina de ${esc(a.nome)}">` : `<div class="carteira-vazia">${ic('camera')}<p>Nenhuma foto ainda</p></div>`}
      <label class="btn btn-verde btn-grande btn-arquivo">${ic('camera')}${ft ? 'Trocar a foto' : 'Tirar ou escolher foto'}<input type="file" accept="image/*" capture="environment" data-carteira="${esc(a.id)}"></label>
      ${ft ? `<button class="btn btn-cinza" data-apagar-foto="${esc(a.id)}">${ic('trash-2')}Apagar a foto</button>` : ''}</section>
    <section class="cartao"><h2 class="titulo-cartao">Anotar vacina</h2>
      <form id="form-vacina" class="form" data-animal="${a.id}">
        <label>Vacina<input name="nome" required maxlength="50" placeholder="Ex.: Antirrábica" list="vacinas-comuns"></label>
        <datalist id="vacinas-comuns"><option>V10 (polivalente)</option><option>V8 (polivalente)</option><option>V4 (quádrupla felina)</option><option>Antirrábica</option><option>Gripe canina</option></datalist>
        <div class="duas"><label>Tomou em<input name="aplicada" type="date" required max="${iso(hoje())}"></label><label>Próxima dose<input name="proxima" type="date" required></label></div>
        <button class="btn btn-verde" type="submit">${ic('plus')}Anotar vacina</button></form></section>`;
}
function lerFoto(arquivo) {
  // Reduz para no máximo 1200 px antes de guardar: foto de celular inteira não cabe no localStorage.
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => { const k = Math.min(1, 1200 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', 0.78)); };
    img.onerror = () => erro(new Error('foto inválida'));
    img.src = URL.createObjectURL(arquivo);
  });
}

// ---------- QR Code ----------
function telaQr(id) {
  const topo = cabeca('QR Code', 'Um código único para cada animal', { voltar: '#inicio' });
  const a = animal(id) || E.animais[0];
  if (!a) return topo + `<section class="cartao"><p>Cadastre um animal para gerar o QR Code dele.</p><a class="btn btn-verde" href="#animais?novo=1">Cadastrar animal</a></section>${rodape()}`;
  let svg = '<p class="vazio">Não deu para gerar o QR Code.</p>';
  if (window.qrcode) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, 'M');
    q.addData(`VetMentor\n${a.nome} (${especie(a.especie).um})\nTutor: ${D.TUTOR.apelido} (exemplo)\nWhatsApp: (34) 99999-0000 (exemplo)\nSe me achou, avise meu tutor.`);
    q.make();
    svg = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  }
  return topo + `<div class="chips" role="group" aria-label="Escolha o animal">${E.animais.map(x => `<a class="chip" href="#qr/${x.id}" aria-current="${x.id === a.id}">${especie(x.especie).emoji} ${esc(x.nome)}</a>`).join('')}</div>
    <figure class="qr cartao"><div class="qr-svg" role="img" aria-label="QR Code com o contato do tutor de ${esc(a.nome)}">${svg}</div>
      <figcaption>${retrato(a, 44)}<span><strong>${esc(a.nome)}</strong><small>Contato de exemplo no código</small></span></figcaption></figure>
    <p class="secao-sub">Imprima e prenda na coleira. Quem achar o ${esc(a.nome)} aponta a câmera do celular e vê como falar com você.</p>
    <button class="btn btn-verde btn-grande" data-acao="imprimir">${ic('printer')}Imprimir o QR Code</button>${rodape()}`;
}

// ---------- agenda ----------
let mesVisto = null, diaVisto = null, novoCuidado = false;
function linhaCuidado(c) {
  const a = animal(c.animal);
  return `<li class="cuidado">${retrato(a, 44)}<div class="linha-txt"><strong>${esc(c.tipo)}</strong><small>${esc(a?.nome)} · ${dataCurta(c.data)}</small><span class="prazo ${prazoClasse(c.dias)}">${textoPrazo(c.dias)}</span></div>
    <button class="btn btn-mini btn-claro" data-feito="${c.id}">${ic('check')}Feito</button></li>`;
}
function telaAgenda(param) {
  const h = hoje(); mesVisto ??= new Date(h.getFullYear(), h.getMonth(), 1); diaVisto ??= iso(h);
  const ano = mesVisto.getFullYear(), mes = mesVisto.getMonth();
  const porDia = {};
  E.cuidados.filter(c => !c.feito).forEach(c => { const d = deIso(c.data); if (d.getFullYear() === ano && d.getMonth() === mes) (porDia[d.getDate()] ??= []).push(c); });
  const nomeMes = mesVisto.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase());
  const doDia = E.cuidados.filter(c => !c.feito && c.data === diaVisto).map(c => ({ ...c, dias: diasEntre(h, c.data) }));
  const animalPre = param.get('animal') || '';
  return cabeca('Agenda', 'Cuidados programados', { direita: btBusca() + `<button class="bt-redondo bt-mais" data-acao="novo-cuidado" aria-label="Agendar cuidado">${ic('plus')}</button>` })
    + `<section class="cartao calendario"><div class="cal-cabeca"><button class="cal-nav" data-mes="-1" aria-label="Mês anterior">${ic('chevron-left')}</button><h2>${nomeMes}</h2><button class="cal-nav" data-mes="1" aria-label="Próximo mês">${ic('chevron-right')}</button></div>
      <div class="cal-grade">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => `<span class="cal-sem" aria-hidden="true">${d}</span>`).join('')}
      ${gradeMes(ano, mes).flat().map(d => { if (!d) return '<span></span>'; const di = iso(new Date(ano, mes, d));
        return `<button class="cal-dia ${di === iso(h) ? 'cal-hoje' : ''}" data-dia="${di}" aria-pressed="${diaVisto === di}" aria-label="${d}${porDia[d] ? `, ${porDia[d].length} cuidado` : ''}">${d}${porDia[d] ? '<span class="ponto"></span>' : ''}</button>`; }).join('')}</div></section>
    ${doDia.length ? `<ul class="lista-cuidados lista-dia">${doDia.map(linhaCuidado).join('')}</ul>` : '<p class="nada-dia">Nenhum evento neste dia.</p>'}
    ${novoCuidado ? `<div class="folha-fundo" data-acao="fechar-folha"><section class="folha" role="dialog" aria-modal="true" aria-labelledby="t-cuid">
      <div class="folha-topo"><h2 id="t-cuid">Novo cuidado</h2><button class="bt-x" data-acao="fechar-folha" aria-label="Fechar">${ic('x')}</button></div>
      <form id="form-cuidado" class="form">
        <label>Animal<select name="animal">${E.animais.map(a => `<option value="${a.id}" ${a.id === animalPre ? 'selected' : ''}>${especie(a.especie).emoji} ${esc(a.nome)}</option>`).join('')}</select></label>
        <label>Cuidado<select name="tipo">${D.TIPOS_CUIDADO.map(t => `<option>${t}</option>`).join('')}</select></label>
        <label>Data<input name="data" type="date" required min="${iso(h)}" value="${diaVisto >= iso(h) ? diaVisto : iso(somarDias(h, 1))}"></label>
        <button class="btn btn-verde btn-grande" type="submit">Agendar</button></form></section></div>` : ''}`;
}

// ---------- Chat IA (respostas de exemplo; não usa a IA do Lovable dela) ----------
function telaIa() {
  const msgs = E.conversa.map(m => m.de === 'eu' ? `<div class="msg msg-eu">${esc(m.texto)}</div>`
    : m.tipo === 'emergencia' ? `<div class="msg-emergencia" role="alert">${ic('siren')}<div><strong>Procure um veterinário agora.</strong><p>Em envenenamento, convulsão, sangramento, atropelamento ou falta de ar, cada minuto conta. Não dê remédio de gente.</p>
        <button class="btn btn-alerta" data-acao="ligar">${ic('phone')}Ligar agora</button><small>${esc(D.VET_EMERGENCIA.nome)} · ${esc(D.VET_EMERGENCIA.telefone)}</small></div></div>`
    : `<div class="msg">${esc(m.texto)}</div>`).join('');
  return cabeca('Chat IA', 'Somente assuntos veterinários') + `<div class="ia">
    ${msgs ? `<div class="mensagens" id="mensagens">${msgs}</div>` : `<div class="ia-vazio"><img class="logo-lara" src="img/logo-lara.png" width="60" height="60" alt=""><p>Pergunte sobre vacinas, doenças, nutrição, comportamento, exames e cuidados por idade.</p></div>
      <div class="sugestoes">${D.SUGESTOES.map(s => `<button class="sugestao" data-sugestao="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}
    <p class="aviso-amarelo">${ic('triangle-alert')}<span>Estas orientações não substituem atendimento veterinário. Em caso de emergência procure imediatamente um médico-veterinário.</span></p></div>
    <form id="form-duvida" class="campo-fixo"><label class="sr" for="duvida">Sua dúvida</label><input id="duvida" autocomplete="off" maxlength="300" placeholder="Escreva sua dúvida..."><button class="bt-enviar" type="submit" aria-label="Enviar">${ic('send')}</button></form>`;
}
function perguntar(texto) {
  texto = texto.trim(); if (!texto) return;
  E.conversa.push({ de: 'eu', texto });
  const r = responderDuvida(texto, { emergencia: D.PALAVRAS_EMERGENCIA, respostas: D.RESPOSTAS });
  E.conversa.push(r.tipo === 'emergencia' ? { de: 'app', tipo: 'emergencia' }
    : { de: 'app', texto: r.tipo === 'resposta' ? r.texto : 'Essa ainda não tem resposta pronta no protótipo. No app de verdade, a resposta vem revisada pelos veterinários parceiros.' });
  salvar(); render();
  $('#mensagens')?.lastElementChild?.scrollIntoView({ block: 'nearest' });
}

// ---------- busca geral ----------
let termoBusca = '';
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function resultadosBusca(t) {
  const q = semAcento(t.trim()); if (q.length < 2) return '';
  const r = [];
  if (q.startsWith('@')) { if (semAcento(D.TUTOR.apelido) === q) r.push(['#perfil', '👤', D.TUTOR.apelido, 'Perfil do tutor']); }
  else {
    D.GRUPOS.forEach(g => [g.nome, ...g.itens].forEach(i => { if (semAcento(i).includes(q)) r.push([i === g.nome ? `#grupo/${g.id}` : linkDoItem(i, GUIAS), g.emoji, i, `Conscientização · ${g.nome}`]); }));
    E.animais.forEach(a => { if (semAcento(a.nome).includes(q)) r.push([`#animal/${a.id}`, especie(a.especie).emoji, a.nome, 'Meus animais']); });
    D.ANUNCIOS.forEach(a => { if (semAcento(a.loja + ' ' + a.titulo).includes(q)) r.push(['#inicio', '🛍️', `${a.loja}: ${a.titulo}`, 'Publicidade · exemplo']); });
    if (semAcento(D.CURIOSIDADE.titulo + D.CURIOSIDADE.texto).includes(q)) r.push(['#curiosidade', '💡', D.CURIOSIDADE.titulo, 'Curiosidade da semana']);
  }
  return r.length ? `<ul class="lista-busca">${r.slice(0, 12).map(([h, e, t2, s]) => `<li><a class="cartao linha-cartao" href="${esc(h)}"><span class="emoji-caixa" aria-hidden="true">${e}</span><span class="linha-txt"><strong>${esc(t2)}</strong><small>${esc(s)}</small></span>${ic('arrow-right', 'seta-verde')}</a></li>`).join('')}</ul>`
    : '<p class="nada-dia">Nada encontrado com esse nome.</p>';
}
function telaBusca() {
  return cabeca('Busca geral', 'Animais, conteúdos, lojas e perfis', { voltar: '#inicio', direita: '' })
    + `<form id="form-busca" class="busca-linha"><label class="campo-busca">${ic('search')}<span class="sr">Buscar</span><input id="busca" autocomplete="off" placeholder="Ex.: hamster, Petz ou @apelido" value="${esc(termoBusca)}"></label><button class="btn btn-verde" type="submit">Buscar</button></form>
    ${termoBusca ? resultadosBusca(termoBusca) : '<section class="cartao"><p>Pesquise qualquer espécie, conteúdo, loja ou apelido de perfil. A busca de perfis usa o apelido exato.</p></section>'}`;
}

// ---------- mensagens (entre perfis; conversas de exemplo) ----------
function telaMensagens(id) {
  const c = D.CONVERSAS_EXEMPLO.find(x => x.id === id);
  if (id && c) {
    const msgs = E.mensagens[c.id] || [];
    return cabeca(esc(c.com), esc(c.apelido), { voltar: '#mensagens' }) + `<p class="sobre">${ic('heart-handshake')}Sobre: ${esc(c.sobre)}</p>
      <div class="mensagens" id="mensagens">${msgs.map(m => `<div class="msg ${m.de === 'eu' ? 'msg-eu' : ''}">${esc(m.texto)}<small>${esc(m.hora || '')}</small></div>`).join('')}</div>
      <form id="form-msg" class="campo-fixo" data-conversa="${c.id}"><label class="sr" for="msg">Mensagem</label><input id="msg" autocomplete="off" maxlength="300" placeholder="Escreva uma mensagem..."><button class="bt-enviar" type="submit" aria-label="Enviar">${ic('send')}</button></form>`;
  }
  return cabeca('Mensagens', 'Converse com outros perfis', { voltar: '#inicio' }) + `<ul class="lista-busca">${D.CONVERSAS_EXEMPLO.map(x => { const l = E.mensagens[x.id] || [], u = l.at(-1);
    return `<li><a class="cartao linha-cartao" href="#mensagens/${x.id}"><span class="avatar-letra" aria-hidden="true">${esc(x.com[0])}</span><span class="linha-txt"><strong>${esc(x.com)}</strong><small>${u ? (u.de === 'eu' ? 'Você: ' : '') + esc(u.texto) : esc(x.sobre)}</small></span><small class="hora">${esc(u?.hora || '')}</small></a></li>`; }).join('')}</ul>
    <p class="secao-sub">Conversas de exemplo. No app pronto, cada perfil conversa com quem ele segue ou com quem respondeu um anúncio.</p>`;
}

// ---------- configurações ----------
function telaAjustes() {
  const linha = (icone, t, valor, attrs) => `<li><button ${attrs}>${ic(icone, 'ic-verde')}<span>${t}</span>${valor ? `<small>${valor}</small>` : ic('chevron-right', 'seta')}</button></li>`;
  const abre = (icone, t, texto) => `<li><details><summary>${ic(icone, 'ic-verde')}<span>${t}</span>${ic('chevron-right', 'seta')}</summary><p>${texto}</p></details></li>`;
  return cabeca('Configurações', 'Preferências e informações') + `<ul class="cartao lista-ajustes">
      ${linha('sun', 'Tema', 'Claro', 'data-acao="tema"')}
      ${linha('languages', 'Idioma', 'Português (BR)', 'data-acao="idioma"')}
      ${linha('type', 'Tamanho da letra', LETRAS.find(([id]) => id === E.letra)[1], 'data-acao="letra"')}
      ${linha('download', 'Exportar dados', '', 'data-acao="exportar"')}
      ${linha('shield', 'Backup', '', 'data-acao="backup"')}
      ${abre('file-text', 'Política de privacidade', 'No protótipo, tudo fica só neste aparelho. Nada é enviado para a internet.')}
      ${abre('file-text', 'Termos de uso', 'O VetMentor não substitui o veterinário. As dicas são gerais e educativas. Em emergência, procure atendimento na hora. Itens públicos do seu perfil aparecem pelo apelido; os privados só com o seu aceite.')}
      ${abre('info', 'Sobre', 'Protótipo de 12/12/2026, feito a partir do desenho da Lara. Animais, pessoas, lojas, anúncios e respostas são dados de exemplo.')}
      ${linha('mail', 'Contato', '', 'data-acao="contato"')}
      ${linha('trash-2', 'Voltar aos dados de exemplo', '', 'data-acao="zerar"')}</ul>
    <button class="btn btn-cinza btn-grande" data-acao="sair">Sair da conta</button>`;
}

// ---------- Cadê meu dono ----------
function telaAchados() {
  const c = semAcento(E.cidade.trim());
  const posts = filtrarPosts(E.posts, E.filtro, '').filter(p => p.uf === E.uf && (!c || semAcento(p.cidade).includes(c))).sort((a, b) => b.data.localeCompare(a.data));
  return cabeca('Cadê meu dono', 'Perdidos, encontrados e adoção', { voltar: '#inicio', direita: btBusca() + `<a class="bt-redondo bt-mais" href="#publicar-achado" aria-label="Publicar">${ic('plus')}</a>` })
    + `<div class="chips chips-rolar" role="group" aria-label="Filtrar">${D.TIPOS_POST.map(t => `<button class="chip" data-filtro="${t.id}" aria-pressed="${E.filtro === t.id}">${t.nome}</button>`).join('')}</div>
    <form id="form-cidade" class="filtro-cidade"><label class="sr" for="uf">Estado</label><select id="uf" name="uf">${D.UFS.map(u => `<option ${u === E.uf ? 'selected' : ''}>${u}</option>`).join('')}</select>
      <div><label class="sr" for="cidade">Cidade</label><input id="cidade" name="cidade" autocomplete="off" placeholder="Filtrar por cidade" value="${esc(E.cidade)}"><button class="btn btn-marinho btn-mini" type="submit">Filtrar cidade</button></div></form>
    <p class="caixa-info">Protótipo: publicar, curtir e falar com os tutores funcionam com dados de exemplo, só neste aparelho.</p>
    ${posts.length ? posts.map(p => { const curtiu = !!E.curtidos[p.id]; const d = -diasEntre(hoje(), p.data);
      return `<article class="post cartao"><div class="post-midia">${p.foto ? `<img src="${p.foto.startsWith('data:') ? p.foto : foto(p.foto, 900, 640)}" alt="" loading="lazy">` : `<div class="post-sem-foto" aria-hidden="true">${especie(p.especie).emoji}</div>`}<span class="tag tag-${p.tipo}">${ROTULO_TIPO[p.tipo]}</span></div>
        <div class="post-corpo"><h2>${esc(p.titulo)}</h2><p>${esc(p.texto)}</p><small>${ic('map-pin')}${esc(p.bairro)}, ${esc(p.cidade)} - ${p.uf} · ${d === 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`} · por ${esc(p.autor)}</small></div>
        <div class="post-acoes"><button class="acao ${curtiu ? 'ativo' : ''}" data-curtir="${p.id}" aria-pressed="${curtiu}">${ic('heart')}${p.curtidas + (curtiu ? 1 : 0)}</button>
          <button class="acao" data-acao="comentar">${ic('message-circle')}${p.comentarios}</button>
          <button class="acao" data-acao="compartilhar">${ic('share-2')}<span class="sr">Compartilhar</span></button>
          <button class="btn btn-mini btn-verde" data-acao="falar-tutor">${ic('message-circle')}Falar com o tutor</button></div></article>`; }).join('')
      : '<p class="nada-dia">Nenhum anúncio com esse filtro.</p>'}${rodape()}`;
}
function telaPublicarAchado() {
  return cabeca('Publicar', 'No Cadê meu dono', { voltar: '#achados' }) + `<form id="form-achado" class="form cartao">
      <fieldset class="tipos"><legend>O que aconteceu?</legend>${D.TIPOS_POST.slice(1).map((t, i) => `<label class="tipo"><input type="radio" name="tipo" value="${t.id}" ${i ? '' : 'checked'}>${t.nome}</label>`).join('')}</fieldset>
      <label>Espécie<select name="especie">${D.ESPECIES.map(e => `<option value="${e.id}">${e.emoji} ${esc(e.nome)}</option>`).join('')}</select></label>
      <label>Título<input name="titulo" required maxlength="60" placeholder="Ex.: Cão caramelo sumiu no Centro"></label>
      <label>Conte como ele é e onde foi visto<textarea name="texto" required maxlength="300" rows="3"></textarea></label>
      <label>Bairro<input name="bairro" required maxlength="40" placeholder="Ex.: Santa Mônica"></label>
      <div class="filtro-cidade"><label>Estado<select name="uf">${D.UFS.map(u => `<option ${u === E.uf ? 'selected' : ''}>${u}</option>`).join('')}</select></label><label>Cidade<input name="cidade" required maxlength="40" value="Uberlândia"></label></div>
      <label class="btn btn-cinza btn-arquivo">${ic('camera')}<span id="nome-foto">Foto do animal (opcional)</span><input type="file" accept="image/*" name="foto"></label>
      <button class="btn btn-verde btn-grande" type="submit">${ic('send')}Publicar</button></form>`;
}

// ---------- notificações e perfil do tutor ----------
function telaNotificacoes() {
  const lembretes = proximosCuidados(E.cuidados, hoje()).filter(c => c.dias <= 1).map(c => ({ texto: `${c.tipo} do ${animal(c.animal)?.nome || 'animal'}: ${textoPrazo(c.dias).toLowerCase()}.`, quando: dataCurta(c.data), rota: '#agenda' }));
  const bloco = l => l.map(n => `<li><a class="cartao linha-cartao" href="${n.rota}"><span class="linha-txt"><strong>${esc(n.texto)}</strong><small>${esc(n.quando)}</small></span>${ic('chevron-right', 'seta')}</a></li>`).join('');
  return cabeca('Notificações', 'Novidades e interações', { voltar: '#inicio' })
    + `<h2 class="rotulo-secao">${ic('megaphone', 'ic-verde')}Novidades do VetMentor</h2><ul class="lista-busca">${bloco(D.NOVIDADES)}</ul>
    <h2 class="rotulo-secao">${ic('bell', 'ic-verde')}Para você</h2><ul class="lista-busca">${bloco([...lembretes, ...D.PARA_VOCE])}</ul>`;
}
function telaPerfil() {
  const t = D.TUTOR;
  return cabeca('Perfil do tutor', '', { voltar: '#inicio' }) + `<section class="cartao perfil-tutor"><span class="avatar-letra avatar-grande" aria-hidden="true">${esc(t.nome[0])}</span>
      <h2>${esc(t.nome)}</h2><p>${esc(t.apelido)} · ${esc(t.cidade)}</p><small>Perfil de exemplo</small></section>
    <section class="cartao"><h2 class="titulo-cartao">${ic('eye', 'ic-verde')}Itens públicos</h2><p class="secao-sub">Quem procurar ${esc(t.apelido)} vê:</p><ul class="itens">${t.publicos.map(i => `<li>${ic('check', 'ic-verde')}${esc(i)}</li>`).join('')}</ul></section>
    <section class="cartao"><h2 class="titulo-cartao">${ic('lock', 'ic-verde')}Itens privados</h2><p class="secao-sub">Só liberados quando você aceita um pedido de acesso.</p><ul class="itens">${t.privados.map(i => `<li>${ic('lock')}${esc(i)}</li>`).join('')}</ul></section>
    <section class="cartao"><h2 class="titulo-cartao">Animais</h2><div class="chips">${E.animais.map(a => `<a class="chip" href="#animal/${a.id}">${especie(a.especie).emoji} ${esc(a.nome)}</a>`).join('')}</div></section>`;
}

// ---------- render ----------
const TELAS = { inicio: telaInicio, curiosidade: telaCuriosidade, grupo: telaGrupo, especie: telaEspecie, guia: telaGuia, animais: telaAnimais, animal: telaAnimal, carteira: telaCarteira, qr: telaQr, agenda: telaAgenda, ia: telaIa, busca: telaBusca, mensagens: telaMensagens, ajustes: telaAjustes, achados: telaAchados, 'publicar-achado': telaPublicarAchado, notificacoes: telaNotificacoes, perfil: telaPerfil };
const COM_PARAM = new Set(['agenda', 'animais', 'inicio']);
function rotaAtual() { const [caminho, busca = ''] = (location.hash.slice(1) || 'inicio').split('?'); const [nome, arg] = caminho.split('/'); return { nome: TELAS[nome] ? nome : 'inicio', arg, param: new URLSearchParams(busca) }; }
function render() {
  const { nome, arg, param } = rotaAtual();
  const ativo = document.activeElement, foco = ativo?.id && ativo.matches('input:not([type=file]), textarea') ? [ativo.id, ativo.value] : null;
  document.documentElement.dataset.letra = E.letra;
  if (!E.entrou) { document.body.dataset.tela = 'entrada'; $('#menu').innerHTML = ''; $('#tela').innerHTML = telaEntrada(); return; }
  document.body.dataset.tela = nome;
  menu(nome);
  $('#tela').innerHTML = TELAS[nome](COM_PARAM.has(nome) ? param : arg);
  if (foco && foco[0] !== 'msg' && foco[0] !== 'duvida') { const el = document.getElementById(foco[0]); if (el) { el.value = foco[1]; el.focus(); } }
  if (novoAnimal && nome === 'animais') atualizarCriar();
  const m = $('#mensagens'); if (m && nome === 'mensagens') m.scrollTop = m.scrollHeight;
}
const atualizarCriar = () => { const b = $('#criar-perfil'), n = $('#nome-animal'); if (b && n) b.disabled = !n.value.trim(); };
let rotaAnterior = '';
// "?novo=1" abre a folha uma vez por navegação; fechar não reabre no próximo render.
function abrirPorLink() { const [r, q = ''] = location.hash.split('?'); if (new URLSearchParams(q).get('novo')) { if (r === '#animais') novoAnimal = true; if (r === '#agenda') novoCuidado = true; } }
window.addEventListener('hashchange', e => {
  // Seta = voltar do celular (Lara 16/12): cada entrada nova guarda de onde veio; voltar e avançar mantêm o que já tinha.
  if (!history.state) history.replaceState({ de: new URL(e.oldURL).hash || '#inicio' }, '');
  const r = location.hash.split('?')[0];
  if (r !== rotaAnterior) { novoAnimal = false; novoCuidado = false; }
  abrirPorLink();
  render(); if (r !== rotaAnterior) { scrollTo(0, 0); $('#tela').focus({ preventScroll: true }); } rotaAnterior = r;
});

// ---------- eventos (delegados) ----------
const AVISOS = {
  'sem-login': 'No protótipo não há conta: toque em "Continuar sem conta".', shopping: 'No app pronto, abre o shopping com as lojas parceiras.',
  'semana-anterior': 'No app pronto, abre a curiosidade da semana anterior.', tema: 'O tema escuro entra na versão de verdade.', idioma: 'Por enquanto, só português do Brasil.',
  backup: 'No app pronto, o backup vai para a sua conta.', contato: 'No app pronto, abre a conversa com o VetMentor no WhatsApp.',
  comentar: 'No app pronto, abre os comentários.', compartilhar: 'No app pronto, compartilha no WhatsApp e nas redes.', 'falar-tutor': 'No app pronto, abre a conversa com o tutor em Mensagens.',
  ligar: 'No app pronto, liga para o pronto-socorro da sua cidade.',
};
document.addEventListener('click', e => {
  // A seta volta no histórico quando a tela anterior é o destino dela, como o voltar do celular; senão segue o link.
  const v = e.target.closest('a.bt-voltar');
  if (v && history.state?.de === v.getAttribute('href')) { e.preventDefault(); history.back(); return; }
  const b = e.target.closest('button, [data-acao]'); if (!b) return;
  const d = b.dataset;
  if (d.acao === 'fechar-folha' && b.classList.contains('folha-fundo') && e.target !== b) return; // clique dentro da folha
  if (d.feito) { const c = E.cuidados.find(x => x.id === d.feito); if (c) { c.feito = true; salvar(); render(); avisar(`${c.tipo}: marcado como feito.`); } }
  else if (d.aba) { abaEntrar = d.aba; render(); }
  else if (d.curtir) { E.curtidos[d.curtir] = !E.curtidos[d.curtir]; salvar(); render(); }
  else if (d.filtro) { E.filtro = d.filtro; salvar(); render(); }
  else if (d.especie) { especieNova = d.especie; document.querySelectorAll('[data-especie]').forEach(x => x.setAttribute('aria-checked', x.dataset.especie === especieNova)); }
  else if (d.mes) { mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() + Number(d.mes), 1); const h = hoje(); diaVisto = h.getFullYear() === mesVisto.getFullYear() && h.getMonth() === mesVisto.getMonth() ? iso(h) : iso(mesVisto); render(); }
  else if (d.dia) { diaVisto = d.dia; render(); }
  else if (d.sugestao) perguntar(d.sugestao);
  else if (d.apagarFoto) { delete E.carteiras[d.apagarFoto]; salvar(); render(); avisar('Foto apagada deste celular.'); }
  else if (d.anuncio) avisar('Publicidade de exemplo. No app pronto, abre a oferta da loja.');
  else if (AVISOS[d.acao]) avisar(AVISOS[d.acao]);
  else if (d.acao === 'sem-conta') { termosAbertos = true; render(); $('[data-acao="concordo"]')?.focus(); }
  else if (d.acao === 'concordo') { termosAbertos = false; E.entrou = true; salvar(); location.hash = '#inicio'; render(); }
  else if (d.acao === 'novo-animal') { novoAnimal = true; render(); $('#nome-animal')?.focus(); }
  else if (d.acao === 'novo-cuidado') { novoCuidado = true; render(); }
  else if (d.acao === 'fechar-folha') { novoAnimal = false; novoCuidado = false; render(); }
  else if (d.acao === 'letra') { E.letra = LETRAS[(LETRAS.findIndex(([id]) => id === E.letra) + 1) % LETRAS.length][0]; salvar(); render(); }
  else if (d.acao === 'imprimir') print();
  else if (d.acao === 'exportar') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(E, null, 2)], { type: 'application/json' })); a.download = 'vetmentor-meus-dados.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
  else if (d.acao === 'sair') { E.entrou = false; salvar(); render(); }
  else if (d.acao === 'zerar') { if (confirm('Voltar aos dados de exemplo? O que você cadastrou neste aparelho sai.')) { E = { ...estadoInicial(), entrou: true }; salvar(); location.hash = '#inicio'; render(); avisar('Dados de exemplo de volta.'); } }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (novoAnimal || novoCuidado)) { novoAnimal = novoCuidado = false; render(); } });
document.addEventListener('input', e => { if (e.target.id === 'nome-animal') atualizarCriar(); });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'uf') { E.uf = D.UFS.includes(t.value) ? t.value : 'MG'; E.cidade = ($('#cidade')?.value ?? E.cidade).trim(); salvar(); render(); }
  else if (t.dataset.carteira && t.files?.[0]) {
    let ft;
    try { ft = await lerFoto(t.files[0]); } catch { return avisar('Não deu para abrir essa foto. Tente outra.'); }
    const antes = E.carteiras[t.dataset.carteira];
    E.carteiras[t.dataset.carteira] = ft;
    if (salvar()) { render(); avisar('Foto da carteira guardada neste celular.'); }
    else { if (antes) E.carteiras[t.dataset.carteira] = antes; else delete E.carteiras[t.dataset.carteira]; render(); }
  } else if (t.name === 'foto' && t.files?.[0]) $('#nome-foto').textContent = t.files[0].name;
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  // Campo obrigatório só com espaços passa no "required" do navegador; aqui não passa.
  const OBRIGATORIOS = { 'form-animal': ['nome'], 'form-vacina': ['nome'], 'form-achado': ['titulo', 'texto', 'bairro', 'cidade'] }[f.id] || [];
  const vazio = OBRIGATORIOS.find(k => !String(v[k] ?? '').trim());
  if (vazio) { f.elements[vazio]?.focus(); return avisar('Preencha esse campo com texto.'); }
  if (f.id === 'form-login') avisar(AVISOS['sem-login']);
  else if (f.id === 'form-animal') {
    const id = 'a' + Date.now().toString(36);
    E.animais.push({ id, nome: v.nome.trim(), especie: especieNova, raca: '', nascimento: iso(hoje()), peso: '', foto: null, vacinas: [] });
    if (!salvar()) { E.animais.pop(); return; }
    novoAnimal = false; location.hash = `#animal/${id}`; avisar(`${v.nome.trim()} cadastrado.`);
  } else if (f.id === 'form-vacina') {
    if (v.proxima <= v.aplicada) return avisar('A próxima dose tem que ser depois da data em que tomou.');
    const a = animal(f.dataset.animal); if (!a) return;
    a.vacinas.push({ nome: v.nome.trim(), aplicada: v.aplicada, proxima: v.proxima });
    E.cuidados.push({ id: 'c' + Date.now().toString(36), animal: a.id, tipo: `Vacina ${v.nome.trim()}`, data: v.proxima, feito: false });
    if (!salvar()) { a.vacinas.pop(); E.cuidados.pop(); return; }
    render(); avisar('Vacina anotada e lembrete criado na Agenda.');
  } else if (f.id === 'form-cuidado') {
    if (!animal(v.animal) || !ISO.test(v.data)) return avisar('Escolha o animal e a data.');
    E.cuidados.push({ id: 'c' + Date.now().toString(36), animal: v.animal, tipo: v.tipo, data: v.data, feito: false });
    if (!salvar()) { E.cuidados.pop(); return; }
    novoCuidado = false; diaVisto = v.data; mesVisto = new Date(deIso(v.data).getFullYear(), deIso(v.data).getMonth(), 1);
    render(); avisar(`${v.tipo} agendado para ${dataCurta(v.data)}.`);
  } else if (f.id === 'form-duvida') { const t = $('#duvida').value; $('#duvida').value = ''; perguntar(t); }
  else if (f.id === 'form-busca') { termoBusca = $('#busca').value; render(); }
  else if (f.id === 'form-cidade') { E.cidade = String(v.cidade || '').trim(); E.uf = D.UFS.includes(v.uf) ? v.uf : 'MG'; salvar(); render(); }
  else if (f.id === 'form-msg') {
    const t = $('#msg').value.trim(); if (!t) return; $('#msg').value = '';
    const l = (E.mensagens[f.dataset.conversa] ??= []); l.push({ de: 'eu', texto: t, hora: agora() }); if (!salvar()) { l.pop(); $('#msg').value = t; return; } render();
  } else if (f.id === 'form-achado') {
    let ft = null; if (v.foto?.size) { try { ft = await lerFoto(v.foto); } catch { /* publica sem foto */ } }
    E.posts.push({ id: 'p' + Date.now().toString(36), tipo: v.tipo, especie: v.especie, titulo: v.titulo.trim(), texto: v.texto.trim(), bairro: v.bairro.trim(), cidade: v.cidade.trim(), uf: D.UFS.includes(v.uf) ? v.uf : 'MG', data: iso(hoje()), foto: ft, autor: 'Você', curtidas: 0, comentarios: 0 });
    if (!salvar()) { E.posts.pop(); return; }
    E.filtro = 'todos'; E.uf = E.posts.at(-1).uf; E.cidade = ''; salvar(); location.hash = '#achados'; avisar('Publicado em Cadê meu dono.');
  }
});

let E = carregar();
// Link direto a um guia ou grupo: o histórico ganha inicial > grupo > guia, e o voltar do celular passa por eles sem sair do app.
// Só em entrada nova: ao recarregar, o estado já existe e o histórico montado fica como está (Codex 16/12).
if (!history.state) {
  const caminho = caminhoAte(location.hash || '#inicio', D.GRUPOS, GUIAS);
  history.replaceState({ de: null }, '', caminho[0]);
  caminho.slice(1).forEach((h, i) => history.pushState({ de: caminho[i] }, '', h));
}
abrirPorLink(); rotaAnterior = location.hash.split('?')[0];
render();
