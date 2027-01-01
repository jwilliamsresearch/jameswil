import { loadJson } from './load';
export interface Text { text: string; cut: number; /** A piece of text, and how many tokens a large model spends on it. */ qwen?: [string, number][] }
let got: Promise<Record<string, Text>> | undefined;
export const texts = () => (got ??= loadJson('texts.json.gz'));
