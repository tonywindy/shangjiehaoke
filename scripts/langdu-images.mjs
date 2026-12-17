// 运行 node scripts/langdu-images.mjs [课文 id ...] 重新生成发布用图片。需安装 libwebp 的 cwebp。
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = id => JSON.parse(readFileSync(root + 'public/langdu/lessons/' + id + '.json', 'utf8'));
const ids = process.argv.slice(2);
for (const id of ids.length ? ids : read('index').books.flatMap(book => book.lessons)) {
  const lesson = read(id);
  const images = new Set([lesson.image, ...lesson.paragraphs.flatMap(p => p.sentences.map(s => s.image))]);
  mkdirSync(root + 'public/langdu/images/' + id, { recursive: true });
  for (const path of [...images, lesson.cover]) {
    if (!path) continue;
    const original = path.replace(/(-cover)?\.webp$/, '.jpg');
    const options = path === lesson.cover ? ['-resize', '640', '0', '-q', '78'] : ['-resize', '1280', '0', '-q', '80'];
    execFileSync('cwebp', ['-quiet', '-sharp_yuv', '-m', '5', ...options,
      root + 'assets/langdu/' + original, '-o', root + 'public/langdu/' + path]);
  }
}
