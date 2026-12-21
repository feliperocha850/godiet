import type { Contexto } from '../app/contexto';
import { acharAula, alternarAssistida, lerAssistidas, urlEmbed, type Curso } from '../domain/aulas';
import curso from '../data/aulas.json';
import { esc } from './util';

/** Uma aula: vídeo do YouTube dentro do app, concluir e seguir para a próxima. */
export function renderAula(el: HTMLElement, ctx: Contexto, hash: string = window.location.hash): void {
  const id = decodeURIComponent(hash.replace(/^#\/aulas\//, ''));
  const achou = acharAula(curso as Curso, id);
  if (!achou) {
    el.innerHTML = `<div class="curso"><h1 class="curso-titulo">Aula não encontrada</h1><p><a class="voltar" href="#/aulas">← Voltar para as aulas</a></p></div>`;
    return;
  }
  const { aula, anterior, proxima, modulo } = achou;
  const vista = lerAssistidas(ctx.memoria).includes(aula.id);
  const n = modulo ? modulo.aulas.findIndex((a) => a.id === aula.id) + 1 : 0;
  el.innerHTML = `
    <div class="curso">
      <p><a class="voltar" href="#/aulas">← Todas as aulas</a></p>
      <p class="kicker">${modulo ? `Módulo ${modulo.id} · ${esc(modulo.titulo)} · Aula ${n}` : 'Introdução'}</p>
      <h1 class="aula-titulo">${esc(aula.titulo.replace(/^(Aula \d+: )/, ''))}</h1>
      <div class="video"><iframe src="${urlEmbed(aula.id)}" title="${esc(aula.titulo)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <div class="acoes-aula">
        ${proxima ? `<button type="button" class="botao ouro" data-acao="concluir-seguir">${vista ? 'Próxima aula' : 'Concluir e ir para a próxima'} →</button>` : ''}
        <button type="button" class="botao contorno" data-acao="assistida" aria-pressed="${vista}">${vista ? '✓ Assistida (desmarcar)' : 'Marcar como assistida'}</button>
      </div>
      <p class="navegacao-aulas">
        ${anterior ? `<a class="link-nav" href="#/aulas/${anterior.id}">← ${esc(anterior.titulo.replace(/^(Aula \d+: )/, ''))}</a>` : '<span></span>'}
        ${proxima ? `<a class="link-nav direita" href="#/aulas/${proxima.id}">${esc(proxima.titulo.replace(/^(Aula \d+: )/, ''))} →</a>` : ''}
      </p>
    </div>`;
  el.querySelector('[data-acao=assistida]')!.addEventListener('click', () => {
    alternarAssistida(ctx.memoria, aula.id);
    renderAula(el, ctx, hash);
  });
  el.querySelector('[data-acao=concluir-seguir]')?.addEventListener('click', () => {
    if (!vista) alternarAssistida(ctx.memoria, aula.id);
    window.location.hash = `#/aulas/${proxima!.id}`;
  });
}
