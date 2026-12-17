// FinMotion: odometer, the rules that are not drawing. Pure; tested in its QA.

const isDigit = (c = '') => c >= '0' && c <= '9';
const numberIn = (text: string) => Number(text.replace(/\D/g, ''));

/** One character of a number on its way from one figure to the next: a digit that rolls, or one that just stands. */
export type Reel =
  | { kind: 'digit'; char: string; from: number; to: number }
  | { kind: 'char'; char: string };

/** How a number shown as `from` becomes `to`, character by character from the right: a digit rolls from its old value to
 *  its new one: forward when the number grew, past 9 if it must (`to` is then more than 9), back when it shrank (past 0:
 *  less than 0); a digit that is new rolls up from 0; anything else (a comma, a unit) just stands. */
export function reels(from: string, to: string): Reel[] {
  const grew = numberIn(to) >= numberIn(from);
  const old = [...from].reverse();
  const rolled = [...to].reverse().map((char, i): Reel => {
    if (!isDigit(char)) return { kind: 'char', char };
    const was = isDigit(old[i]) ? Number(old[i]) : 0;
    const is = Number(char);
    if (grew) return { kind: 'digit', char, from: was, to: is < was ? is + 10 : is };
    return { kind: 'digit', char, from: was, to: is > was ? is - 10 : is };
  });
  return rolled.reverse();
}
