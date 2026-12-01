// @vitest-environment jsdom
window.scrollTo = () => {};
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { criarCtx } from './helpers/ctx';
import { estadoDoPlano, concluirDia, type Plano, type Progresso } from '../src/domain/planos';
import { renderPlanos } from '../src/views/planos';
import { montar } from '../src/app';

const planos: Plano[] = JSON.parse(readFileSync('src/data/planos.json', 'utf8'));
const mini: Plano = {
  id: 'p', titulo: 'P', descricao: 'd', verificado: false,
  dias: [0, 1, 2].map((i) => ({ titulo: `T${i}`, leitura: { referencia: 'Sl 1:1', texto: 'x' }, reflexao: 'r', oracao: 'o', pratica: 'p' })),
};
const el = () => document.createElement('div');
const espera = () => new Promise((r) => setTimeout(r, 0));
const irPara = (hash: string) => { window.location.hash = hash; };

describe('domínio dos planos', () => {
  it('sem progresso: não iniciado, o dia 1 está disponível', () => {
    expect(estadoDoPlano(mini, {}, '2026-12-01')).toEqual({ tipo: 'nao-iniciado', dia: 0, concluidos: 0 });
  });
  it('concluir o dia 1 hoje: o dia 2 só abre amanhã', () => {
    const p = concluirDia({}, mini, 0, '2026-12-01');
    expect(p).toEqual({ p: { '0': '2026-12-01' } });
    expect(estadoDoPlano(mini, p, '2026-12-01')).toEqual({ tipo: 'aguardando', concluidos: 1 });
    expect(estadoDoPlano(mini, p, '2026-12-02')).toEqual({ tipo: 'disponivel', dia: 1, concluidos: 1 });
  });
  it('não deixa pular dia nem concluir o mesmo dia de novo', () => {
    const base: Progresso = { p: { '0': '2026-12-01' } };
    expect(concluirDia(base, mini, 2, '2026-12-05')).toEqual(base); // pulando o dia 2
    expect(concluirDia(base, mini, 0, '2026-12-05')).toEqual(base); // já feito
    expect(concluirDia(base, mini, 1, '2026-12-01')).toEqual(base); // dois dias no mesmo dia
  });
  it('faltar alguns dias não perde o progresso: continua de onde parou', () => {
    const base: Progresso = { p: { '0': '2026-12-01' } };
    expect(estadoDoPlano(mini, base, '2026-12-20')).toEqual({ tipo: 'disponivel', dia: 1, concluidos: 1 });
  });
  it('todos os dias feitos → concluído', () => {
    const feito: Progresso = { p: { '0': '2026-12-01', '1': '2026-12-02', '2': '2026-12-03' } };
    expect(estadoDoPlano(mini, feito, '2026-12-03')).toEqual({ tipo: 'concluido' });
  });
  it('não altera o objeto de progresso recebido', () => {
    const base: Progresso = {};
    concluirDia(base, mini, 0, '2026-12-01');
    expect(base).toEqual({});
  });
});

describe('conteúdo dos planos', () => {
  it('3 planos de 7 dias, com leitura, reflexão, oração e prática', () => {
    expect(planos.map((p) => p.id)).toEqual(['impulso', 'constancia', 'ira-fome']);
    for (const p of planos) {
      expect(p.dias).toHaveLength(7);
      for (const d of p.dias) {
        for (const campo of [d.titulo, d.leitura.referencia, d.leitura.texto, d.reflexao, d.oracao, d.pratica]) expect(campo.trim().length).toBeGreaterThan(10);
        expect(d.leitura.texto).not.toMatch(/ [,.;:!?]/); // sem resto de espaçamento do texto de origem
      }
    }
  });
  it('ainda não foram revisados pelo Felipe', () => {
    expect(planos.every((p) => p.verificado === false)).toBe(true);
  });
});

