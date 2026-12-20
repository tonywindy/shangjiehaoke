# 四上数学期末复习

作品页从 `src/data/works-data.js` 链接到 `public/grade4-review/`。网页使用相对路径，适配主域名与 GitHub Pages 的子目录。学生学号、错题和掌握记录仅保存在当前浏览器。

维护时修改本目录内的模板和脚本，六个独立练习的源文件在 `standalone/`。在仓库根目录运行 `python scripts/math-coach/site.py`，用 Python 3.10+ 和 Node 检查拼装后的脚本，同步提交生成的 `public/grade4-review/`。网站构建时直接复制该目录，无需在线生成。线上仅提供课堂功能，不收录试作、剪辑素材和历史备份。

制作中文版离线练习时使用 `python scripts/math-coach/build.py` 和 `python scripts/math-coach/pack_offline.py <输出目录>`。只有同时配套视频目录时才加 `--media`。
