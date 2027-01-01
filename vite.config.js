import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const basePath = process.env.VITE_BASE_PATH || '/';

function copyStaticGameScripts() {
  const lazyAssets = new Set();
  return {
    name: 'copy-static-game-scripts',
    generateBundle(_, bundle) {
      // The learning view is lazy-loaded. Include its entire import graph in
      // the same offline release even when it has never been opened.
      function include(file) {
        if (lazyAssets.has(file)) return;
        lazyAssets.add(file);
        const chunk = bundle[file];
        if (chunk?.type === 'chunk') chunk.imports.forEach(include);
      }
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === 'chunk' && chunk.facadeModuleId?.replaceAll('\\', '/').endsWith('/teacher-workspace/v07/app.js')) {
          include(chunk.fileName);
        }
      }
    },
    closeBundle() {
      [
        ['caiqi/script.js', 'dist/caiqi/script.js'],
        ['miwen/script.js', 'dist/miwen/script.js'],
        ['teacher-workspace/device-guard.js', 'dist/teacher-workspace/device-guard.js'],
        ['teacher-workspace/access-control.js', 'dist/teacher-workspace/access-control.js'],
      ].forEach(([from, to]) => {
        mkdirSync(resolve(projectRoot, to, '..'), { recursive: true });
        copyFileSync(resolve(projectRoot, from), resolve(projectRoot, to));
      });

      // 静态托管平台会在未知地址返回 404.html，页面内再展示友好的 React 404。
      copyFileSync(
        resolve(projectRoot, 'dist/index.html'),
        resolve(projectRoot, 'dist/404.html'),
      );
      const pages = ['today', 'class', 'tasks', 'review-export', 'profile', 'learning', 'v07/index'];
      const folder = resolve(projectRoot, 'dist/teacher-workspace');
      const favicon = basePath + 'favicon.svg?v=bamboo';
      const resources = new Set([favicon, ...[...lazyAssets].map(file => basePath + file)]);
      const scripts = new Map();
      const assetDir = resolve(projectRoot, 'dist/assets/teacher-runtime');
      mkdirSync(assetDir, { recursive: true });
      for (const name of ['device-guard', 'access-control']) {
        const source = readFileSync(resolve(folder, name + '.js'));
        const file = name + '-' + createHash('sha256').update(source).digest('hex').slice(0, 16) + '.js';
        writeFileSync(resolve(assetDir, file), source);
        scripts.set(name, basePath + 'assets/teacher-runtime/' + file);
      }
      for (const page of pages) {
        const path = resolve(folder, page + '.html');
        let html = readFileSync(path, 'utf8').replace('<head>',
          '<head>\n  <link rel="icon" type="image/svg+xml" href="' + favicon + '">').replace(
          /src="(?:\.\.?\/)?(device-guard|access-control)\.js(?:\?[^"]*)?"/g,
          (_, name) => 'src="' + scripts.get(name) + '"');
        if (basePath === '/') {
          html = html.replace(/href="((?:\.\.\/)?(?:tasks|class|today|profile|review-export|v07\/index))\.html(?=["?#])/g,
            (_, path) => 'href="' + path.replace(/v07\/index$/, 'v07/'));
        }
        writeFileSync(path, html);
        resources.add(page + '.html');
        for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
          if (url.startsWith(basePath + 'assets/')) resources.add(url);
        }
      }
      const worker = readFileSync(resolve(projectRoot, 'teacher-workspace/offline-worker.js'), 'utf8');
      const digest = createHash('sha256').update(worker);
      for (const resource of resources) {
        if (!resource.startsWith('/')) digest.update(readFileSync(resolve(projectRoot, 'dist/teacher-workspace', resource)));
      }
      const version = digest.digest('hex').slice(0, 14);
      for (const page of pages) {
        const path = resolve(folder, page + '.html');
        writeFileSync(path, readFileSync(path, 'utf8').replace('</head>',
          '<meta name="workspace-build" content="' + version + '"></head>'));
      }
      writeFileSync(resolve(projectRoot, 'dist/teacher-workspace/offline-worker.js'),
        worker.replace('__CACHE_VERSION__', version).replace('/* offline assets */', JSON.stringify([...resources])));
    },
  };
}

export default defineConfig({
  plugins: [react(), copyStaticGameScripts()],
  base: basePath,
  publicDir: 'public',
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8787',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(projectRoot, 'index.html'),
        contact: resolve(projectRoot, 'contact.html'),
        works: resolve(projectRoot, 'works.html'),
        chufa: resolve(projectRoot, 'chufa/index.html'),
        caiqi: resolve(projectRoot, 'caiqi/index.html'),
        miwen: resolve(projectRoot, 'miwen/index.html'),
        climb: resolve(projectRoot, 'climb.html'),
        zhouchang: resolve(projectRoot, 'zhouchang.html'),
        shuxueyouxi: resolve(projectRoot, 'shuxueyouxi.html'),
        mubiaoqiang: resolve(projectRoot, 'mubiaoqiang.html'),
        danweihuansuan: resolve(projectRoot, 'danweihuansuan.html'),
        renshixiaoshu: resolve(projectRoot, 'renshixiaoshu.html'),
        santitg: resolve(projectRoot, 'santitg.html'),
        shudui: resolve(projectRoot, 'shudui.html'),
        zuoweibiao: resolve(projectRoot, 'zuoweibiao.html'),
        recite: resolve(projectRoot, 'recite/index.html'),
        yingbi: resolve(projectRoot, 'yingbi.html'),
        shizhen: resolve(projectRoot, 'shizhen.html'),
        lucheng: resolve(projectRoot, 'lucheng/index.html'),
        duichen: resolve(projectRoot, 'duichen.html'),
        zhouchangpingyi: resolve(projectRoot, 'zhouchangpingyi.html'),
        aiMathAssistant: resolve(projectRoot, 'ai-math-assistant/index.html'),
        teacherWorkspace: resolve(projectRoot, 'teacher-workspace/index.html'),
        teacherWorkspaceAccount: resolve(projectRoot, 'teacher-workspace/account.html'),
        teacherWorkspaceAdmin: resolve(projectRoot, 'teacher-workspace/admin.html'),
        teacherWorkspaceTerms: resolve(projectRoot, 'teacher-workspace/terms.html'),
        teacherWorkspaceProfile: resolve(projectRoot, 'teacher-workspace/profile.html'),
        teacherWorkspaceToday: resolve(projectRoot, 'teacher-workspace/today.html'),
        teacherWorkspaceTasks: resolve(projectRoot, 'teacher-workspace/tasks.html'),
        teacherWorkspaceClass: resolve(projectRoot, 'teacher-workspace/class.html'),
        teacherWorkspaceLearning: resolve(projectRoot, 'teacher-workspace/learning.html'),
        teacherWorkspaceReview: resolve(projectRoot, 'teacher-workspace/review-export.html'),
        teacherWorkspaceV07: resolve(projectRoot, 'teacher-workspace/v07/index.html'),
      },
    },
  },
});
