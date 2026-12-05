#!/usr/bin/env python3
"""3d-shorts framing tools (run from $WORK after film_plan.py check has baked out/plan):
  python3 framing.py <episode_dir> diag      per camera station: who is in the caption band (58-76 % of frame height), feet height, head width, % heads cut
  python3 framing.py <episode_dir> wide      search a better camera for every W station (feet ~0.86, heads above the caption band, nobody cut)
  python3 framing.py <episode_dir> close     same for M/C stations (head width M 0.30 / C 0.46, head at 0.43)
It PRINTS suggested pos/aim; you copy them into make_film.py (re-run make_film.py + film_plan.py check, look at stills)."""
import sys, os, json, math
from collections import defaultdict
EP = os.path.abspath(sys.argv[1]); MODE = sys.argv[2] if len(sys.argv) > 2 else 'diag'
sys.path.insert(0, os.path.join(os.path.dirname(EP), '..', 'toolsrepo')); sys.path.insert(0, os.path.join(os.getcwd(), 'toolsrepo'))
import film_plan as fp
EP_ = EP

def run_diag():
    
    F=json.load(open(EP+'/film.json'))
    cam=json.load(open(EP+'/out/plan/camera_baked.json'))['frames']
    perf=json.load(open(EP+'/out/plan/performance_baked.json'))
    res=defaultdict(list)
    for i,c in enumerate(cam):
        for who in perf:
            st=fp.perf_at(perf[who],i)
            if not st['visible'] or st['view']=='back': continue
            hc,hw,hh,H=fp.head_box(F,who,st); p=fp.project(c,hc)
            if not p or not(0<=p[0]<=1 and 0<=p[1]<=1): continue
            feet=fp.project(c,st['pos'])
            res[(c['take'],c['station'],c['framing'],who)].append((p[1],feet[1] if feet else None))
    for k,v in sorted(res.items()):
        ys=[a for a,b in v]; band=sum(.58<=y<=.76 for y in ys)
        fy=[b for a,b in v if b is not None]
        print(k,len(v),'head y %.2f'%(sum(ys)/len(ys)),'band %d%%'%(100*band/len(ys)),'feet %.2f'%(sum(fy)/len(fy)) if fy else '')
    

def run_diag2():
    
    F=json.load(open(EP+'/film.json'))
    cam=json.load(open(EP+'/out/plan/camera_baked.json'))['frames']
    perf=json.load(open(EP+'/out/plan/performance_baked.json'))
    R=defaultdict(lambda:[0,0,0,[]])
    PXH,PXW=fp.PXH,fp.PXW
    for i,c in enumerate(cam):
        best=None
        for who in perf:
            st=fp.perf_at(perf[who],i)
            if not st['visible'] or st['view']=='back': continue
            hc,hw,hh,H=fp.head_box(F,who,st); p=fp.project(c,hc)
            if not p: continue
            w=hw/p[2]*(0.5/math.tan(math.radians(c['fov_v'])/2))*PXH/PXW; h_=w*PXW/PXH*hh/hw
            if not(-w/2<p[0]<1+w/2 and -h_/2<p[1]<1+h_/2) or w<0.04: continue
            cut=p[0]-w/2<0 or p[0]+w/2>1 or p[1]-h_/2<0 or p[1]+h_/2>1
            if best is None or w>best[0]: best=(w,cut,who)
        if best:
            k=(c['take'],c['station'],c['framing']); R[k][0]+=1; R[k][1]+=best[1]; R[k][3].append(best[0])
    for k,v in sorted(R.items()):
        print(k,v[0],'cut %d%%'%(100*v[1]/v[0]),'w %.2f'%(sum(v[3])/len(v[3])))
    

