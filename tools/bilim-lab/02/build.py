import sys
hub=sys.argv[1] if len(sys.argv)>1 else '#';test=len(sys.argv)>2
c=open('core.js').read();core=c[c.index('/*CORE-START*/'):c.index('/*CORE-END*/')]
t=open('template.html').read().replace('/*CORE*/',core).replace('__NNR__',open('nnr_compare.json').read()).replace('__STATIC__',open('static.json').read()).replace('__BUL__',open('bullard.json').read()).replace('__HUB__',hub)
t=t.replace('__D3__','vendor/package/dist/d3.min.js' if test else 'https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js')
open('index.html','w').write(t);print(len(t))
