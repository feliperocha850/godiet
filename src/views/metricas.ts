import type { Contexto } from '../app/contexto';
import { lerPeso, registrarPeso, removerPeso, resumoPeso, type Pesagem } from '../domain/metricas';
import { diaLocal } from '../domain/streak';

const kg = (n: number) => `${n.toFixed(1).replace('.', ',')} kg`;
const dataBr = (d: string) => d.split('-').reverse().join('/');
const sinal = (n: number) => (n > 0 ? `+${kg(n)}` : n < 0 ? `−${kg(Math.abs(n))}` : kg(0));

function grafico(lista: Pesagem[]): string {
  const L = 320, A = 150, M = 24;
  const pesos = lista.map((p) => p.kg);
  const min = Math.min(...pesos), max = Math.max(...pesos);
  const folga = Math.max((max - min) * 0.2, 0.5);
  const lo = min - folga, hi = max + folga;
  const x = (i: number) => M + (i * (L - 2 * M)) / (lista.length - 1);
  const y = (v: number) => A - M - ((v - lo) / (hi - lo)) * (A - 2 * M);
  const pontos = lista.map((p, i) => `${x(i).toFixed(1)},${y(p.kg).toFixed(1)}`);
  return `<svg class="grafico-peso" viewBox="0 0 ${L} ${A}" role="img" aria-label="Evolução do peso, de ${kg(lista[0].kg)} a ${kg(lista[lista.length - 1].kg)}">
    <polyline points="${pontos.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pontos.map((p) => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3.5" fill="currentColor"/>`).join('')}
    <text x="${M}" y="${A - 4}" font-size="11" fill="currentColor" opacity=".7">${dataBr(lista[0].dia).slice(0, 5)}</text>
    <text x="${L - M}" y="${A - 4}" font-size="11" fill="currentColor" opacity=".7" text-anchor="end">${dataBr(lista[lista.length - 1].dia).slice(0, 5)}</text>
  </svg>`;
}

/** Métricas: registro de peso guardado só neste aparelho, com resumo, gráfico e histórico. */
export function renderMetricas(el: HTMLElement, ctx: Contexto): void {
  const hoje = diaLocal(ctx.agora());
  const lista = ctx.pesos.todos();
  const r = resumoPeso(lista);
  el.innerHTML = `
    <h1>Métricas</h1>
    <div class="cartao">
      <h2>Peso</h2>
      <form novalidate>
        <p><label for="peso"><strong>Seu peso hoje (kg)</strong></label></p>
        <p><input id="peso" name="peso" type="text" inputmode="decimal" autocomplete="off" placeholder="Ex.: 82,4" value="${lista.find((p) => p.dia === hoje)?.kg.toString().replace('.', ',') ?? ''}"></p>
        <p class="status" role="alert" data-testid="erro"></p>
        <button class="botao" type="submit">Registrar</button>
      </form>
      <small>Pese-se sempre no mesmo horário, de preferência de manhã. O peso oscila de um dia para o outro; o que importa é a tendência. Os registros ficam só neste aparelho.</small>
    </div>
    ${r
      ? `<div class="cartao" data-testid="resumo">
          <p><strong>Atual:</strong> ${kg(r.atual)} <small>(${dataBr(r.ultimoDia)})</small></p>
          ${r.registros > 1 ? `<p><strong>Desde o início (${kg(r.inicial)}):</strong> ${sinal(r.variacao)}</p>` : ''}
          ${lista.length > 1 ? grafico(lista) : '<small>Com o segundo registro aparece o gráfico.</small>'}
        </div>
        <div class="cartao"><h2>Histórico</h2><ul class="historico-peso">
          ${[...lista].reverse().map((p) => `<li><span class="texto-mais"><strong>${kg(p.kg)}</strong><small>${dataBr(p.dia)}</small></span><button type="button" class="apagar" data-apagar="${p.dia}" aria-label="Apagar o registro de ${dataBr(p.dia)}">Apagar</button></li>`).join('')}
        </ul></div>`
      : '<div class="cartao"><p>Registre seu primeiro peso para acompanhar a evolução.</p></div>'}`;

  el.querySelector('form')!.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const valor = lerPeso((el.querySelector('input[name=peso]') as HTMLInputElement).value);
    if (valor === null) {
      el.querySelector('[data-testid=erro]')!.textContent = 'Digite um peso válido em kg, por exemplo 82,4.';
      return;
    }
    ctx.pesos.set(registrarPeso(ctx.pesos.todos(), hoje, valor));
    renderMetricas(el, ctx);
  });
  el.querySelectorAll<HTMLButtonElement>('button[data-apagar]').forEach((b) =>
    b.addEventListener('click', () => {
      ctx.pesos.set(removerPeso(ctx.pesos.todos(), b.dataset.apagar!));
      renderMetricas(el, ctx);
    }),
  );
}
