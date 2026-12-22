// Ícones de linha das seções (devocional e lista de compras). Usam a cor do texto; o selo de vidro vem de theme.css.
const svg = (nome: string, corpo: string) =>
  `<svg class="icone-secao" data-icone-secao="${nome}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;

const DESENHOS: Record<string, string> = {
  // devocional
  leitura: '<path d="M6 4.5h11a1.5 1.5 0 0 1 1.5 1.5v13H7.5A1.5 1.5 0 0 1 6 17.5z"/><path d="M6 17.5A1.5 1.5 0 0 0 7.5 19h11"/><path d="M12.2 7.5v5.5M9.8 9.6h4.8"/>',
  reflexao: '<path d="M9 18h6M10 21h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.7.5 1.2 1.3 1.2 2.2v.3h4v-.3c0-.9.5-1.7 1.2-2.2A5.5 5.5 0 0 0 12 3.5z"/>',
  oracao: '<path d="M12 4c-1.2 2-2 3.6-2 5.5V13l-2.8 3a1.6 1.6 0 0 0 .3 2.4l3.3 2.2c.8.5 1.2.6 1.2.6s.4-.1 1.2-.6l3.3-2.2a1.6 1.6 0 0 0 .3-2.4L14 13V9.5C14 7.6 13.2 6 12 4z"/><path d="M12 10.5v10"/>',
  pratica: '<path d="M12 21v-8"/><path d="M12 13c0-3.5-2.5-5.5-6.5-5.5 0 3.8 2.5 5.5 6.5 5.5z"/><path d="M12 15c0-3 2.2-5 6-5 0 3.4-2.3 5-6 5z"/>',
  palavra: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
  // um ícone para cada plano
  impulso: '<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/>',
  constancia: '<path d="M4 19h4v-4h4v-4h4V7h4"/><path d="M4 19h16"/>',
  'ira-fome': '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  // lista de compras, por grupo de alimento
  carboidrato: '<path d="M12 21V6"/><path d="M12 9c-2.5 0-4-1.6-4-4 2.5 0 4 1.6 4 4zM12 9c2.5 0 4-1.6 4-4-2.5 0-4 1.6-4 4zM12 15c-2.5 0-4-1.6-4-4 2.5 0 4 1.6 4 4zM12 15c2.5 0 4-1.6 4-4-2.5 0-4 1.6-4 4z"/>',
  proteina: '<ellipse cx="14.5" cy="9.5" rx="5.2" ry="4.2" transform="rotate(-45 14.5 9.5)"/><path d="m10.8 13.2-4.3 4.3"/><circle cx="5.4" cy="16.6" r="1.3"/><circle cx="7.4" cy="18.6" r="1.3"/>',
  gordura: '<path d="M12 3c2.2 0 3.2 2.3 3.6 4.4.3 1.7 2.4 3 2.4 5.6A6 6 0 0 1 12 19a6 6 0 0 1-6-6c0-2.6 2.1-3.9 2.4-5.6C8.8 5.3 9.8 3 12 3z"/><circle cx="12" cy="13.2" r="2.4"/>',
  fruta: '<path d="M12 7.5c-1.2-1-3-1.3-4.4-.6C5.4 8 5 11 6.4 14.2c1 2.4 2.6 5.3 4.4 5.3.7 0 1-.3 1.2-.3s.5.3 1.2.3c1.8 0 3.4-2.9 4.4-5.3 1.4-3.2 1-6.2-1.2-7.3-1.4-.7-3.2-.4-4.4.6z"/><path d="M12 7.5c0-2 .8-3.4 2.4-4"/>',
  vegetal: '<path d="M5 19c0-8 4.5-13.5 14-14 .5 9.5-5 14-14 14z"/><path d="M5 19c3-4 6-6.5 9.5-8.5"/>',
  outro: '<path d="M7 8h10l-1 11.5a1.5 1.5 0 0 1-1.5 1.3h-5A1.5 1.5 0 0 1 8 19.5z"/><path d="M8 8V6.5A1.5 1.5 0 0 1 9.5 5h5A1.5 1.5 0 0 1 16 6.5V8"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
};

/** Ícone de uma seção; nomes desconhecidos ganham o livro (devocional). */
export function iconeSecao(nome: string): string {
  return svg(nome in DESENHOS ? nome : 'leitura', DESENHOS[nome] ?? DESENHOS.leitura);
}
