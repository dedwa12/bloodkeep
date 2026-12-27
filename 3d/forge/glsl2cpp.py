# Translates one creature's GLSL into C++ and compiles it to a shared library.
import re,sys,subprocess,os
here=os.path.dirname(os.path.abspath(__file__));site=[0]
def conv(s,instr):
    s=re.sub(r'//[^\n]*','',s)
    s=re.sub(r'(?<![\w.])(\d+\.\d*|\.\d+)(e-?\d+)?(?![\w.])',r'\1\2f',s);s=re.sub(r'(?<![\w.])(\d+e-?\d+)(?!\w)',r'\1f',s)
    s=re.sub(r'\bout\s+(vec\d|float)\s+',r'\1& ',s)
    s=re.sub(r'\bvec([234])\(',r'mk\1(',s)
    if instr:
        s=re.sub(r'mk3\(abs\((\w)\.x\)',r'mk3(MX(\1.x)',s)
        def f(m): site[0]+=1;return f'{m[1]}_({site[0]},'
        s=re.sub(r'(?<!float )\b(sph|ell|box|cap|rc|cylX|cylY|cylZ|tor|TAG)\(',f,s)
    s=re.sub(r'^(vec\d|float|int|mat2) (\w+(\[\d+\])?( *=[^;(]*)?[,;])',r'static \1 \2',s,flags=re.M)
    return s
def build(name):
    os.makedirs(f'{here}/build',exist_ok=True)
    c=open(f'{here}/glsl/common.glsl').read();i=c.index('float h31');c=c[i:];j=c.index('// bat wing')
    pre='#define PI 3.14159265f\n'+conv(c[:j],False)
    src=conv(c[j:],True)+conv(open(f'{here}/glsl/{name}.glsl').read(),True)
    open(f'{here}/build/{name}.pre','w').write(pre);open(f'{here}/build/{name}.src','w').write(src)
    so=f'{here}/build/{name}.so'
    r=subprocess.run(['clang++','-O3','-march=native','-ffast-math','-fno-finite-math-only','-std=c++17','-w','-shared','-fPIC',f'-DPRE="{here}/build/{name}.pre"',f'-DSRC="{here}/build/{name}.src"','-x','c++',f'{here}/rt.h','-o',so],capture_output=True,text=True)
    if r.returncode: print(name,r.stderr[:3000]);sys.exit(1)
    return so
if __name__=='__main__':
    for n in sys.argv[1:]: build(n);print(n,'ok')
