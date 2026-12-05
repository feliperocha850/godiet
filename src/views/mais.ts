import { ICONES_MENU } from './icones-menu';

type Item = { href: string; icone: string; titulo: string; detalhe: string };

/** Rotas que moram dentro de "Mais" (acendem o botão Mais no menu). */
export const ROTAS_MAIS = ['#/mais', '#/metricas', '#/checkin', '#/calculadora', '#/aulas', '#/privacidade'];

const GRUPOS: { titulo: string; itens: Item[] }[] = [
  {
    titulo: 'Acompanhamento',
    itens: [
      { href: '#/metricas', icone: ICONES_MENU.metricas, titulo: 'Métricas', detalhe: 'Registre seu peso e veja a evolução' },
      { href: '#/checkin', icone: ICONES_MENU.checkin, titulo: 'Check-in', detalhe: 'Como foi seu dia' },
      { href: '#/calculadora', icone: ICONES_MENU.calculadora, titulo: 'Calculadora calórica', detalhe: 'Descubra sua faixa de calorias' },
    ],
  },
  {
    titulo: 'Curso',
    itens: [{ href: '#/aulas', icone: ICONES_MENU.aulas, titulo: 'Aulas e bônus', detalhe: 'Vídeos e PDFs do curso' }],
  },
  {
    titulo: 'Sobre',
    itens: [{ href: '#/privacidade', icone: ICONES_MENU.privacidade, titulo: 'Privacidade e termos', detalhe: 'Como cuidamos dos seus dados' }],
  },
];

/** Tela "Mais": reúne os itens de uso menos frequente para liberar espaço no menu inferior. */
export function renderMais(el: HTMLElement, onSair: () => void): void {
  el.innerHTML = `
    <h1>Mais</h1>
    ${GRUPOS.map(
      (g) => `<section class="grupo-mais"><h2>${g.titulo}</h2><ul class="lista-mais">${g.itens
        .map((i) => `<li><a href="${i.href}">${i.icone}<span class="texto-mais"><strong>${i.titulo}</strong><small>${i.detalhe}</small></span></a></li>`)
        .join('')}</ul></section>`,
    ).join('')}
    <section class="grupo-mais"><h2>Conta</h2><ul class="lista-mais">
      <li><button type="button" data-acao="sair">${ICONES_MENU.sair}<span class="texto-mais"><strong>Sair</strong><small>Encerrar a sessão neste aparelho</small></span></button></li>
    </ul></section>`;
  el.querySelector('[data-acao=sair]')!.addEventListener('click', onSair);
}
