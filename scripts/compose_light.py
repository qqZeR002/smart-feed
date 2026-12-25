# Лёгкая музыка «как в видео»: мягкие аккорды, редкие ноты, тихий удар. Каждая пьеса задана строкой в T.
# Запуск: python3 compose_light.py путь/к/MuseScore_General.sf3 папка_для_wav
import numpy as np,mido,subprocess,sys,os
import scipy.signal as ss
from scipy.io import wavfile
from concurrent.futures import ProcessPoolExecutor
SF,OUT=sys.argv[1:3];SR=44100
MAJ=[0,2,4,5,7,9,11];MIN=[0,2,3,5,7,8,10];DOR=[0,2,3,5,7,9,10];LYD=[0,2,4,6,7,9,11]
# id, название, темп, тоника, лад, ступени (по такту), инструмент мелодии, аккорды, стиль удара, свинг, семя
T=[("teplyy-svet","Тёплый свет",84,57,MIN,[0,5,2,6],4,4,"soft",.0,3),
("chay-u-okna","Чай у окна",72,60,MAJ,[0,5,3,4],0,4,"lofi",.16,11),
("medlennyy-dozhd","Медленный дождь",66,62,DOR,[0,3,0,6],0,0,"none",.0,22),
("nochnoy-tramvay","Ночной трамвай",78,55,DOR,[0,3,6,2],11,4,"lofi",.18,35),
("bumazhnyy-korabl","Бумажный кораблик",90,65,MAJ,[0,4,5,3],24,24,"soft",.0,41),
("pyl-v-luche","Пыль в луче",70,58,LYD,[0,1,5,4],8,4,"soft",.1,57),
("staryy-albom","Старый альбом",74,64,MIN,[0,3,6,2,5,3,4,4],0,4,"lofi",.2,63),
("utro-bez-budilnika","Утро без будильника",88,67-12,MAJ,[0,2,3,4],24,0,"soft",.08,78),
("dalekie-ogni","Далёкие огни",80,61,MIN,[5,6,0,0],4,4,"beat",.0,84),
("biblioteka","Библиотека",68,53,MAJ,[1,4,0,5],0,0,"lofi",.2,96),
("sneg-na-kryshah","Снег на крышах",64,66-12,LYD,[0,4,1,0],10,0,"none",.0,103),
("poslednyaya-stranica","Последняя страница",76,59,MIN,[0,5,3,4],11,4,"soft",.12,117)]
def make(t):
    id,name,bpm,key,sc,prog,mel,kbd,beat,sw,seed=t;r=np.random.default_rng(seed);bt=60/bpm
    deg=lambda d:key+12*(d//7)+sc[d%7]
    bars=int(round(165/(4*bt)/8)*8);E=[]  # (время, канал, нота, сила, длина)
    # аккорд: 1-5 внизу, 3-7-9 в середине, ближайшее расположение к предыдущему
    voi=[];last=None
    for d in prog:
        n=[deg(d+k) for k in(2,4,6,8)]
        best=None
        for sh in(-12,0):
            for inv in range(4):
                v=sorted([x+sh+(12 if i<inv else 0) for i,x in enumerate(n)])
                if not 52<=v[0]<=66 or v[-1]>79:continue
                if any(b-a==1 for a,b in zip(v[-2:],v[-1:])):continue
                c=sum(abs(a-b) for a,b in zip(v,last)) if last else abs(np.mean(v)-63)
                if best is None or c<best[0]:best=(c,v)
        v=best[1] if best else sorted(x-12 if x>76 else x for x in n);voi.append(v);last=v
    root=[]
    for d in prog:
        x=deg(d)
        while x>50:x-=12
        while x<36:x+=12
        root.append(x)
    # мотив: два такта ритма и движение по ладу, потом повторы и ответы
    def motif():
        R=[];p=r.choice([0,.5,1])
        while p<7.2:
            R.append(p);p+=r.choice([.5,.5,1,1,1.5,2],p=[.2,.15,.25,.15,.15,.1])
        return R[:r.integers(5,9)],[int(x) for x in r.choice([-2,-1,-1,1,1,2,3,-3],len(R))]
    A,B=motif(),motif();lo,hi=69,86
    def phrase(bar,m,end):
        cur=None;L,S=m
        for i,p in enumerate(L):
            b=bar+int(p//4);d=prog[b%len(prog)];ch=[x for o in(0,7,14,21) for x in(d+o,d+2+o,d+4+o,d+6+o)]
            if cur is None:cur=min(ch,key=lambda x:abs(deg(x)-75))
            else:cur+=S[i]
            if p%2<.01 or i==len(L)-1:cur=min(ch if not(end and i==len(L)-1) else [d+o for o in(0,7,14,21)]+[d+4+o for o in(0,7,14)],key=lambda x:(abs(x-cur),x))
            while deg(cur)>hi:cur-=7
            while deg(cur)<lo:cur+=7
            q=p+(sw if p%1 else 0);nx=L[i+1] if i+1<len(L) else p+2
            E.append(((bar*4+q)*bt+r.normal(0,.008),0,deg(cur),int(58+10*(p%2==0)+r.integers(-7,7)),min(2.2,nx-p+.25)*bt))
    for b in range(bars):
        i=b%len(prog);v=voi[i];s=b//8;S=bars//8;first=b<4;last8=b>=bars-4;brk=s==S//2 and b%8<4
        t0=b*4
        # аккорды
        if kbd==24:
            for k,(n,p) in enumerate(zip([v[0],v[2],v[1],v[3],v[2],v[1],v[3],v[2]],np.arange(8)/2)):
                if r.random()<.88:E.append(((t0+p+(sw if p%1 else 0))*bt,1,n,int(46+8*(k%4==0)+r.integers(-5,5)),1.4*bt))
        else:
            pat=[(0,3.6)] if first or last8 or beat=="none" or brk else [(0,1.6),(r.choice([1.5,2.5]),1.3)]
            for p,l in pat:
                for k,n in enumerate(v):E.append(((t0+p+(sw if p%1 else 0))*bt+k*(.022 if beat!="none" else .06)+r.normal(0,.004),1,n,int(50-5*(p>0)+r.integers(-5,6)),l*bt))
        # бас
        if b>=4 and not brk:
            E.append((t0*bt,2,root[i],66,2.3*bt))
            if beat!="none" and r.random()<.7:E.append(((t0+2.5+sw)*bt,2,root[i]+(7 if r.random()<.5 and root[i]<44 else 0),54,1.2*bt))
        # удар
        if beat!="none" and b>=(4 if beat=="soft" else 8) and not brk and not last8:
            k=[0,2] if beat=="soft" else [0,2.5] if b%2==0 else [0,1.5,2.5]
            for p in k:E.append(((t0+p+(sw if p%1 else 0))*bt,9,36,58 if beat=="soft" else 70,.2))
            if beat!="soft":
                for p in(1,3):E.append(((t0+p)*bt+.012,9,37 if beat=="lofi" else 38,44,.2))
            for p in np.arange(8)/2:
                if beat!="soft" or p%1:E.append(((t0+p+(sw if p%1 else 0))*bt+r.normal(0,.004),9,42,int((30 if p%1 else 22)+r.integers(-6,6)),.1))
    for b in range(4,bars-4,2):
        s=(b-4)//2%8
        if s in(3,7) and r.random()<.75:continue
        phrase(b,A if s in(0,1,4,5) else B,s in(1,5,6))
    # MIDI и сэмплы
    mf=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000))
    for c,p,vol,pan,rev in((0,mel,92,72,70),(1,kbd,84,54,60),(2,32,96,64,14)):
        tr.append(mido.Message('program_change',channel=c,program=p))
        for cc,x in((7,vol),(10,pan),(91,rev)):tr.append(mido.Message('control_change',channel=c,control=cc,value=x))
    tr.append(mido.Message('control_change',channel=9,control=7,value=70))
    ev=[]
    for a,c,n,vel,l in E:a=max(0,a)+.3;ev+=[(a,1,c,int(n),int(np.clip(vel,12,110))),(a+l,0,c,int(n),0)]
    ev.sort(key=lambda e:(e[0],e[1]));now=0
    for a,on,c,n,vel in ev:
        k=round(a*960);tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=n,velocity=vel,time=max(0,k-now)));now=max(now,k)
    os.makedirs(OUT,exist_ok=True);mp=f'{OUT}/{id}.mid';wp=f'{OUT}/{id}.wav';mf.save(mp)
    subprocess.run(['fluidsynth','-ni','-q','-g','.6','-r',str(SR),'-o','synth.reverb.room-size=.7','-o','synth.reverb.level=.7','-F',wp,SF,mp],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    y=wavfile.read(wp)[1].astype(np.float32)/32768;N=int((bars*4*bt+4)*SR);y=np.pad(y,((0,max(0,N-len(y))),(0,0)))[:N]
    # мягкая подушка, как в ролике: каждый аккорд считаем один раз
    pad=np.zeros_like(y);bar=4*bt;d=bar+1.5;x=np.arange(int(d*SR),dtype=np.float32)/SR;env=np.minimum(1,x/1.4)*np.minimum(1,(d-x)/1.6)
    P=[]
    for v,q in zip(voi,root):
        w=np.zeros((len(x),2),np.float32)
        for n in[q+12]+v:
            for dt,pn in((-.0025,.3),(.0025,.7)):
                f=440*2**((n-69)/12)*(1+dt);u=sum(np.sin(2*np.pi*f*h*x+r.random()*6)/h**2.1 for h in(1,2,3))*env;w[:,0]+=u*(1-pn);w[:,1]+=u*pn
        P.append(w)
    for b in range(bars):
        a=int((b*bar+.3)*SR);w=P[b%len(P)];e=min(N,a+len(w));pad[a:e]+=w[:e-a]
    pad*=.10/np.sqrt((pad**2).mean()+1e-9)*.45
    y*=.10/np.sqrt((y**2).mean()+1e-9);y+=pad
    y=ss.sosfilt(ss.butter(2,7200 if beat!="lofi" else 5600,fs=SR,output='sos'),y,axis=0)
    f=np.ones(N,np.float32);k=int(4*SR);f[-k:]=np.linspace(1,0,k)**1.5;y*=f[:,None];y*=.85/np.abs(y).max()
    wavfile.write(wp,SR,(y*32767).astype(np.int16));return id,round(N/SR)
if __name__=="__main__":
    with ProcessPoolExecutor(3) as ex:
        for z in ex.map(make,T):print(*z,flush=True)