def run_wide():
    
    F=json.load(open(EP+'/film.json'))
    cam=json.load(open(EP+'/out/plan/camera_baked.json'))
    perf=json.load(open(EP+'/out/plan/performance_baked.json'))
    fr=cam['frames']
    def score(c,f):
        ys=[];fs=[];pen=0;n=0
        for who in perf:
            st=fp.perf_at(perf[who],f)
            if not st['visible'] or st['view']=='back': continue
            hc,hw,hh,H=fp.head_box(F,who,st); p=fp.project(c,hc); ft=fp.project(c,st['pos'])
            if not p or not ft: continue
            n+=1
            if not(0.1<p[0]<0.9): pen+=3
            if p[1]>0.52: pen+=(p[1]-0.52)*40
            if p[1]<0.12: pen+=3
            if ft[1]>1.0: pen+=(ft[1]-1.0)*30
            fs.append(ft[1])
        if not fs: return None
        fs.sort(); m=fs[len(fs)//2]
        return pen+abs(m-0.86)*30
    out={}
    for s in cam['stations']:
        if s['framing']!='W': continue
        fs=[c for c in fr if (c['take'],c['station'])==(s['take'],s['station']) and c['state']=='rest']
        if not fs: continue
        c0=fs[len(fs)//2]; f=c0['f']
        pos=c0['pos'];aim=c0['aim']
        hx,hy=aim[0]-pos[0],aim[1]-pos[1]; L=math.hypot(hx,hy); ux,uy=hx/L,hy/L
        best=None
        for dd in [i*0.25 for i in range(-8,9)]:
          for dz in [i*0.1 for i in range(-3,9)]:
            for lat in (-0.4,0,0.4):
              for pz in (0.6,0.8,1.0,1.2,1.4):
                c=dict(c0); c['pos']=[pos[0]+ux*dd-uy*lat,pos[1]+uy*dd+ux*lat,pz]; c['aim']=[aim[0]-uy*lat,aim[1]+ux*lat,aim[2]+dz-(c0['pos'][2]-pz)*0+0]
                if math.hypot(c['aim'][0]-c['pos'][0],c['aim'][1]-c['pos'][1])<1.0: continue
                sc=score(c,f)
                if sc is None: continue
                if best is None or sc<best[0]: best=(sc,[round(x,2) for x in c['pos']],[round(x,2) for x in c['aim']])
        print(s['take'],s['station'],s['word'],'cur',round(score(c0,f) or -1,1),'best',best)
    

def run_close():
    
    F=json.load(open(EP+'/film.json'))
    cam=json.load(open(EP+'/out/plan/camera_baked.json'))
    perf=json.load(open(EP+'/out/plan/performance_baked.json'))
    fr=cam['frames']; PXH,PXW=fp.PXH,fp.PXW
    TW={'M':0.30,'C':0.46,'P':0.26}
    def sc(c,f,subj,tw):
        st=fp.perf_at(perf[subj],f)
        if not st['visible']: return None
        hc,hw,hh,H=fp.head_box(F,subj,st); p=fp.project(c,hc)
        if not p: return None
        w=hw/p[2]*(0.5/math.tan(math.radians(c['fov_v'])/2))*PXH/PXW; h_=w*PXW/PXH*hh/hw
        pen=0
        if p[0]-w/2<0.03 or p[0]+w/2>0.97: pen+=5
        if p[1]-h_/2<0.03: pen+=5
        # other visible heads cut
        for who in perf:
            if who==subj: continue
            s2=fp.perf_at(perf[who],f)
            if not s2['visible']: continue
            h2,w2,hh2,_=fp.head_box(F,who,s2); q=fp.project(c,h2)
            if not q: continue
            ww=w2/q[2]*(0.5/math.tan(math.radians(c['fov_v'])/2))*PXH/PXW
            if 0<q[0]<1 and 0<q[1]<1 and (q[0]-ww/2<0 or q[0]+ww/2>1): pen+=1.5
        return pen+abs(w-tw)*20+abs(p[1]-0.43)*12+abs(p[0]-0.5)*3
    res={}
    for s in cam['stations']:
        if s['framing'] not in ('M','C'): continue
        fs=[c for c in fr if (c['take'],c['station'])==(s['take'],s['station']) and c['state']=='rest']
        if not fs: continue
        c0=fs[len(fs)//2]; f=c0['f']; subj=s['subject']
        st=fp.perf_at(perf[subj],f)
        if not st['visible']: continue
        P=st['pos']; hx=c0['pos'][0]-P[0]; hy=c0['pos'][1]-P[1]; L=math.hypot(hx,hy) or 1; ux,uy=hx/L,hy/L   # from subject toward camera
        best=None
        for d in [1.4+0.2*i for i in range(0,12)]:
          for lat in (-0.5,-0.25,0,0.25,0.5):
            for pz in (0.9,1.1,1.3,1.5):
              for az in (1.1,1.3,1.5,1.7):
                c=dict(c0); c['pos']=[P[0]+ux*d-uy*lat,P[1]+uy*d+ux*lat,pz]; c['aim']=[P[0]-uy*lat*0.5,P[1]+ux*lat*0.5,az]
                v=sc(c,f,subj,TW[s['framing']])
                if v is not None and (best is None or v<best[0]): best=(round(v,2),[round(x,2) for x in c['pos']],[round(x,2) for x in c['aim']])
        print(s['take'],s['station'],s['word'],s['framing'],subj,'cur',round(sc(c0,f,subj,TW[s['framing']]) or -1,1),'best',best)
    

if MODE=='diag': run_diag(); print(); run_diag2()
elif MODE=='wide': run_wide()
elif MODE=='close': run_close()
else: print(__doc__)