describe('tela de planos', () => {
  beforeEach(() => irPara(''));
  it('lista os planos com o estado de cada um', () => {
    const { ctx } = criarCtx();
    ctx.progressoPlanos.set({ impulso: { '0': '2026-11-01', '1': '2026-11-02' } });
    irPara('#/planos');
    const e = el();
    renderPlanos(e, ctx);
    expect(e.textContent).toContain('Quando eu como no impulso');
    expect(e.textContent).toContain('Disciplina e constância');
    expect(e.textContent).toContain('Quando a fome me irrita');
    expect(e.textContent).toContain('2 de 7 dias');
    expect(e.querySelector('a[href="#/planos/ira-fome"]')).not.toBeNull();
  });
  it('plano novo mostra o dia 1 com a leitura, o crédito da Bíblia Livre e o botão de concluir', () => {
    const { ctx } = criarCtx();
    irPara('#/planos/impulso');
    const e = el();
    renderPlanos(e, ctx);
    expect(e.textContent).toContain('Dia 1 de 7');
    expect(e.textContent).toContain('Comer é um presente');
    expect(e.textContent).toContain('Eclesiastes 3:13');
    expect(e.textContent).toContain('CC BY 4.0');
    expect(e.textContent).not.toMatch(/NAA/);
    expect(e.querySelector('[data-acao=concluir]')).not.toBeNull();
  });
  it('concluir o dia guarda o progresso e avisa que o próximo abre amanhã', async () => {
    const { ctx } = criarCtx({ agora: '2026-12-01T15:00:00Z' });
    irPara('#/planos/impulso');
    const e = el();
    renderPlanos(e, ctx);
    (e.querySelector('[data-acao=concluir]') as HTMLElement).click();
    await espera();
    expect(ctx.progressoPlanos.get()).toEqual({ impulso: { '0': '2026-12-01' } });
    expect(e.querySelector('[data-acao=concluir]')).toBeNull();
    expect(e.textContent).toContain('amanhã');
  });
  it('no dia seguinte aparece o dia 2', () => {
    const { ctx } = criarCtx({ agora: '2026-12-02T15:00:00Z' });
    ctx.progressoPlanos.set({ impulso: { '0': '2026-12-01' } });
    irPara('#/planos/impulso');
    const e = el();
    renderPlanos(e, ctx);
    expect(e.textContent).toContain('Dia 2 de 7');
    expect(e.textContent).toContain('Gratidão antes da primeira garfada');
  });
  it('dá para reler um dia já feito, mas não abrir um dia que ainda não chegou', () => {
    const { ctx } = criarCtx({ agora: '2026-12-02T15:00:00Z' });
    ctx.progressoPlanos.set({ impulso: { '0': '2026-12-01' } });
    irPara('#/planos/impulso/1');
    const a = el();
    renderPlanos(a, ctx);
    expect(a.textContent).toContain('Comer é um presente');
    expect(a.querySelector('[data-acao=concluir]')).toBeNull();
    irPara('#/planos/impulso/5');
    const b = el();
    renderPlanos(b, ctx);
    expect(b.textContent).toContain('Dia 2 de 7');
    expect(b.textContent).not.toContain('Dia 5 de 7');
  });
  it('plano concluído mostra a mensagem final e o convite para outro plano', () => {
    const { ctx } = criarCtx();
    const feito = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [String(i), `2026-11-0${i + 1}`]));
    ctx.progressoPlanos.set({ impulso: feito });
    irPara('#/planos/impulso');
    const e = el();
    renderPlanos(e, ctx);
    expect(e.textContent).toContain('Plano concluído');
    expect(e.querySelector('a[href="#/planos"]')).not.toBeNull();
  });
  it('plano que não existe volta para a lista', () => {
    const { ctx } = criarCtx();
    irPara('#/planos/nao-existe');
    const e = el();
    renderPlanos(e, ctx);
    expect(e.textContent).toContain('Planos de devocional');
  });
  it('texto vindo dos dados é escapado', () => {
    const { ctx } = criarCtx();
    ctx.planos = [{ ...mini, id: 'x', titulo: '<img src=x onerror=alert(1)>' }];
    irPara('#/planos');
    const e = el();
    renderPlanos(e, ctx);
    expect(e.querySelector('img')).toBeNull();
  });
});

describe('Hoje', () => {
  it('convida para os planos e, com um plano em andamento, leva direto a ele', async () => {
    const { renderHoje } = await import('../src/views/hoje');
    const { ctx } = criarCtx({ agora: '2026-12-02T15:00:00Z' });
    const a = el();
    renderHoje(a, ctx);
    expect(a.querySelector('a[href="#/planos"]')).not.toBeNull();
    ctx.progressoPlanos.set({ constancia: { '0': '2026-12-01' } });
    const b = el();
    renderHoje(b, ctx);
    expect(b.querySelector('a[href="#/planos/constancia"]')).not.toBeNull();
    expect(b.textContent).toContain('Disciplina e constância');
  });
});

describe('planos no app', () => {
  it('menu inferior tem Planos e a rota abre a lista', async () => {
    const { ctx } = criarCtx();
    irPara('#/planos');
    const a = el();
    await montar(a, { ctx, acesso: async () => 'ativo', login: { pedirCodigo: async () => ({ ok: true as const }), confirmarCodigo: async () => true } });
    expect([...a.querySelectorAll('nav.inferior > *')].map((i) => i.textContent!.trim())).toContain('Planos');
    expect(a.querySelector('#conteudo')!.textContent).toContain('Planos de devocional');
    irPara('#/planos/impulso');
    window.dispatchEvent(new Event('hashchange'));
    expect(a.querySelector('#conteudo')!.textContent).toContain('Dia 1 de 7');
  });
});
