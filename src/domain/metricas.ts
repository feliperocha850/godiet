export type Pesagem = { dia: string; kg: number };

export type ResumoPeso = { atual: number; inicial: number; variacao: number; ultimoDia: string; registros: number };

const DIA = /^\d{4}-\d{2}-\d{2}$/;
const arredonda = (n: number) => Math.round(n * 10) / 10;

/** Lê o peso digitado ("82,4", "82.4 kg"). Devolve null se não for um peso humano plausível (20 a 400 kg). */
export function lerPeso(texto: string): number | null {
  const m = texto.replace(',', '.').match(/^\s*(\d+(?:\.\d+)?)\s*(?:kg)?\s*$/i);
  if (!m) return null;
  const kg = arredonda(Number(m[1]));
  return kg >= 20 && kg <= 400 ? kg : null;
}

/** Registra o peso do dia (troca o valor se o dia já existe) e mantém a lista em ordem de data. Não altera a recebida. */
export function registrarPeso(lista: Pesagem[], dia: string, kg: number): Pesagem[] {
  if (!DIA.test(dia) || !Number.isFinite(kg)) return lista;
  return [...lista.filter((p) => p.dia !== dia), { dia, kg: arredonda(kg) }].sort((a, b) => a.dia.localeCompare(b.dia));
}

export function removerPeso(lista: Pesagem[], dia: string): Pesagem[] {
  return lista.filter((p) => p.dia !== dia);
}

/** Números para o cartão de resumo; sem registros devolve null. A variação é só a diferença, sem juízo de valor. */
export function resumoPeso(lista: Pesagem[]): ResumoPeso | null {
  if (!lista.length) return null;
  const primeiro = lista[0];
  const ultimo = lista[lista.length - 1];
  return { atual: ultimo.kg, inicial: primeiro.kg, variacao: arredonda(ultimo.kg - primeiro.kg), ultimoDia: ultimo.dia, registros: lista.length };
}
