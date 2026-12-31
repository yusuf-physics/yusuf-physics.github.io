import sys,json
hub=sys.argv[1] if len(sys.argv)>1 else '#'
c=open('core.js').read();core=c[c.index('/*CORE-START*/'):c.index('/*CORE-END*/')]
cat=json.dumps(open('catalog.txt').read(),ensure_ascii=False).replace('</','<\\/')
t=open('template.html').read().replace('/*CORE*/',core).replace('__STATIC__',open('static.json').read()).replace('__HUB__',hub).replace('"__CAT__"',cat)
open('index.html','w').write(t);print(len(t))
