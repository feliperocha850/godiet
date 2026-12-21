// @vitest-environment jsdom
window.scrollTo = () => {};
import { describe, it, expect } from 'vitest';
import { criarCtx } from './helpers/ctx';
import cursoJson from '../src/data/aulas.json';
import { acharAula, alternarAssistida, lerAssistidas, proximaNaoAssistida, sequencia, urlEmbed, type Curso } from '../src/domain/aulas';
import { renderAulas } from '../src/views/aulas';
import { renderAula } from '../src/views/aula';
import { montar } from '../src/app';

const curso = cursoJson as Curso;
const el = () => document.createElement('div');

describe('dados do curso', () => {
  it('tem o Comece aqui + 25 aulas em 6 módulos, sem repetir vídeo', () => {
    expect(curso.modulos).toHaveLength(6);
    const seq = sequencia(curso);
    expect(seq).toHaveLength(26);
    expect(new Set(seq.map((a) => a.id)).size).toBe(26);
    for (const a of seq) expect(a.id).toMatch(/^[\w-]{11}$/);
  });
  it('a ordem é Comece aqui, depois módulo 1 a 6', () => {
    const seq = sequencia(curso);
    expect(seq[0]).toBe(curso.comeceAqui);
    expect(seq[1].titulo).toContain('Abertura');
    expect(seq[seq.length - 1].titulo).toContain('Suplementação');
  });
});

describe('domínio das aulas', () => {
  it('urlEmbed usa o domínio sem rastreio e recusa id inválido', () => {
    expect(urlEmbed('XkIQQU1Zvwo')).toContain('https://www.youtube-nocookie.com/embed/XkIQQU1Zvwo');
    expect(() => urlEmbed('x" onload="')).toThrow();
  });
  it('acha anterior e próxima, nas pontas também', () => {
    const seq = sequencia(curso);
    expect(acharAula(curso, seq[0].id)!.anterior).toBeNull();
    expect(acharAula(curso, seq[0].id)!.proxima).toBe(seq[1]);
    expect(acharAula(curso, seq[25].id)!.proxima).toBeNull();
    expect(acharAula(curso, 'naoexiste00')).toBeNull();
  });
  it('marca e desmarca, e aguenta memória corrompida', () => {
    const { ctx } = criarCtx();
    expect(alternarAssistida(ctx.memoria, 'a')).toEqual(['a']);
    expect(alternarAssistida(ctx.memoria, 'a')).toEqual([]);
    ctx.memoria.set('aulas-assistidas', '{lixo');
    expect(lerAssistidas(ctx.memoria)).toEqual([]);
  });
  it('próxima não assistida segue a ordem do curso', () => {
    const seq = sequencia(curso);
    expect(proximaNaoAssistida(curso, [])).toBe(seq[0]);
    expect(proximaNaoAssistida(curso, [seq[0].id, seq[1].id])).toBe(seq[2]);
    expect(proximaNaoAssistida(curso, seq.map((a) => a.id))).toBeNull();
  });
});

describe('telas de aulas', () => {
  it('lista: Comece aqui em cima, depois 6 módulos e 25 aulas com link para o player', () => {
    const { ctx } = criarCtx();
    const e = el();
    renderAulas(e, ctx);
    expect(e.querySelectorAll('details.modulo')).toHaveLength(6);
    expect(e.querySelectorAll('a[href^="#/aulas/"]').length).toBeGreaterThanOrEqual(26);
    expect(e.textContent).toContain('0 de 25 aulas assistidas');
    // Comece aqui vem antes dos módulos
    expect(e.querySelector('[data-testid=comece-aqui-aula]')!.compareDocumentPosition(e.querySelector('details.modulo')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(e.querySelector('[data-testid=comece-aqui-aula] a')!.getAttribute('href')).toBe(`#/aulas/${curso.comeceAqui.id}`);
    expect(e.querySelector('[data-testid=comece-aqui] a.botao')!.getAttribute('href')).toBe(`#/aulas/${curso.comeceAqui.id}`);
  });
  it('depois de assistir, o botão continua da próxima aula e conta o progresso', () => {
    const { ctx } = criarCtx();
    const seq = sequencia(curso);
    alternarAssistida(ctx.memoria, seq[0].id);
    alternarAssistida(ctx.memoria, seq[1].id);
    const e = el();
    renderAulas(e, ctx);
    expect(e.querySelector('[data-testid=comece-aqui] a.botao')!.getAttribute('href')).toBe(`#/aulas/${seq[2].id}`);
    expect(e.textContent).toContain('1 de 25 aulas assistidas');
  });
  it('player: toca o vídeo certo, marca como assistida e oferece a próxima', () => {
    const { ctx } = criarCtx();
    const seq = sequencia(curso);
    const e = el();
    renderAula(e, ctx, `#/aulas/${seq[1].id}`);
    expect(e.querySelector('iframe')!.src).toContain(`/embed/${seq[1].id}`);
    expect(e.querySelector('a[href="#/aulas/' + seq[2].id + '"]')).not.toBeNull();
    e.querySelector<HTMLButtonElement>('[data-acao=assistida]')!.click();
    expect(lerAssistidas(ctx.memoria)).toEqual([seq[1].id]);
    expect(e.querySelector('[data-acao=assistida]')!.getAttribute('aria-pressed')).toBe('true');
  });
  it('aula inexistente não monta iframe e volta para a lista', () => {
    const e = el();
    renderAula(e, criarCtx().ctx, '#/aulas/x%22%3E%3Cscript%3E');
    expect(e.querySelector('iframe')).toBeNull();
    expect(e.querySelector('a[href="#/aulas"]')).not.toBeNull();
  });
  it('rota do app: abre o player e mantém o botão Mais aceso', async () => {
    const { ctx } = criarCtx();
    const raiz = el();
    window.location.hash = `#/aulas/${curso.comeceAqui.id}`;
    await montar(raiz, { ctx, acesso: async () => 'ativo', login: {} as never });
    expect(raiz.querySelector('main iframe')).not.toBeNull();
    expect(raiz.querySelector('nav.inferior a[aria-current=page]')!.textContent).toContain('Mais');
  });
});
