import re,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text(encoding='utf-8')
css=(root/'style.css').read_text(encoding='utf-8')
js=(root/'script.js').read_text(encoding='utf-8')
head=re.search(r'<head>(.*?)</head>',html,re.S).group(1)
body=re.search(r'<body>(.*?)</body>',html,re.S).group(1)
title='<title>PolyGno</title>'
fonts=re.findall(r'<link rel="preconnect"[^>]*>|<link href="https://fonts[^>]*>',head)
metas=re.findall(r'<meta name="(?:description|claude:viewport-fit-sides)"[^>]*>',head)
body=body.replace('<script src="script.js"></script>','<script>\n'+js+'\n</script>')
pre=['<script>document.documentElement.classList.add("vivid")</script>'] if 'class="vivid"' in html else []
out='\n'.join([*pre,title,*metas,*fonts,'<style>\n'+css+'\n</style>',body])
(root/'publish'/'polygno.html').write_text(out,encoding='utf-8')
print(len(out))

# Vivid variant: same page, <html class="vivid">
vivid=html.replace('<html lang="ja">','<html lang="ja" class="vivid">',1)
vivid=vivid.replace('<meta name="theme-color" content="#0b0d12">','<meta name="theme-color" content="#0e0724">')
vivid=vivid.replace('<title>PolyGno（ポリグノ）','<title>PolyGno（ポリグノ）',1)
(root/'vivid.html').write_text(vivid,encoding='utf-8')
print('vivid.html written', 'class="vivid"' in vivid)
