import type { Contexto } from '../app/contexto';
import { concluirDia, estadoDoPlano, type DiaPlano, type Plano } from '../domain/planos';
import { diaLocal } from '../domain/streak';
import { esc, htmlMensagem } from './util';
import { iconeSecao } from './icones-secao';

/** Rota: #/planos (lista), #/planos/<id> (dia de hoje do plano) ou #/planos/<id>/<n> (reler o dia n, já concluído). */
function rota(hash: string): { id?: string; dia?: number } {
  const [, , id, n] = hash.split('/');
  const dia = n && /^\d+$/.test(n) ? Number(n) - 1 : undefined;
  return { id: id || undefined, dia };
}

function statusTexto(plano: Plano, ctx: Contexto, hoje: string): string {
  const e = estadoDoPlano(plano, ctx.progressoPlanos.get(), hoje);
  if (e.tipo === 'concluido') return 'Concluído';
  if (e.tipo === 'nao-iniciado') return `${plano.dias.length} dias`;
  return `${e.concluidos} de ${plano.dias.length} dias`;
}

function renderLista(el: HTMLElement, ctx: Contexto): void {
  const hoje = diaLocal(ctx.agora());
  el.innerHTML = `
    <h1>Planos de devocional</h1>
    <p>Sete dias para cada tema, com uma leitura, uma reflexão, uma oração e uma prática. Um dia por vez, no seu ritmo.</p>
    ${ctx.planos
      .map((p) => {
        const e = estadoDoPlano(p, ctx.progressoPlanos.get(), hoje);
        const acao = e.tipo === 'concluido' ? 'Rever' : e.tipo === 'nao-iniciado' ? 'Começar' : 'Continuar';
        return `<div class="cartao" data-testid="plano-${esc(p.id)}"><h2 class="com-icone sec">${iconeSecao(p.id)}<span>${esc(p.titulo)}</span></h2><p>${esc(p.descricao)}</p>
          <p><small data-testid="status-plano">${esc(statusTexto(p, ctx, hoje))}</small></p>
          <a class="botao" href="#/planos/${encodeURIComponent(p.id)}">${acao}</a></div>`;
      })
      .join('')}`;
}

const paragrafos = (t: string) => t.split('\n').map((l) => `<p>${esc(l)}</p>`).join('');

function htmlDia(d: DiaPlano, numero: number, total: number): string {
  const leitura = htmlMensagem({ id: 'leitura', tipo: 'versiculo', texto: d.leitura.texto, referencia: d.leitura.referencia, verificado: true }, 'leitura-do-dia');
  return `<div class="cartao" data-testid="dia-plano">
      <h2 class="sec">Dia ${numero} de ${total}: ${esc(d.titulo)}</h2>
      <h3 class="com-icone sec">${iconeSecao('leitura')}<span>Leitura</span></h3>${leitura}
      <h3 class="com-icone sec">${iconeSecao('reflexao')}<span>Reflexão</span></h3>${paragrafos(d.reflexao)}
      <h3 class="com-icone sec">${iconeSecao('oracao')}<span>Oração</span></h3>${paragrafos(d.oracao)}
      <h3 class="com-icone sec">${iconeSecao('pratica')}<span>Prática de hoje</span></h3>${paragrafos(d.pratica)}
    </div>`;
}

function renderPlano(el: HTMLElement, ctx: Contexto, plano: Plano, pedido?: number): void {
  const hoje = diaLocal(ctx.agora());
  const total = plano.dias.length;
  const e = estadoDoPlano(plano, ctx.progressoPlanos.get(), hoje);
  const concluidos = e.tipo === 'concluido' ? total : e.concluidos;
  const topo = `<p><a href="#/planos">← Todos os planos</a></p><h1>${esc(plano.titulo)}</h1>
    <p><progress max="${total}" value="${concluidos}" aria-label="Progresso do plano"></progress> <small>${concluidos} de ${total} dias</small></p>`;
  const relidos = Array.from({ length: concluidos }, (_, i) => `<li><a href="#/planos/${encodeURIComponent(plano.id)}/${i + 1}">Dia ${i + 1}: ${esc(plano.dias[i].titulo)}</a></li>`).join('');
  const lista = concluidos ? `<div class="cartao"><h3>Dias anteriores</h3><ul>${relidos}</ul></div>` : '';

  // Reler um dia já concluído (um dia que ainda não chegou cai no dia de hoje).
  if (pedido !== undefined && pedido >= 0 && pedido < concluidos) {
    el.innerHTML = `${topo}${htmlDia(plano.dias[pedido], pedido + 1, total)}<p><a class="botao secundario" href="#/planos/${encodeURIComponent(plano.id)}">Voltar ao plano</a></p>${lista}`;
    return;
  }
  if (e.tipo === 'concluido') {
    el.innerHTML = `${topo}<div class="cartao reflexao" data-testid="plano-concluido"><h2>Plano concluído</h2>
      <p>Você chegou ao fim dos ${total} dias. Cada dia em que você parou para ler, orar e praticar já foi um passo. Leve com você o que mais fez sentido.</p>
      <a class="botao" href="#/planos">Escolher outro plano</a></div>${lista}`;
    return;
  }
  if (e.tipo === 'aguardando') {
    el.innerHTML = `${topo}<div class="cartao reflexao"><h2>Dia ${e.concluidos} concluído</h2>
      <p>Muito bem. O dia ${e.concluidos + 1} abre amanhã. Enquanto isso, você pode reler o que já fez.</p></div>${lista}`;
    return;
  }
  const dia = e.dia;
  el.innerHTML = `${topo}${htmlDia(plano.dias[dia], dia + 1, total)}
    <p class="status" data-testid="status" aria-live="polite"></p>
    <button class="botao" data-acao="concluir">Concluí o dia ${dia + 1}</button>${lista}`;
  el.querySelector('[data-acao=concluir]')!.addEventListener('click', () => {
    ctx.progressoPlanos.set(concluirDia(ctx.progressoPlanos.get(), plano, dia, diaLocal(ctx.agora())));
    renderPlano(el, ctx, plano);
  });
}

export function renderPlanos(el: HTMLElement, ctx: Contexto): void {
  const { id, dia } = rota(window.location.hash);
  const plano = id ? ctx.planos.find((p) => p.id === decodeURIComponent(id)) : undefined;
  if (plano) renderPlano(el, ctx, plano, dia);
  else renderLista(el, ctx);
}
