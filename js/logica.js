// Regras puras do VetMentor (sem tela), testadas em test/logica.test.js.

const DIA_MS = 86400000;
// "2026-12-12" vira meia-noite LOCAL; new Date("2026-12-12") seria meia-noite UTC (21h do dia anterior no Brasil).
export const meiaNoite = d => {
  const m = typeof d === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  const x = m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(d);
  x.setHours(0, 0, 0, 0); return x;
};
export const somarDias = (hoje, n) => new Date(meiaNoite(hoje).getTime() + n * DIA_MS);
export const diasEntre = (hoje, data) => Math.round((meiaNoite(data) - meiaNoite(hoje)) / DIA_MS);

export function textoPrazo(dias) {
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Amanhã';
  if (dias > 1) return `Em ${dias} dias`;
  return dias === -1 ? 'Atrasado 1 dia' : `Atrasado ${-dias} dias`;
}

export function idade(nascimento, hoje) {
  const n = new Date(nascimento), h = new Date(hoje);
  let meses = (h.getFullYear() - n.getFullYear()) * 12 + (h.getMonth() - n.getMonth());
  if (h.getDate() < n.getDate()) meses--;
  if (meses < 1) return 'Menos de 1 mês';
  if (meses < 12) return meses === 1 ? '1 mês' : `${meses} meses`;
  const anos = Math.floor(meses / 12);
  return anos === 1 ? '1 ano' : `${anos} anos`;
}

// Próximos cuidados em ordem de data, atrasados primeiro; os feitos saem da lista.
export function proximosCuidados(cuidados, hoje, limite = Infinity) {
  return cuidados
    .filter(c => !c.feito)
    .map(c => ({ ...c, dias: diasEntre(hoje, c.data) }))
    .sort((a, b) => a.dias - b.dias)
    .slice(0, limite);
}

export function situacaoVacina(proxima, hoje) {
  const dias = diasEntre(hoje, proxima);
  if (dias < 0) return { estado: 'atrasada', texto: `Atrasada ${-dias} ${-dias === 1 ? 'dia' : 'dias'}` };
  if (dias <= 30) return { estado: 'perto', texto: dias === 0 ? 'Vence hoje' : `Vence em ${dias} ${dias === 1 ? 'dia' : 'dias'}` };
  return { estado: 'em-dia', texto: 'Em dia' };
}

export const filtrarPosts = (posts, tipo, cidade) =>
  posts.filter(p => (tipo === 'todos' || p.tipo === tipo) && (!cidade || p.cidade === cidade));

const normal = s => s.toLowerCase();
// Emergência vence qualquer outra resposta: o app nunca orienta tratamento de crise, manda ao veterinário.
export function responderDuvida(pergunta, { emergencia, respostas }) {
  const t = normal(pergunta);
  if (emergencia.some(p => t.includes(p))) return { tipo: 'emergencia' };
  const achou = respostas.find(r => r.chaves.some(k => t.includes(k)));
  return achou ? { tipo: 'resposta', texto: achou.texto } : { tipo: 'sem-resposta' };
}

// Grade do mês para a Agenda: semanas de domingo a sábado, null fora do mês.
export function gradeMes(ano, mes) {
  const primeiro = new Date(ano, mes, 1).getDay();
  const total = new Date(ano, mes + 1, 0).getDate();
  const celulas = [...Array(primeiro).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (celulas.length % 7) celulas.push(null);
  return Array.from({ length: celulas.length / 7 }, (_, s) => celulas.slice(s * 7, s * 7 + 7));
}

// Telas da conscientização por espécie (Lara 16/12 16:22): inicial > grupo > guia (ou espécie, se ainda não tem guia).
// Link que o toque na raça ou espécie abre.
export function linkDoItem(item, guias) {
  const k = Object.keys(guias).find(x => guias[x].nome === item);
  return k ? `#guia/${k}` : `#especie/${encodeURIComponent(item)}`;
}
// Tela de cima, para onde a seta volta; null na inicial e nas telas fora da conscientização.
export function telaDeCima(hash, grupos, guias) {
  const [nome, arg = ''] = hash.replace(/^#/, '').split('?')[0].split('/');
  if (nome === 'grupo') return '#inicio';
  if (nome !== 'guia' && nome !== 'especie') return null;
  let item = guias[arg]?.nome;
  if (nome === 'especie') { try { item = decodeURIComponent(arg); } catch { item = null; } }
  const g = item && grupos.find(x => x.itens.includes(item));
  return g ? `#grupo/${g.id}` : '#inicio';
}
// Caminho da inicial até a tela: link direto a um guia ganha inicial e grupo no histórico, e o voltar do celular não sai do app.
export function caminhoAte(hash, grupos, guias) {
  const c = [hash];
  for (let h = telaDeCima(hash, grupos, guias); h; h = telaDeCima(h, grupos, guias)) c.unshift(h);
  return c;
}
