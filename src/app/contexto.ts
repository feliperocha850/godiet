import type { Cardapio, CheckIn, Mensagem } from '../domain/types';
import type { Plano, Progresso } from '../domain/planos';
import type { Registro, TipoMetrica } from '../domain/metricas';

export type Preferencias = {
  kcal: number | null;
  trocas: Record<string, string>;
  hortalicas: string[];
  incluirSubstitutas: boolean;
};

export const PREFS_VAZIAS: Preferencias = { kcal: null, trocas: {}, hortalicas: [], incluirSubstitutas: false };

/** Tudo de que as telas precisam; em produção vem do Supabase/localStorage, nos testes é falso. */
export interface Contexto {
  cardapios: Record<number, Cardapio>;
  versiculos: Mensagem[];
  incentivos: Mensagem[];
  reflexoes: Mensagem[];
  planos: Plano[];
  /** Progresso nos planos de devocional (guardado no aparelho, por conta). */
  progressoPlanos: { get(): Progresso; set(p: Progresso): void };
  /** Peso e circunferências (guardados no aparelho, por conta). */
  metricas: { todos(tipo: TipoMetrica): Registro[]; set(tipo: TipoMetrica, l: Registro[]): void };
  prefs: { get(): Preferencias; set(p: Preferencias): void };
  checkins: {
    get(dia: string): CheckIn | null;
    todos(): CheckIn[];
    salvar(c: CheckIn): Promise<'salvo' | 'pendente' | 'recusado'>;
  };
  memoria: { get(k: string): string | null; set(k: string, v: string): void };
  agora(): Date;
  rng(): number;
  linkAulas: string;
}
