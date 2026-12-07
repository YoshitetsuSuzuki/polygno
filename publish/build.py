import re,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text(encoding='utf-8')
css=(root/'style.css').read_text(encoding='utf-8')
js=(root/'script.js').read_text(encoding='utf-8')
head=re.search(r'<head>(.*?)</head>',html,re.S).group(1)
body=re.search(r'<body>(.*?)</body>',html,re.S).group(1)
title='<title>PolyGuno</title>'
fonts=re.findall(r'<link rel="preconnect"[^>]*>|<link href="https://fonts[^>]*>',head)
metas=re.findall(r'<meta name="(?:description|claude:viewport-fit-sides)"[^>]*>',head)
body=body.replace('<script src="script.js"></script>','<script>\n'+js+'\n</script>')
out='\n'.join([title,*metas,*fonts,'<style>\n'+css+'\n</style>',body])
(root/'publish'/'polyguno.html').write_text(out,encoding='utf-8')
print(len(out))
