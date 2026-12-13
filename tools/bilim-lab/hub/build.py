# Ana sayfa artifact'i: python3 build.py  -> hub/index.html
import os,re
H=os.path.dirname(os.path.abspath(__file__))
t=open(os.path.join(H,'topics.js')).read();d=open(os.path.join(H,'data.js')).read()
dates=re.findall(r"^\d+:\{tarih:'([^']+)'",d,flags=re.M)
html=open(os.path.join(H,'tpl.html')).read().replace('/*DATA*/',t+'\n'+d).replace('__UPDATED__',dates[-1] if dates else '')
open(os.path.join(H,'index.html'),'w').write(html);print(len(html))
