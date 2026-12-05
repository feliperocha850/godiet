// @vitest-environment jsdom
window.scrollTo = () => {};
import { describe, it, expect } from 'vitest';
import { criarCtx } from './helpers/ctx';
import { lerPeso, registrarPeso, removerPeso, resumoPeso, type Pesagem } from '../src/domain/metricas';
import { renderMetricas } from '../src/views/metricas';
import { montar } from '../src/app';

const el = () => document.createElement('div');
const lista: Pesagem[] = [
  { dia: '2026-12-01', kg: 82.4 },
  { dia: '2026-12-08', kg: 81.6 },
];

describe('domínio das métricas de peso', () => {
  it('lê o peso com vírgula ou ponto e arredonda para 1 casa', () => {
    expect(lerPeso('82,4')).toBe(82.4);
    expect(lerPeso(' 82.46 ')).toBe(82.5);
    expect(lerPeso('82,4 kg')).toBe(82.4);
  });
  it('recusa valores vazios, não numéricos ou fora de uma faixa humana', () => {
    for (const t of ['', 'abc', '0', '-70', '19,9', '400,1', 'NaN', 'Infinity']) expect(lerPeso(t)).toBeNull();
  });
  it('registra em ordem de data e troca o valor se o dia já existe', () => {
    const a = registrarPeso(lista, '2026-12-04', 82);
    expect(a.map((p) => p.dia)).toEqual(['2026-12-01', '2026-12-04', '2026-12-08']);
    const b = registrarPeso(a, '2026-12-04', 81.9);
    expect(b).toHaveLength(3);
    expect(b[1]).toEqual({ dia: '2026-12-04', kg: 81.9 });
  });
  it('não altera a lista recebida e ignora dia inválido', () => {
    const copia = JSON.stringify(lista);
    registrarPeso(lista, '2026-12-09', 80);
    expect(JSON.stringify(lista)).toBe(copia);
    expect(registrarPeso(lista, 'ontem', 80)).toEqual(lista);
  });
  it('remove um dia', () => {
    expect(removerPeso(lista, '2026-12-01')).toEqual([{ dia: '2026-12-08', kg: 81.6 }]);
  });
  it('resumo: atual, inicial e variação (sem juízo de valor)', () => {
    expect(resumoPeso(lista)).toEqual({ atual: 81.6, inicial: 82.4, variacao: -0.8, ultimoDia: '2026-12-08', registros: 2 });
    expect(resumoPeso([])).toBeNull();
    expect(resumoPeso([lista[0]])!.variacao).toBe(0);
  });
});

describe('tela Métricas', () => {
  it('vazia: convida a registrar o primeiro peso', () => {
    const { ctx } = criarCtx();
    const e = el();
    renderMetricas(e, ctx);
    expect(e.querySelector('h1')!.textContent).toBe('Métricas');
    expect(e.textContent).toContain('Registre seu primeiro peso');
    expect(e.querySelector('svg.grafico-peso')).toBeNull();
  });
  it('registra o peso de hoje e mostra resumo e histórico', () => {
    const { ctx } = criarCtx();
    const e = el();
    renderMetricas(e, ctx);
    (e.querySelector('input[name=peso]') as HTMLInputElement).value = '82,4';
    e.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(ctx.pesos.todos()).toEqual([{ dia: '2026-11-21', kg: 82.4 }]);
    expect(e.textContent).toContain('82,4 kg');
  });
  it('valor inválido não grava e avisa', () => {
    const { ctx } = criarCtx();
    const e = el();
    renderMetricas(e, ctx);
    (e.querySelector('input[name=peso]') as HTMLInputElement).value = 'abc';
    e.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(ctx.pesos.todos()).toEqual([]);
    expect(e.querySelector('[role=alert]')!.textContent).toContain('peso válido');
  });
  it('com 2 ou mais registros desenha o gráfico e mostra a variação', () => {
    const { ctx } = criarCtx();
    ctx.pesos.set(lista);
    const e = el();
    renderMetricas(e, ctx);
    expect(e.querySelector('svg.grafico-peso')).not.toBeNull();
    expect(e.textContent).toContain('−0,8 kg');
  });
  it('apaga um registro', () => {
    const { ctx } = criarCtx();
    ctx.pesos.set(lista);
    const e = el();
    renderMetricas(e, ctx);
    e.querySelector<HTMLButtonElement>('button[data-apagar="2026-12-01"]')!.click();
    expect(ctx.pesos.todos()).toEqual([lista[1]]);
  });
  it('fica dentro de Mais e acende o botão Mais', async () => {
    const { ctx } = criarCtx();
    const raiz = document.createElement('div');
    await montar(raiz, { ctx, acesso: async () => 'ativo', login: {} as never });
    window.location.hash = '#/mais';
    window.dispatchEvent(new Event('hashchange'));
    expect(raiz.querySelector('a[href="#/metricas"]')).not.toBeNull();
    window.location.hash = '#/metricas';
    window.dispatchEvent(new Event('hashchange'));
    expect(raiz.querySelector('main h1')!.textContent).toBe('Métricas');
    expect(raiz.querySelector('nav.inferior a[aria-current=page]')!.textContent).toContain('Mais');
  });
});
