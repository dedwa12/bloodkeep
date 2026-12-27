# The whole game as one offline page: python3 bundle.py out.html
import os,re,sys
g=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','game')
s=open(os.path.join(g,'index.html'),encoding='utf-8').read()
s=re.sub(r'<link rel="artifact-thumbnail"[^>]*>\n?','',s)
s,n=re.subn(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+open(os.path.join(g,m[1]),encoding='utf-8').read().replace('</script','<\\/script')+'\n</script>',s)
open(sys.argv[1],'w',encoding='utf-8').write(s);print(n,'scripts',len(s)//1024,'KB')
