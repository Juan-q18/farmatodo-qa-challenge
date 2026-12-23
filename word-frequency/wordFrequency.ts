/// <reference types="node" />
import { readFileSync } from 'node:fs';

export interface TextAnalysis {
  words: number;
  characters: number;
  frequencies: [string, number][];
}

export function analyzeText(text: string): TextAnalysis {
  // Caracteres: todos menos los saltos de línea, contados como los ve el usuario
  // (un emoji compuesto como 👍🏽 cuenta como 1)
  const segmenter = new Intl.Segmenter('es', { granularity: 'grapheme' });
  const characters = [...segmenter.segment(text.replace(/[\r\n]/g, ''))].length;

  // Palabras: letras o números, con apóstrofo o guion en el medio (don't, e-commerce)
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) ?? [];

  // Libreta: cuántas veces aparece cada palabra
  const counts = new Map<string, number>();
  for (const word of tokens) {
    const previous = counts.get(word) ?? 0;
    counts.set(word, previous + 1);
  }

  // Orden: más repetidas primero; en empate, alfabético
  const frequencies = [...counts.entries()].sort(
    ([wordA, countA], [wordB, countB]) => countB - countA || wordA.localeCompare(wordB),
  );

  return { words: tokens.length, characters, frequencies };
}

export function formatReport(analysis: TextAnalysis): string {
  return [
    `${analysis.words} words`,
    `${analysis.characters} characters`,
    ...analysis.frequencies.map(([word, count]) => `${word}: ${count}`),
  ].join('\n');
}

const filePath = process.argv[2];

if (!filePath) {
  console.error('Uso: npx tsx word-frequency/wordFrequency.ts <archivo.txt>');
  process.exit(1);
}

const text = readFileSync(filePath, 'utf-8');
console.log(formatReport(analyzeText(text))); 