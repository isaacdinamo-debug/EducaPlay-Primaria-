#!/bin/zsh
# uso: generar.sh <nombre> <inicio> <fin> <prompt>
higgsfield generate create seedance_2_0_mini --prompt "$4" --start-image "$2" --end-image "$3" --duration 4 --resolution 720p --aspect_ratio 1:1 --generate_audio false --wait --wait-timeout 20m --json > /tmp/hf-$1.json 2>&1
u=$(/usr/local/bin/python3 -c "import json,re,sys;s=open('/tmp/hf-$1.json').read();m=re.findall(r'https://[^\"]+\.mp4',s);print(m[0] if m else '')")
[ -n "$u" ] && curl -sL "$u" -o originales/$1.mp4 && echo "$1 ok" || { echo "$1 falla"; tail -5 /tmp/hf-$1.json; }
