#!/usr/bin/env python3
"""3d-shorts audio: synthesised music bed (ducked by the voice), SFX from out/plan/sound_events.json, whooshes on hard cuts.
python3 audio_mix.py <episode_dir> [--mood tense|warm|wonder|dark] [--bpm 84] [--dur 57.0]  -> <episode_dir>/audio/premix.wav
(build.sh then loudnorms to -14 LUFS and muxes). Add SFX names in SFX below; unknown names fall back to a soft click."""
import numpy as np, json, wave, subprocess, sys, argparse, os
ap=argparse.ArgumentParser(); ap.add_argument('ep'); ap.add_argument('--mood',default='tense'); ap.add_argument('--bpm',type=float,default=84); ap.add_argument('--dur',type=float,default=None); a=ap.parse_args()
EP=os.path.abspath(a.ep); film=json.load(open(EP+'/film.json'))
DUR=a.dur or float((film.get('end') or {}).get('s', 57.0)); SR=44100; N=int(SR*DUR); rng=np.random.default_rng(7)
def rd(p):
    w=wave.open(p); n=w.getnframes(); ch=w.getnchannels(); x=np.frombuffer(w.readframes(n),np.int16).astype(np.float32)/32768
    sr=w.getframerate(); x=x.reshape(-1,ch).mean(1)
    if sr!=SR:
        x=np.interp(np.arange(int(len(x)*SR/sr))*sr/SR,np.arange(len(x)),x)
    return x
voice=rd(EP+'/voice/voice.wav')
V=np.zeros(N,np.float32); V[:min(N,len(voice))]=voice[:N]
t=np.arange(N)/SR
# --- music: Am-F-C-G pad + soft pluck arpeggio, 84 bpm
bpm=a.bpm; beat=60/bpm
CH={'tense':[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],'dark':[[57,60,64],[56,59,64],[53,57,60],[52,56,59]],
    'warm':[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],'wonder':[[62,66,69],[59,62,66],[55,59,62],[57,61,64]]}
chords=CH.get(a.mood,CH['tense'])
f=lambda m:440*2**((m-69)/12)
M=np.zeros(N,np.float32)
bar=beat*4
for i in range(int(DUR/bar)+1):
    c=chords[i%4]; s=int(i*bar*SR); e=min(N,int((i+1)*bar*SR)+int(0.4*SR))
    tt=np.arange(e-s)/SR
    env=np.minimum(1,tt/0.5)*np.exp(-np.maximum(0,tt-bar)*6)
    for m in c:
        M[s:e]+=0.05*env*(np.sin(2*np.pi*f(m-12)*tt)+0.4*np.sin(2*np.pi*f(m)*tt+0.3*np.sin(2*np.pi*3*tt)))
    for k in range(8):
        ts=int((i*bar+k*beat/2)*SR)
        if ts>=N: break
        n=int(0.5*SR); te=min(N,ts+n); tt2=np.arange(te-ts)/SR; m=c[k%3]+12
        M[ts:te]+=0.05*np.exp(-tt2*7)*np.sin(2*np.pi*f(m)*tt2)*(1 if k%2==0 else .6)
    kick=int((i*bar)*SR)
    for kk in (0,2):
        ts=int((i*bar+kk*beat)*SR); n=int(0.25*SR); te=min(N,ts+n)
        if ts>=N: break
        tt3=np.arange(te-ts)/SR; M[ts:te]+=0.16*np.sin(2*np.pi*(55+90*np.exp(-tt3*30))*tt3)*np.exp(-tt3*14)
M*=np.minimum(1,t/1.5)*np.minimum(1,(DUR-t)/2.5)
# duck by voice energy
env=np.abs(V); k=int(0.12*SR); env=np.convolve(env,np.ones(k)/k,'same'); env=np.convolve(env,np.ones(k*3)/(k*3),'same')
duck=1-0.62*np.clip(env/0.06,0,1)
M*=duck*1.0
# --- sfx
S=np.zeros(N,np.float32)
def add(x,at,g=1.0):
    s=int(at*SR); e=min(N,s+len(x));
    if s<N: S[s:e]+=g*x[:e-s]
def tone(fr,d,dec,amp=1):
    tt=np.arange(int(d*SR))/SR; return amp*np.sin(2*np.pi*fr*tt)*np.exp(-tt*dec)
def noise(d,lp=0.05):
    x=rng.standard_normal(int(d*SR)).astype(np.float32); a=np.zeros_like(x); y=0
    for i in range(len(x)): y+=lp*(x[i]-y); a[i]=y
    return a
ev=json.load(open(EP+'/out/plan/sound_events.json'))
for e in ev:
    if e['name']=='coin_drop':
        for j,(fr,dl) in enumerate([(2637,0),(3520,0.09),(2093,0.2)]): add(tone(fr,0.5,9,.35)+tone(fr*2.7,0.5,14,.12),e['t']+dl,1)
    elif e['name']=='train_leave':
        d=3.0; tt=np.arange(int(d*SR))/SR; ch=(np.sin(2*np.pi*3.2*tt)>0.6)*1.0
        n=noise(d,0.08)*(0.5+0.5*ch)*np.minimum(1,tt/0.3)*np.exp(-tt*0.6)
        add(n*1.6,e['t']); add(tone(392,1.4,1.8,.18)*np.minimum(1,np.arange(int(1.4*SR))/SR/0.1),e['t']+0.2)
    elif e['name']=='sting_low':
        tt=np.arange(int(1.6*SR))/SR; add((np.sin(2*np.pi*(46+30*np.exp(-tt*5))*tt)*np.exp(-tt*2.2)*.9+0.25*noise(1.6,.02)*np.exp(-tt*5)),e['t'],1)
    elif e['name']=='whoosh':
        d=0.5; tt=np.arange(int(d*SR))/SR; add(noise(d,0.2)*np.sin(np.pi*tt/d)**2*1.4,e['t']-0.3,1)
    elif e['name']=='hit':
        tt=np.arange(int(0.6*SR))/SR; add(np.sin(2*np.pi*(80+120*np.exp(-tt*25))*tt)*np.exp(-tt*9)+0.3*noise(0.6,.15)*np.exp(-tt*30),e['t'],1)
    else:
        add(tone(1800,0.15,40,.25),e['t'],1)
# whooshes on hard cuts
cam=json.load(open(EP+'/out/plan/camera_baked.json'))['frames']
for fr in cam:
    if fr.get('cut') and fr['f']>0:
        d=0.28; tt=np.arange(int(d*SR))/SR; w=noise(d,0.25)*np.sin(np.pi*tt/d)**2; add(w*1.2,fr['f']/30-0.22,1)
mix=V*1.0+M*0.9+S*0.8
p=np.max(np.abs(mix)); mix=mix/max(1,p*1.05)
pcm=(mix*32767).astype(np.int16)
os.makedirs(EP+'/audio',exist_ok=True); w=wave.open(EP+'/audio/premix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('ok',len(ev),'events')
