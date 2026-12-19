"""Original, loopable celesta and soft felt-piano score for Frost Branch Letter."""
import numpy as np
import wave, subprocess
from pathlib import Path
SR=44100; BPM=84; B=60/BPM; LENGTH=16*3*B; N=round(LENGTH*SR)
rng=np.random.default_rng(251225)
out=np.zeros((N,2),dtype=np.float64)
def add(sound,start,pan=0):
    pos=round(start*SR); ind=(pos+np.arange(len(sound)))%N
    np.add.at(out[:,0],ind,sound*np.sqrt((1-pan)/2))
    np.add.at(out[:,1],ind,sound*np.sqrt((1+pan)/2))
def note(midi,beat,length=1.4,volume=.1,tone='piano',pan=0):
    f=440*2**((midi-69)/12); t=np.arange(int((length+.95)*SR))/SR
    if tone=='bell':
        y=sum(a*np.sin(2*np.pi*f*ratio*t+ph)*np.exp(-t/d) for ratio,a,d,ph in [(1,.8,1.15,0),(2.006,.22,.45,.4),(3.01,.10,.3,1),(4.12,.050,.18,.3),(5.43,.028,.11,.8)])
        y*=np.minimum(t/.009,1)
    elif tone=='pad':
        y=sum(a*np.sin(2*np.pi*f*r*t) for r,a in [(1,.8),(1.002,.25),(2,.12),(.999,.2)])
        y*=np.minimum(t/.21,1)*np.minimum(np.maximum((length+.85-t)/.75,0),1)
    else:
        y=sum(a*np.sin(2*np.pi*f*ratio*t+ph)*np.exp(-t/d) for ratio,a,d,ph in [(1,.85,.94,0),(2,.27,.47,.35),(3.001,.135,.25,.2),(4.005,.07,.13,1),(5.008,.035,.10,.5)])
        y*=np.minimum(t/.014,1)
    y*=np.minimum(np.maximum((length+.92-t)/.22,0),1)*volume
    add(y,beat*B,pan)
# An original 16-bar, triple-meter winter waltz; melody and harmony are composed here.
chords=[(48,55,64,71),(45,52,60,67),(41,48,57,64),(43,50,59,67),
        (48,55,64,69),(47,55,62,67),(45,52,60,64),(43,50,59,65),
        (41,48,57,64),(43,50,59,62),(40,47,55,62),(45,52,60,67),
        (41,48,60,64),(43,50,62,67),(48,55,64,69),(43,50,59,65)]
melody=[[(0,76,1.1), (1.5,79,.6),(2.25,81,.55)],[(0,79,1.6),(2,76,.8)],
[(0,77,1.15),(1.5,76,.65),(2.25,72,.6)],[(0,74,1.8),(2,71,.6)],
[(0,72,.7),(1,76,.7),(2,79,.8)],[(0,83,1.5),(2,81,.8)],
[(0,79,.7),(1.25,76,.7),(2.2,72,.8)],[(0,74,2.1)],
[(0,81,1.25),(1.5,84,.9)],[(0,83,.65),(1,79,.7),(2,74,.8)],
[(0,76,1.5),(2,79,.7)],[(0,81,1.2),(1.75,76,.85)],
[(0,77,.7),(1,76,.7),(2,72,.8)],[(0,74,1.2),(1.75,79,.8)],
[(0,76,2.25)],[(0,71,.8),(1.5,74,.8)]]
for bar, chord in enumerate(chords):
    x=bar*3
    note(chord[0],x,1.7,.075,'piano',-.24)
    for off,k in [(0.75,1),(1.5,2),(2.25,3)]:
        note(chord[k],x+off,.85,.058,'piano',-.17+(k%2)*.24)
    for j,n in enumerate(chord[1:3]):note(n,x,2.5,.012,'pad',-.28+j*.56)
    for off,m,ln in melody[bar]:note(m,x+off,ln,.084+(.009 if off==0 else 0),'bell',.22)
# Circular stereo room reflections preserve the loop boundary.
dry=out.copy()
for sec,gain in [(.067,.115),(.119,.09),(.181,.08),(.273,.058),(.417,.038),(.619,.023)]:
    out+=np.roll(dry[:,::-1],round(sec*SR),axis=0)*gain
out=np.tanh(out*1.6);out*=.80/max(.8,np.max(np.abs(out)))
p=Path(__file__).parent
with wave.open(str(p/'winter-theme.wav'),'wb') as f:
    f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((out*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(p/'winter-theme.wav'),'-c:a','libmp3lame','-b:a','64k',str(p/'winter-theme.mp3')],check=True)
(p/'winter-theme.wav').unlink()
