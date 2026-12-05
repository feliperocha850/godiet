import type { Contexto } from '../app/contexto';
import { METRICAS, lerValor, registrar, remover, resumo, type Registro, type TipoMetrica } from '../domain/metricas';
import { diaLocal } from '../domain/streak';

const fmt = (n: number, t: TipoMetrica) => `${(t === 'peso' ? n.toFixed(1) : String(n)).replace('.', ',')} ${METRICAS[t].unidade}`;
const dataBr = (d: string) => d.split('-').reverse().join('/');
const sinal = (n: number, t: TipoMetrica) => (n > 0 ? `+${fmt(n, t)}` : n < 0 ? `−${fmt(Math.abs(n), t)}` : fmt(0, t));

function grafico(lista: Registro[], t: TipoMetrica): string {
  const L = 320, A = 150, M = 24;
  const pesos = lista.map((p) => p.valor);
  const min = Math.min(...pesos), max = Math.max(...pesos);
  const folga = Math.max((max - min) * 0.2, 0.5);
  const lo = min - folga, hi = max + folga;
  const x = (i: number) => M + (i * (L - 2 * M)) / (lista.length - 1);
  const y = (v: number) => A - M - ((v - lo) / (hi - lo)) * (A - 2 * M);
  const pontos = lista.map((p, i) => `${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`);
  return `<svg class="grafico-peso" viewBox="0 0 ${L} ${A}" role="img" aria-label="Evolução de ${METRICAS[t].rotulo.toLowerCase()}, de ${fmt(lista[0].valor, t)} a ${fmt(lista[lista.length - 1].valor, t)}">
    <polyline points="${pontos.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pontos.map((p) => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3.5" fill="currentColor"/>`).join('')}
    <text x="${M}" y="${A - 4}" font-size="11" fill="currentColor" opacity=".7">${dataBr(lista[0].dia).slice(0, 5)}</text>
    <text x="${L - M}" y="${A - 4}" font-size="11" fill="currentColor" opacity=".7" text-anchor="end">${dataBr(lista[lista.length - 1].dia).slice(0, 5)}</text>
  </svg>`;
}

/** Métricas: peso e circunferências guardados só neste aparelho, com resumo, gráfico e histórico. */
export function renderMetricas(el: HTMLElement, ctx: Contexto, tipo: TipoMetrica = 'peso'): void {
  const hoje = diaLocal(ctx.agora());
  const def = METRICAS[tipo];
  const lista = ctx.metricas.todos(tipo);
  const r = resumo(lista);
  const doDia = lista.find((p) => p.dia === hoje);
  el.innerHTML = `
    <h1>Métricas</h1>
    <div class="abas-metricas" role="group" aria-label="Escolha a medida">
      ${(Object.keys(METRICAS) as TipoMetrica[]).map((t) => `<button type="button" data-metrica="${t}" ${t === tipo ? 'aria-pressed="true"' : 'aria-pressed="false"'}>${METRICAS[t].rotulo}</button>`).join('')}
    </div>
    <div class="cartao">
      <h2>${def.rotulo}</h2>
      <form novalidate>
        <p><label for="valor"><strong>${def.rotulo} hoje (${def.unidade})</strong></label></p>
        <p><input id="valor" name="valor" type="text" inputmode="decimal" autocomplete="off" placeholder="Ex.: ${def.exemplo}" value="${doDia ? String(doDia.valor).replace('.', ',') : ''}"></p>
        <p class="status" role="alert" data-testid="erro"></p>
        <button class="botao" type="submit">Registrar</button>
      </form>
      <small>${def.dica} Os números oscilam de um dia para o outro; o que importa é a tendência. Os registros ficam só neste aparelho.</small>
    </div>
    ${r
      ? `<div class="cartao" data-testid="resumo">
          <p><strong>Atual:</strong> ${fmt(r.atual, tipo)} <small>(${dataBr(r.ultimoDia)})</small></p>
          ${r.registros > 1 ? `<p><strong>Desde o início (${fmt(r.inicial, tipo)}):</strong> ${sinal(r.variacao, tipo)}</p>` : ''}
          ${lista.length > 1 ? grafico(lista, tipo) : '<small>Com o segundo registro aparece o gráfico.</small>'}
        </div>
        <div class="cartao"><h2>Histórico</h2><ul class="historico-peso">
          ${[...lista].reverse().map((p) => `<li><span class="texto-mais"><strong>${fmt(p.valor, tipo)}</strong><small>${dataBr(p.dia)}</small></span><button type="button" class="apagar" data-apagar="${p.dia}" aria-label="Apagar o registro de ${dataBr(p.dia)}">Apagar</button></li>`).join('')}
        </ul></div>`
      : `<div class="cartao"><p>Registre ${tipo === 'peso' ? 'seu primeiro peso' : `sua primeira medida de ${def.rotulo.toLowerCase()}`} para acompanhar a evolução.</p></div>`}`;

  el.querySelectorAll<HTMLButtonElement>('button[data-metrica]').forEach((b) =>
    b.addEventListener('click', () => renderMetricas(el, ctx, b.dataset.metrica as TipoMetrica)),
  );
  el.querySelector('form')!.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const v = lerValor((el.querySelector('input[name=valor]') as HTMLInputElement).value, tipo);
    if (v === null) {
      el.querySelector('[data-testid=erro]')!.textContent = `Digite um valor válido em ${def.unidade}, por exemplo ${def.exemplo}.`;
      return;
    }
    ctx.metricas.set(tipo, registrar(ctx.metricas.todos(tipo), hoje, v));
    renderMetricas(el, ctx, tipo);
  });
  el.querySelectorAll<HTMLButtonElement>('button[data-apagar]').forEach((b) =>
    b.addEventListener('click', () => {
      ctx.metricas.set(tipo, remover(ctx.metricas.todos(tipo), b.dataset.apagar!));
      renderMetricas(el, ctx, tipo);
    }),
  );
}
