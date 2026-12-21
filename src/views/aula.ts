import type { Contexto } from '../app/contexto';
import { acharAula, alternarAssistida, lerAssistidas, urlEmbed, type Curso } from '../domain/aulas';
import curso from '../data/aulas.json';
import { esc } from './util';

/** Uma aula: vídeo do YouTube dentro do app, marcar como assistida e ir para a anterior/próxima. */
export function renderAula(el: HTMLElement, ctx: Contexto, hash: string = window.location.hash): void {
  const id = decodeURIComponent(hash.replace(/^#\/aulas\//, ''));
  const achou = acharAula(curso as Curso, id);
  if (!achou) {
    el.innerHTML = `<h1>Aula não encontrada</h1><p><a href="#/aulas">Voltar para as aulas</a></p>`;
    return;
  }
  const { aula, anterior, proxima, modulo } = achou;
  const vista = lerAssistidas(ctx.memoria).includes(aula.id);
  el.innerHTML = `
    <p><a href="#/aulas">← Aulas</a></p>
    ${modulo ? `<small>Módulo ${modulo.id}: ${esc(modulo.titulo)}</small>` : ''}
    <h1>${esc(aula.titulo)}</h1>
    <div class="video"><iframe src="${urlEmbed(aula.id)}" title="${esc(aula.titulo)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
    <p><button type="button" class="botao ${vista ? 'secundario' : ''}" data-acao="assistida" aria-pressed="${vista}">${vista ? '✓ Aula assistida (desmarcar)' : 'Marcar como assistida'}</button></p>
    <p class="navegacao-aulas">
      ${anterior ? `<a class="botao secundario" href="#/aulas/${anterior.id}">← Anterior</a>` : '<span></span>'}
      ${proxima ? `<a class="botao" href="#/aulas/${proxima.id}">Próxima →</a>` : ''}
    </p>`;
  el.querySelector('[data-acao=assistida]')!.addEventListener('click', () => {
    alternarAssistida(ctx.memoria, aula.id);
    renderAula(el, ctx, hash);
  });
}
