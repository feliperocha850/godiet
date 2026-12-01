export type DiaPlano = {
  titulo: string;
  /** Texto da Bíblia Livre (BLIVRE, 2018, CC BY 4.0); o crédito é sempre exibido junto. */
  leitura: { referencia: string; texto: string };
  /** Reflexão, oração e prática são textos nossos. */
  reflexao: string;
  oracao: string;
  pratica: string;
};

export type Plano = {
  id: string;
  titulo: string;
  descricao: string;
  /** true só depois da revisão do Felipe. */
  verificado: boolean;
  dias: DiaPlano[];
};

/** Por plano: índice do dia (começando em 0) → dia do calendário (YYYY-MM-DD) em que foi concluído. */
export type Progresso = Record<string, Record<string, string>>;

export type EstadoPlano =
  | { tipo: 'nao-iniciado'; dia: 0; concluidos: 0 }
  | { tipo: 'disponivel'; dia: number; concluidos: number }
  | { tipo: 'aguardando'; concluidos: number }
  | { tipo: 'concluido' };

/** Um dia novo por dia do calendário; faltar dias não perde o progresso. */
export function estadoDoPlano(plano: Plano, progresso: Progresso, hoje: string): EstadoPlano {
  const feitos = progresso[plano.id] ?? {};
  const concluidos = Object.keys(feitos).length;
  if (concluidos >= plano.dias.length) return { tipo: 'concluido' };
  if (concluidos === 0) return { tipo: 'nao-iniciado', dia: 0, concluidos: 0 };
  if (feitos[String(concluidos - 1)] === hoje) return { tipo: 'aguardando', concluidos };
  return { tipo: 'disponivel', dia: concluidos, concluidos };
}

/** Marca o dia como concluído, só se for o dia de hoje do plano. Devolve um objeto novo, sem alterar o recebido. */
export function concluirDia(progresso: Progresso, plano: Plano, indice: number, hoje: string): Progresso {
  const e = estadoDoPlano(plano, progresso, hoje);
  if ((e.tipo !== 'disponivel' && e.tipo !== 'nao-iniciado') || e.dia !== indice) return progresso;
  return { ...progresso, [plano.id]: { ...(progresso[plano.id] ?? {}), [String(indice)]: hoje } };
}
