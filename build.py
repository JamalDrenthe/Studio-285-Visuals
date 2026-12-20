from pathlib import Path
src=Path('src')
base=(src/'shell.html').read_text()
scripts='\n'.join((src/x).read_text() for x in ['catalog.js','scenes.js','cymatics.js','nodes.js','render.js','app.js'])
style=(src/'style.css').read_text()
Path('index.html').write_text(base.replace('/* STYLES */',style).replace('/* APPLICATION */',scripts.replace('</script','<\\/script')))
