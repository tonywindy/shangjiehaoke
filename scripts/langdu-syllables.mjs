// 使用与浏览器相同的拼音库和课文多音字校对规则。
import { readFile } from 'node:fs/promises';
import '../public/langdu/vendor/pinyin-pro.js';

globalThis.window = globalThis;
const { compileLesson, syllableKey } = await import('../public/langdu/js/pinyin.js');
const load = async id => JSON.parse(await readFile(new URL(`../public/langdu/lessons/${id}.json`, import.meta.url)));
const keys = new Set();
const readings = new Map();
for (const book of (await load('index')).books) {
  for (const id of book.lessons) {
    const lesson = await load(id);
    const { tokens, sentences } = compileLesson(lesson);
    for (const token of tokens) {
      const key = syllableKey(token);
      if (!key) throw new Error(`${id}: 缺少读音 ${token.ch}`);
      keys.add(key);
    }
    if (process.argv.includes('--reading')) {
      const add = (text, chars) => {
        const pronunciation = chars.map(syllableKey).join(' ');
        if (readings.has(text) && readings.get(text) !== pronunciation) {
          throw new Error(`同一段文字存在不同注音：${text}`);
        }
        readings.set(text, pronunciation);
      };
      for (const s of sentences) add(s.text, tokens.slice(s.first, s.last + 1));
      for (const title of lesson.words || []) {
        add(title, compileLesson({ title, pinyinOverrides: lesson.pinyinOverrides }).tokens);
      }
    }
  }
}
console.log(JSON.stringify(readings.size ? Object.fromEntries(readings) : [...keys].sort()));
