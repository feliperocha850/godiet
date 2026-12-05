// Ícones de linha do menu inferior (usam a cor do texto do botão).
const svg = (corpo: string) =>
  `<svg class="icone-menu" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;

export const ICONES_MENU = {
  /** Calendário */
  hoje: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none"/>'),
  /** Cardápio: cartão de menu com garfo */
  cardapio: svg('<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>'),
  /** Lista de compras */
  compras: svg('<path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><path d="m3.8 6.5 1.2 1.2 2-2.4M3.8 12l1.2 1.2 2-2.4M3.8 17.5l1.2 1.2 2-2.4"/>'),
  /** Check-in: círculo com marca de verificado */
  checkin: svg('<circle cx="12" cy="12" r="9"/><path d="m7.8 12.4 3 3 5.6-6.2"/>'),
  /** Planos de devocional: livro aberto */
  planos: svg('<path d="M12 6.5C10.2 5 7.6 4.5 4.5 4.6v12.9c3.1-.1 5.7.4 7.5 1.9 1.8-1.5 4.4-2 7.5-1.9V4.6c-3.1-.1-5.7.4-7.5 1.9z"/><path d="M12 6.5v12.9"/>'),
  /** Aulas: tela com botão de reproduzir */
  aulas: svg('<rect x="3" y="4.5" width="18" height="12.5" rx="2.5"/><path d="m10.3 8.3 4.2 2.45-4.2 2.45z" fill="currentColor"/><path d="M8 20.5h8"/>'),
  /** Mais: três listras */
  mais: svg('<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>'),
  /** Métricas: gráfico de linha */
  metricas: svg('<path d="M4 4.5v15h16"/><path d="m7.5 14.5 3.5-4 3 2.5 4-6"/>'),
  /** Calculadora */
  calculadora: svg('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>'),
  /** Privacidade: escudo */
  privacidade: svg('<path d="M12 3.5 5 6v5.5c0 4.2 2.9 7.4 7 9 4.1-1.6 7-4.8 7-9V6z"/><path d="m9.2 12.2 2 2 3.6-4"/>'),
  /** Sair: porta com seta */
  sair: svg('<path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10"/><path d="M15 8.5 19 12l-4 3.5M19 12H9.5"/>'),
};
