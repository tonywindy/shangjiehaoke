"""Build the public classroom without desktop-only previews, videos or backups."""
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from term.compile_term import catalogue

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[1] / "public" / "grade4-review"


def write(name, text):
    path = SITE / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(re.sub(r"[ \t]+$", "", text, flags=re.M).rstrip() + "\n", encoding="utf-8", newline="\n")


def check(script, name):
    result = subprocess.run(["node", "--check", "-"], input=script.encode("utf-8"),
                            stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if result.returncode:
        raise RuntimeError(f"{name}: {result.stderr.decode('utf-8', 'replace')[:1200]}")


def publish(root):
    def html(name):
        return (root / name).read_text(encoding="utf-8-sig").replace("review.html", "index.html")

    for file in sorted(root.glob("*.html")):
        page = html(file.name)
        name = file.name
        if name == "review.html":
            name = "index.html"
            page = page.replace('<div class="tools">', '<div class="tools"><a href="../works.html">‹ 作品页</a><a href="math-practice.html" class="selfPractice">自主刷题</a>', 1)
        for script in re.findall(r"<script>(.*?)</script>", page, re.S):
            check(script, name)
        write(name, page)

    # The 34 guided pages use one cached runtime. Keep the topic data in its own page.
    shared = None
    for topic in catalogue()[1]:
        if "id" not in topic or topic["id"] in (33, 34, 35):
            continue
        name = "revision/" + topic["key"] + ".html"
        head, rest = html(name).split("<style>", 1)
        css, rest = rest.split("</style>", 1)
        before, body = rest.split("const standalone=", 1)
        data, body = body.split("\n", 1)
        app, end = body.rsplit("</script>", 1)
        check("const standalone=" + data, name)
        if shared is None:
            shared = (css, app)
            check(app, "lesson.js")
            write("revision/lesson.css", css)
            write("revision/lesson.js", "'use strict';\n" + app)
        if shared != (css, app):
            raise ValueError(f"Unexpected runtime change in {name}")
        write(name, head + '<link rel="stylesheet" href="lesson.css">' + before
              + "const standalone=" + data + '</script><script src="lesson.js"></script>' + end)


if __name__ == "__main__":
    with TemporaryDirectory() as directory:
        subprocess.run([sys.executable, str(HERE / "build.py"), directory], check=True)
        publish(Path(directory))
