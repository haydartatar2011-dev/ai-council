from html.parser import HTMLParser
from pathlib import Path
import subprocess
import tempfile

html = Path("index.html").read_text(encoding="utf-8")

class Check(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.scripts = []
        self.in_script = False
        self.current_script = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "script" and not attrs.get("src"):
            self.in_script = True
            self.current_script = []

    def handle_data(self, data):
        if self.in_script:
            self.current_script.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.in_script:
            self.scripts.append("".join(self.current_script))
            self.in_script = False

parser = Check()
parser.feed(html)
required = {"question", "make", "copyPrompt", "chatgptPrompt", "geminiPrompt", "claudePrompt", "chatgpt", "gemini", "claude", "summary", "combine", "copySummary", "reset", "finalAnswer"}
missing = required - parser.ids
if missing:
    raise SystemExit("Missing required UI elements: " + ", ".join(sorted(missing)))
if len(parser.scripts) != 1:
    raise SystemExit(f"Expected one inline script, found {len(parser.scripts)}")

with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as f:
    f.write(parser.scripts[0])
    js_path = f.name

subprocess.run(["node", "--check", js_path], check=True)
print("PASS: required interface elements exist; inline JavaScript syntax is valid.")
