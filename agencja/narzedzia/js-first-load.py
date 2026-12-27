# Rozmiar JS pierwszego ladowania tras z prerenderowanego HTML (.next/server/app/<trasa>.html), surowo i gzip. Uzycie: python3 -I agencja/narzedzia/js-first-load.py index nawyko calculator (z katalogu repo, po npm run build).
import re,sys,os,gzip
for r in sys.argv[1:]:
    h=open(f'.next/server/app/{r}.html').read()
    src=sorted(set(re.findall(r'/_next/(static/[^"\'\s]+?\.js)',h)))
    tot=gz=0;rows=[]
    for s in src:
        b=open('.next/'+s,'rb').read();g=len(gzip.compress(b));tot+=len(b);gz+=g;rows.append((g,len(b),s))
    print(r,len(src),'plikow raw',tot//1024,'kB gzip',gz//1024,'kB')
    for g,l,s in sorted(rows,reverse=True)[:5]: print('  ',g//1024,'kB gz',l//1024,'kB',s)
