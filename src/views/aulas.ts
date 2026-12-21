import type { Contexto } from '../app/contexto';
import { BONUS, carregarBonus, type Bonus } from '../lib/bonus';
import { lerAssistidas, proximaNaoAssistida, type Curso } from '../domain/aulas';
import curso from '../data/aulas.json';
import { esc } from './util';

/** Abre o PDF numa nova aba; se o navegador bloquear, baixa o arquivo. */
async function abrirPdf(item: Bonus): Promise<void> {
  const blob = await carregarBonus(item);
  const url = URL.createObjectURL(blob);
  const janela = window.open(url, '_blank');
  if (!janela) {
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.titulo}.pdf`;
    a.click();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function renderAulas(el: HTMLElement, ctx: Contexto, abrir: (b: Bonus) => Promise<void> = abrirPdf): void {
  const c = curso as Curso;
  const vistas = lerAssistidas(ctx.memoria);
  const total = c.modulos.reduce((n, m) => n + m.aulas.length, 0);
  const feitas = c.modulos.reduce((n, m) => n + m.aulas.filter((a) => vistas.includes(a.id)).length, 0);
  const prox = proximaNaoAssistida(c, vistas);
  const linha = (a: { id: string; titulo: string }) =>
    `<li><a href="#/aulas/${a.id}"><span aria-hidden="true">${vistas.includes(a.id) ? '✓' : '▶'}</span><span class="texto-mais"><strong>${esc(a.titulo)}</strong>${vistas.includes(a.id) ? '<small>Assistida</small>' : ''}</span></a></li>`;
  el.innerHTML = `
    <h1>Aulas e materiais</h1>
    <div class="cartao" data-testid="comece-aqui">
      <h2>Comece aqui</h2>
      <p>${prox ? (feitas === 0 && prox.id === c.comeceAqui.id ? 'Veja como funcionam o curso e o app.' : `Continue de onde parou: <strong>${esc(prox.titulo)}</strong>`) : 'Você assistiu todas as aulas. Parabéns!'}</p>
      ${prox ? `<a class="botao" href="#/aulas/${prox.id}">${prox.id === c.comeceAqui.id ? 'Assistir ao Comece aqui' : 'Continuar'}</a>` : `<a class="botao secundario" href="#/aulas/${c.comeceAqui.id}">Rever o Comece aqui</a>`}
      <p><small>${feitas} de ${total} aulas assistidas</small></p>
      <progress max="${total}" value="${feitas}"></progress>
    </div>
    <ul class="lista-mais"><li><a href="#/aulas/${c.comeceAqui.id}"><span aria-hidden="true">${vistas.includes(c.comeceAqui.id) ? '✓' : '▶'}</span><span class="texto-mais"><strong>${esc(c.comeceAqui.titulo)}</strong></span></a></li></ul>
    ${c.modulos.map((m) => `<details class="modulo" ${m.aulas.some((a) => a.id === prox?.id) ? 'open' : ''}>
      <summary>Módulo ${m.id}: ${esc(m.titulo)} <small>(${m.aulas.filter((a) => vistas.includes(a.id)).length}/${m.aulas.length})</small></summary>
      <ul class="lista-mais">${m.aulas.map(linha).join('')}</ul></details>`).join('')}
    <h2>Bônus do curso</h2>
    <div role="alert" hidden></div>
    ${BONUS.map((b) => `<div class="cartao"><h3>${b.titulo}</h3><p>${b.descricao}</p>
      <button type="button" class="botao" data-bonus="${b.id}">Abrir PDF</button></div>`).join('')}
    <p><a href="#/privacidade">Privacidade e termos</a></p>`;
  const aviso = el.querySelector('[role=alert]') as HTMLElement;
  el.querySelectorAll<HTMLButtonElement>('[data-bonus]').forEach((botao) => {
    botao.addEventListener('click', async () => {
      const item = BONUS.find((b) => b.id === botao.dataset.bonus)!;
      aviso.hidden = true;
      botao.disabled = true;
      try {
        await abrir(item);
      } catch {
        aviso.textContent = 'Não foi possível abrir este material agora. Confira sua internet e tente de novo.';
        aviso.hidden = false;
      } finally {
        botao.disabled = false;
      }
    });
  });
}
