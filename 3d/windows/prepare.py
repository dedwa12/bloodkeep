"""Copies the game into app/, with its fonts stored locally and the desktop extras added."""
import os, re, shutil
here = os.path.dirname(os.path.abspath(__file__))
game, app = os.path.join(here, '..', 'game'), os.path.join(here, 'app')
shutil.rmtree(app, ignore_errors=True)
shutil.copytree(game, app)
os.remove(os.path.join(app, 'thumb.jpg'))
os.mkdir(os.path.join(app, 'fonts'))
css = ''
for family, slug, weights in (('Grenze', 'grenze', (500, 700)), ('Grenze Gotisch', 'grenze-gotisch', (500, 700, 900))):
    pkg = os.path.join(here, 'node_modules', '@fontsource', slug)
    shutil.copy(os.path.join(pkg, 'LICENSE'), os.path.join(app, 'fonts', slug + '-LICENSE.txt'))
    for w in weights:
        f = f'{slug}-latin-{w}-normal.woff2'
        shutil.copy(os.path.join(pkg, 'files', f), os.path.join(app, 'fonts', f))
        css += f'@font-face{{font-family:"{family}";font-weight:{w};src:url(fonts/{f}) format("woff2")}}\n'
css += '#title .deskquit{position:absolute;top:20px;right:20px;z-index:2;padding-inline:18px}\n'
page = os.path.join(app, 'index.html')
s = open(page, encoding='utf-8').read()
s = re.sub(r'<link rel="artifact-thumbnail"[^>]*>\n?', '', s)
s, n = re.subn(r'<link rel="preconnect"[^>]*>\s*<link href="https://fonts\.googleapis[^>]*>', lambda m: '<style>\n' + css + '</style>', s)
assert n == 1, 'font link not found'
i = s.rindex('</script>') + len('</script>')
s = s[:i] + '\n<script src="desktop.js"></script>' + s[i:]
assert 'https://' not in s, 'the page still needs the internet'
open(page, 'w', encoding='utf-8').write(s)
shutil.copy(os.path.join(here, 'desktop.js'), app)
