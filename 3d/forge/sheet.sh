# sheet.sh out cell name[:frames[:yaw[:zoom[:cy]]]] ...
o=$1;s=$2;shift 2;i=0;for a in "$@";do IFS=: read n f y z c <<< "$a";node view.mjs $n /tmp/sh_$(printf %02d $i).jpg "$f" "${y:-0.5}" $s ${z:-1} ${c:-0} >/dev/null & i=$((i+1));[ $((i%5)) = 0 ] && wait;done;wait
python3 - $o $i <<'P'
import sys;from PIL import Image
I=[Image.open(f'/tmp/sh_{i:02d}.jpg') for i in range(int(sys.argv[2]))];W=1800;x=y=r=0;pos=[]
for i in I:
    if x+i.width>W:x=0;y+=r;r=0
    pos.append((x,y));x+=i.width;r=max(r,i.height)
S=Image.new('RGB',(W,y+r))
for i,p in zip(I,pos):S.paste(i,p)
S.save(sys.argv[1],quality=88)
P
