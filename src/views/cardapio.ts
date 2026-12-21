import type { Contexto } from '../app/contexto';
import { iconeRefeicao } from './icones';
import type { Item, Refeicao } from '../domain/types';
import { esc, kcalTexto } from './util';

/** Uma linha no estilo de cardápio: nome ........ porção. */
const linha = (nome: string, porcao: string, detalhe?: string) => `
  <div class="linha"><span class="nome"><strong>${esc(nome)}</strong>${detalhe ? ` <small>${esc(detalhe)}</small>` : ''}</span>${porcao ? `<i class="pontos" aria-hidden="true"></i><span class="porcao">${esc(porcao)}</span>` : ''}</div>`;

const itemHtml = (i: Item) => `
  <li class="item">${linha(i.nome, i.porcao, i.detalhe)}
  ${i.substituicoes.length ? `<details class="troca"><summary>pode substituir por</summary><ul>${i.substituicoes.map((s) => `<li>${linha(s.nome, s.porcao ?? '', s.detalhe)}</li>`).join('')}</ul></details>` : ''}
  </li>`;

const chips = (lista: string[]) => `<ul class="chips">${lista.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>`;

function refeicaoHtml(r: Refeicao, n: number): string {
  return `
  <section class="cartao refeicao">
    <header class="ref-cab">
      ${iconeRefeicao(r.id)}
      <div class="ref-titulo"><span class="ref-hora">${esc(r.horario)}</span><h2>${esc(r.nome)}</h2></div>
      <span class="ref-num" aria-hidden="true">${String(n).padStart(2, '0')}</span>
    </header>
    <ul class="itens">${r.padrao.map(itemHtml).join('')}</ul>
    ${r.hortalicas?.length ? `<div class="complemento"><span class="rotulo">Vegetais complementares</span>${r.hortalicasOrientacao ? `<small>${esc(r.hortalicasOrientacao)}</small>` : ''}${chips(r.hortalicas)}</div>` : ''}
    ${r.salada?.length ? `<div class="complemento"><span class="rotulo">Salada verde</span>${chips(r.salada)}</div>` : ''}
    ${r.sugestoes.length ? `<h3 class="rotulo-secao">Sugestões de montagem</h3><ol class="montagem">${r.sugestoes.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
    ${r.observacao ? `<p class="obs"><em>${esc(r.observacao)}</em></p>` : ''}
    ${r.substituta ? `<details class="substituta"><summary><strong>Refeição substituta</strong> — ${esc(r.substituta.nome)}</summary><ul class="itens">${r.substituta.itens.map(itemHtml).join('')}</ul><p class="obs">${esc(r.substituta.observacao)}</p></details>` : ''}
  </section>`;
}

export function renderCardapio(el: HTMLElement, ctx: Contexto): void {
  const prefs = ctx.prefs.get();
  const c = prefs.kcal ? ctx.cardapios[prefs.kcal] : undefined;
  if (!c) {
    const faixas = Object.keys(ctx.cardapios).map(Number).sort((a, b) => a - b);
    el.innerHTML = `
      <div class="cardapio">
        <header class="cardapio-capa">
          <span class="kicker">Seu plano alimentar</span>
          <h1>Escolha seu cardápio</h1>
          <span class="ornamento" aria-hidden="true"></span>
        </header>
        <p class="cardapio-texto">Escolha a faixa de calorias do seu plano. Se tiver dúvida, <a href="#/calculadora">calcule seu gasto calórico</a> e veja qual faixa combina com você.</p>
        <div class="faixas">${faixas.map((k) => `<button class="botao secundario" data-kcal="${k}">${kcalTexto(k)}</button>`).join('')}</div>
      </div>`;
    el.querySelectorAll('button[data-kcal]').forEach((b) =>
      b.addEventListener('click', () => {
        ctx.prefs.set({ ...prefs, kcal: Number((b as HTMLElement).dataset.kcal), trocas: {} });
        renderCardapio(el, ctx);
      }),
    );
    return;
  }
  const n = c.refeicoes.length;
  const resumo = n ? `${n} refeições · das ${c.refeicoes[0].horario} às ${c.refeicoes[n - 1].horario}` : '';
  el.innerHTML = `
    <div class="cardapio">
      <header class="cardapio-capa">
        <span class="kicker">Seu plano alimentar</span>
        <h1>Cardápio de ${kcalTexto(c.kcal)}</h1>
        <span class="ornamento" aria-hidden="true"></span>
        ${resumo ? `<p>${resumo}</p>` : ''}
      </header>
      ${c.refeicoes.map((r, i) => refeicaoHtml(r, i + 1)).join('')}
      <button class="botao secundario" data-acao="trocar-faixa">Trocar faixa de calorias</button>
    </div>`;
  el.querySelector('[data-acao=trocar-faixa]')!.addEventListener('click', () => {
    ctx.prefs.set({ ...prefs, kcal: null, trocas: {} });
    renderCardapio(el, ctx);
  });
}
