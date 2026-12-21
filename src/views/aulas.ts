import type { Contexto } from '../app/contexto';
import { BONUS, carregarBonus, type Bonus } from '../lib/bonus';
import { lerAssistidas, miniatura, minutosTotal, proximaNaoAssistida, type Aula, type Curso } from '../domain/aulas';
import curso from '../data/aulas.json';
import { esc } from './util';

const PLAY = '<svg class="icone-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.6v12.8a.8.8 0 0 0 1.2.7l10.3-6.4a.8.8 0 0 0 0-1.4L9.7 4.9a.8.8 0 0 0-1.2.7z" fill="currentColor"/></svg>';
const CHECK = '<svg class="icone-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PDF = '<svg class="icone-pdf" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3h7l4.5 4.5V20a1 1 0 0 1-1 1h-10.5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M13.5 3v4.5H18M9 13h6M9 16.5h4"/></svg>';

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
  const pct = Math.round((feitas / total) * 100);
  const prox = proximaNaoAssistida(c, vistas);
  const alvo: Aula = prox ?? c.comeceAqui;
  const primeira = feitas === 0 && alvo.id === c.comeceAqui.id;
  const kicker = !prox ? 'Curso concluído' : primeira ? 'Comece por aqui' : 'Continue de onde parou';
  const botao = !prox ? 'Rever o Comece aqui' : primeira ? 'Assistir agora' : 'Continuar';

  const linha = (a: Aula, n: number) => {
    const vista = vistas.includes(a.id);
    return `<li><a class="aula-linha ${vista ? 'vista' : ''}" href="#/aulas/${a.id}">
      <span class="miniatura"><img src="${miniatura(a.id)}" alt="" loading="lazy" width="160" height="90"><span class="selo">${vista ? CHECK : PLAY}</span></span>
      <span class="aula-texto"><small>Aula ${n}${vista ? ' · Assistida' : ''}</small><strong>${esc(a.titulo.replace(/^(Aula \d+: )/, ''))}</strong><small class="dur">${a.dur} min</small></span></a></li>`;
  };

  el.innerHTML = `
    <div class="curso">
      <p class="curso-marca">${esc(c.titulo)}</p>
      <h1 class="curso-titulo">Sua jornada, passo a passo</h1>
      <section class="destaque-aula" data-testid="comece-aqui" style="--capa:url('${miniatura(alvo.id)}')">
        <div class="destaque-capa" aria-hidden="true"></div>
        <div class="destaque-corpo">
          <span class="kicker">${kicker}</span>
          <h2>${esc(alvo.titulo)}</h2>
          <a class="botao ouro" href="#/aulas/${alvo.id}">${PLAY}<span>${botao}</span></a>
          <div class="progresso-curso" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${feitas}"><i style="width:${pct}%"></i></div>
          <small>${feitas} de ${total} aulas assistidas · ${pct}%</small>
        </div>
      </section>
      <p class="secao-rotulo">Módulos</p>
      ${c.modulos.map((m) => {
        const ok = m.aulas.filter((a) => vistas.includes(a.id)).length;
        return `<details class="modulo" ${m.aulas.some((a) => a.id === prox?.id) ? 'open' : ''}>
          <summary><span class="modulo-num">${String(m.id).padStart(2, '0')}</span>
            <span class="modulo-info"><strong>${esc(m.titulo)}</strong><small>${m.aulas.length} aulas · ${minutosTotal(m.aulas)} min${ok ? ` · ${ok}/${m.aulas.length} assistidas` : ''}</small></span><span class="seta" aria-hidden="true"></span></summary>
          <ul class="aulas-lista">${m.aulas.map((a, i) => linha(a, i + 1)).join('')}</ul></details>`;
      }).join('')}
      <details class="modulo">
        <summary><span class="modulo-num">★</span><span class="modulo-info"><strong>Comece aqui</strong><small>Passo a passo do curso e do app · ${c.comeceAqui.dur} min</small></span><span class="seta" aria-hidden="true"></span></summary>
        <ul class="aulas-lista">${linha(c.comeceAqui, 1).replace(/Aula 1/, 'Introdução')}</ul></details>
      <p class="secao-rotulo">Materiais bônus</p>
      <div role="alert" hidden></div>
      ${BONUS.map((b) => `<div class="bonus-card"><span class="bonus-icone">${PDF}</span>
        <div class="bonus-texto"><h3>${esc(b.titulo)}</h3><p>${esc(b.descricao)}</p></div>
        <button type="button" class="botao ouro pequeno" data-bonus="${b.id}">Abrir PDF</button></div>`).join('')}
      <p class="rodape-curso"><a href="#/privacidade">Privacidade e termos</a></p>
    </div>`;
  const aviso = el.querySelector('[role=alert]') as HTMLElement;
  el.querySelectorAll<HTMLButtonElement>('[data-bonus]').forEach((botaoPdf) => {
    botaoPdf.addEventListener('click', async () => {
      const item = BONUS.find((b) => b.id === botaoPdf.dataset.bonus)!;
      aviso.hidden = true;
      botaoPdf.disabled = true;
      try {
        await abrir(item);
      } catch {
        aviso.textContent = 'Não foi possível abrir este material agora. Confira sua internet e tente de novo.';
        aviso.hidden = false;
      } finally {
        botaoPdf.disabled = false;
      }
    });
  });
}
