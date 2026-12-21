import sys
hub=sys.argv[1] if len(sys.argv)>1 else '#'
c=open('core.js').read();core=c[c.index('/*CORE-START*/'):c.index('/*CORE-END*/')]
t=open('template.html').read().replace('/*CORE*/',core).replace('__STATIC__',open('static.json').read()).replace('__WPP__',open('wpp.json').read()).replace('__HUB__',hub)
open('index.html','w').write(t);print(len(t))
