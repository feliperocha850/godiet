export type Registro = { dia: string; valor: number };

export type TipoMetrica = 'peso' | 'cintura' | 'abdomen' | 'quadril' | 'braco' | 'coxa';

export const METRICAS: Record<TipoMetrica, { rotulo: string; unidade: 'kg' | 'cm'; min: number; max: number; exemplo: string; dica: string }> = {
  peso: { rotulo: 'Peso', unidade: 'kg', min: 20, max: 400, exemplo: '82,4', dica: 'Pese-se sempre no mesmo horário, de preferência de manhã.' },
  cintura: { rotulo: 'Cintura', unidade: 'cm', min: 30, max: 250, exemplo: '84', dica: 'Meça na parte mais estreita do tronco, sem apertar a fita.' },
  abdomen: { rotulo: 'Abdômen', unidade: 'cm', min: 30, max: 250, exemplo: '92', dica: 'Meça na altura do umbigo, sem apertar a fita.' },
  quadril: { rotulo: 'Quadril', unidade: 'cm', min: 40, max: 250, exemplo: '102', dica: 'Meça na parte mais larga do quadril.' },
  braco: { rotulo: 'Braço', unidade: 'cm', min: 10, max: 100, exemplo: '32', dica: 'Meça o braço relaxado, no ponto médio entre ombro e cotovelo.' },
  coxa: { rotulo: 'Coxa', unidade: 'cm', min: 20, max: 150, exemplo: '58', dica: 'Meça no ponto médio entre o quadril e o joelho.' },
};

export type ResumoMetrica = { atual: number; inicial: number; variacao: number; ultimoDia: string; registros: number };

const DIA = /^\d{4}-\d{2}-\d{2}$/;
const arredonda = (n: number) => Math.round(n * 10) / 10;

/** Lê o valor digitado ("82,4", "84 cm"). Devolve null se não for número ou estiver fora da faixa plausível da métrica. */
export function lerValor(texto: string, tipo: TipoMetrica): number | null {
  const m = texto.replace(',', '.').match(/^\s*(\d+(?:\.\d+)?)\s*(?:kg|cm)?\s*$/i);
  if (!m) return null;
  const v = arredonda(Number(m[1]));
  const { min, max } = METRICAS[tipo];
  return v >= min && v <= max ? v : null;
}

/** Registra o valor do dia (troca se o dia já existe) e mantém a lista em ordem de data. Não altera a recebida. */
export function registrar(lista: Registro[], dia: string, valor: number): Registro[] {
  if (!DIA.test(dia) || !Number.isFinite(valor)) return lista;
  return [...lista.filter((p) => p.dia !== dia), { dia, valor: arredonda(valor) }].sort((a, b) => a.dia.localeCompare(b.dia));
}

export function remover(lista: Registro[], dia: string): Registro[] {
  return lista.filter((p) => p.dia !== dia);
}

/** Números do resumo; sem registros devolve null. A variação é só a diferença, sem juízo de valor. */
export function resumo(lista: Registro[]): ResumoMetrica | null {
  if (!lista.length) return null;
  const primeiro = lista[0];
  const ultimo = lista[lista.length - 1];
  return { atual: ultimo.valor, inicial: primeiro.valor, variacao: arredonda(ultimo.valor - primeiro.valor), ultimoDia: ultimo.dia, registros: lista.length };
}
