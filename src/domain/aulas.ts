export type Aula = { id: string; titulo: string; dur: string };
export type Modulo = { id: number; titulo: string; aulas: Aula[] };
export type Curso = { titulo: string; comeceAqui: Aula; modulos: Modulo[] };

/** Todas as aulas na ordem do curso: "Comece aqui" primeiro, depois os módulos. */
export function sequencia(curso: Curso): Aula[] {
  return [curso.comeceAqui, ...curso.modulos.flatMap((m) => m.aulas)];
}

export function acharAula(curso: Curso, id: string): { aula: Aula; anterior: Aula | null; proxima: Aula | null; modulo: Modulo | null } | null {
  const seq = sequencia(curso);
  const i = seq.findIndex((a) => a.id === id);
  if (i < 0) return null;
  return { aula: seq[i], anterior: seq[i - 1] ?? null, proxima: seq[i + 1] ?? null, modulo: curso.modulos.find((m) => m.aulas.some((a) => a.id === id)) ?? null };
}

/** Player do YouTube sem cookies de rastreio; só carrega ao tocar. */
export function urlEmbed(id: string): string {
  if (!/^[\w-]{11}$/.test(id)) throw new Error('id de vídeo inválido');
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
}

const CHAVE = 'aulas-assistidas';
export type Memoria = { get(k: string): string | null; set(k: string, v: string): void };

export function lerAssistidas(m: Memoria): string[] {
  try {
    const v = JSON.parse(m.get(CHAVE) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Marca ou desmarca a aula como assistida. Devolve a nova lista. */
export function alternarAssistida(m: Memoria, id: string): string[] {
  const atual = lerAssistidas(m);
  const nova = atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id];
  m.set(CHAVE, JSON.stringify(nova));
  return nova;
}

/** Primeira aula ainda não assistida, na ordem do curso (null se todas foram vistas). */
export function proximaNaoAssistida(curso: Curso, assistidas: string[]): Aula | null {
  return sequencia(curso).find((a) => !assistidas.includes(a.id)) ?? null;
}

/** "9:17" → 557 segundos. */
const segundos = (dur: string) => dur.split(':').reduce((t, n) => t * 60 + Number(n), 0);

/** Soma das durações em minutos, arredondada ("38 min"). */
export function minutosTotal(aulas: Aula[]): number {
  return Math.round(aulas.reduce((t, a) => t + segundos(a.dur), 0) / 60);
}

export const miniatura = (id: string): string => {
  if (!/^[\w-]{11}$/.test(id)) throw new Error('id de vídeo inválido');
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
};
