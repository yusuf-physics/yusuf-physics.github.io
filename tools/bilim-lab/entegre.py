import sys,re,os,glob
"""Bir simülasyonu siteye ve ana sayfaya bağlar. Kullanım (depo kökünden):
  python3 tools/bilim-lab/entegre.py NN <artifact-URL> "{tarih:'...',baslik:'...',ozet:'...'}" "<TR tablo satırı>" "<EN tablo satırı>" <yazı tarihi ISO>
links.json, hub/topics.js, hub/data.js D[NN], bilim-lab.md tabloları ve yazı tarihlerini günceller, NN/index.html'i siler."""
nn,url,dent,trrow,enrow,date=sys.argv[1:7]
os.chdir('/home/user/yusuf-physics.github.io/tools/bilim-lab')
s=open('links.json').read().rstrip().rstrip('}').rstrip()
if url not in s: s+=',\n "'+url+'": "/bilim-lab/'+nn+'/"\n}\n';open('links.json','w').write(s)
t=open('hub/topics.js').read();m=re.search(r'\['+str(int(nn))+r', "[^"]*", "[^"]*", null\]',t);
if m: t=t.replace(m.group(0),m.group(0)[:-5]+'"'+url+'"]');open('hub/topics.js','w').write(t)
d=open('hub/data.js').read()
if ','+str(int(nn))+':{' not in d:
    ks=[int(k) for k in re.findall(r'^,?(\d+):\{tarih',d,flags=re.M) if int(k)<int(nn)];prev=str(max(ks))
    i=d.index(','+prev+':{') if ','+prev+':{' in d else d.index(prev+':{');j=d.index('}',i)+1
    d=d[:j]+'\n,'+str(int(nn))+':'+dent+d[j:];open('hub/data.js','w').write(d)
for f,r in [('../../content/tr/posts/bilim-lab.md',trrow),('../../content/en/posts/bilim-lab.md',enrow)]:
    L=open(f).read().split('\n')
    if r not in L:
        rows=[(k,int(re.match(r'\| (\d+) \|',l).group(1))) for k,l in enumerate(L) if re.match(r'\| \d+ \|',l)]
        below=[k for k,n in rows if n<int(nn)];L.insert((max(below) if below else rows[0][0]-1)+1,r);open(f,'w').write('\n'.join(L))
for f in glob.glob('../../content/*/posts/bilim-lab-'+nn+'-*.md'):
    c=open(f).read();c=re.sub(r'^date: .*$','date: '+date,c,count=1,flags=re.M);open(f,'w').write(c)
if os.path.exists(nn+'/index.html'): os.remove(nn+'/index.html')
print('ok')
