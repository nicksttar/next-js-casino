# Музыка «Фараона» собирается этим скриптом: python scripts/music.py (нужны numpy, scipy и ffmpeg)
import numpy as np
from scipy.signal import butter,sosfilt
SR=44100; rng=np.random.default_rng(7)
f=lambda m:440*2**((m-69)/12)
class Mix:
    def __init__(s,bpm,bars): s.b=60/bpm; s.n=int(round(bars*4*s.b*SR)); s.dry=np.zeros((2,s.n)); s.wet=np.zeros((2,s.n))
    def add(s,x,beat,vol=1,pan=0,rev=.3):
        i=(int(beat*s.b*SR)+np.arange(len(x)))%s.n
        for c,g in ((0,np.cos((pan+1)*np.pi/4)),(1,np.sin((pan+1)*np.pi/4))):
            np.add.at(s.dry[c],i,x*vol*g*(1-rev*.5)); np.add.at(s.wet[c],i,x*vol*g*rev)
    def tilt(s,fr):
        lo=1-.38*np.exp(-((np.log2(np.maximum(fr,1)/260))/1.1)**2); hi=1+1.7*(fr/1800)**1.5/(1+(fr/1800)**1.5); return lo*hi
    def out(s,rt=2.6):
        L=s.n; t=np.arange(int(rt*1.4*SR))/SR; y=s.dry.copy()
        for c in range(2):
            ir=rng.standard_normal(len(t))*np.exp(-6.9*t/rt)*np.minimum(1,t/.012); ir=sosfilt(butter(2,[180,5200],'band',fs=SR,output='sos'),ir); ir/=np.sqrt((ir**2).sum())
            k=np.zeros(L); np.add.at(k,np.arange(len(ir))%L,ir)
            y[c]+=np.fft.irfft(np.fft.rfft(s.wet[c])*np.fft.rfft(k),L)*.9
        for c in range(2): # срез низа по кругу, чтобы петля не щёлкала
            F=np.fft.rfft(y[c]); fr=np.fft.rfftfreq(L,1/SR); F*=(fr/32)**2/(1+(fr/32)**2)*s.tilt(fr); y[c]=np.fft.irfft(F,L)
        y/=np.percentile(np.abs(y),99.7); y=np.tanh(y*1.05)*.82; return y
def env(n,a,r):
    e=np.ones(n); A=min(n,int(a*SR)); R=min(n,int(r*SR)); e[:A]*=np.sin(np.linspace(0,np.pi/2,A))**2; e[-R:]*=np.cos(np.linspace(0,np.pi/2,R))**2; return e
lp=lambda x,c,o=2:sosfilt(butter(o,c,fs=SR,output='sos'),x)
def saw(fr,n,ph=0,bright=3500):
    t=np.arange(n)/SR; x=np.zeros(n)
    for k in range(1,max(2,int(min(bright*2.2,15000)/fr))): x+=np.sin(2*np.pi*k*fr*t+ph*k)/k/(1+(k*fr/bright)**2)
    return x
def strings(m,sec,a=.25,r=.5,bright=2200):
    n=int((sec+r)*SR); x=sum(saw(f(m)*2**(d/1200),n,rng.uniform(0,6),bright) for d in(-11,-4,5,12)); return x*env(n,a,r)*.22
def spic(m,sec=.17,bright=2600):
    n=int((sec+.12)*SR); t=np.arange(n)/SR; x=sum(saw(f(m)*2**(d/1200),n,rng.uniform(0,6),bright) for d in(-8,7)); return (x+.25*lp(rng.standard_normal(n),3000)*np.exp(-t*60))*env(n,.006,.1)*np.exp(-t*7)*.45
def brass(m,sec):
    n=int((sec+.25)*SR); t=np.arange(n)/SR; x=np.zeros(n); e=env(n,.07,.25); sw=np.minimum(1,t/.18)
    for d in(-7,0,6):
        fr=f(m)*2**(d/1200); vib=1+.0025*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.6); p=2*np.pi*np.cumsum(fr*vib)/SR
        for k in range(1,16): x+=np.sin(k*p)/k**.75*np.exp(-k*fr/(900+2600*sw))
    return x*e*.34
def choir(m,sec):
    n=int((sec+.9)*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for d in(-14,-5,4,13):
        fr=f(m)*2**(d/1200); p=2*np.pi*np.cumsum(fr*(1+.004*np.sin(2*np.pi*(4.7+d*.02)*t+d)))/SR
        for k in range(1,26):
            h=k*fr; a=sum(g*np.exp(-((h-c)/w)**2) for c,w,g in((720,170,1),(1150,200,.6),(2700,350,.22)))+.25/k**1.5; x+=a*np.sin(k*p+d)
    return x*env(n,.45,.9)*.2
def reed(m,sec):  # дудук
    n=int((sec+.2)*SR); t=np.arange(n)/SR; fr=f(m)*(1-.03*np.exp(-t*16))*(1+.006*np.sin(2*np.pi*5*t)*np.clip((t-.25)/.5,0,1)); p=2*np.pi*np.cumsum(fr)/SR
    x=sum(a*np.sin(k*p) for k,a in((1,1),(2,.25),(3,.55),(4,.16),(5,.26),(6,.1),(7,.1))); return (x+.05*lp(rng.standard_normal(n),2500))*env(n,.09,.2)*.45
def pluck(m,sec=1.8):
    n=int(sec*SR); t=np.arange(n)/SR; return sum(np.sin(2*np.pi*f(m)*k*(1+.0004*k*k)*t)*np.exp(-t*(2.2+k*1.5))/k**1.1 for k in range(1,11))*env(n,.002,.1)*.55
def taiko(p=62,sec=1.1,hard=1):
    n=int(sec*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*(p*t+p*.9*(1-np.exp(-t*24))/24))*np.exp(-t*5)
    return x*1.25+lp(rng.standard_normal(n),900)*np.exp(-t*32)*1.2*hard+lp(rng.standard_normal(n),3500)*np.exp(-t*110)*.7*hard
def frame(p=190,sec=.35):
    n=int(sec*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(p*t+p*.02*(1-np.exp(-t*50))))*np.exp(-t*20)+lp(rng.standard_normal(n),5000)*np.exp(-t*60)*.4
def shake(sec=.09):
    n=int(sec*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); return (x-lp(x,5500))*np.sin(np.minimum(1,t/.02)*np.pi/2)*np.exp(-t*45)*.6
def swell(sec):
    n=int(sec*SR); t=np.linspace(0,1,n); x=rng.standard_normal(n); return (x-lp(x,2500))*t**3*.5*env(n,.01,.05)
def crash(sec=3.2):
    n=int(sec*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); return (x-lp(x,3000))*np.exp(-t*1.9)*.5
# Ре, фригийский мажор: D Eb F# G A Bb C
THEME=[(0,2,69),(2,1,70),(3,1,69),(4,1.5,67),(5.5,.5,66),(6,2,63),(8,2,62),(10,1,63),(11,1,66),(12,3,67),(15,1,66),
       (16,2,69),(18,1,70),(19,1,72),(20,2,74),(22,1,72),(23,1,70),(24,1.5,69),(25.5,.5,67),(26,1,66),(27,1,63),(28,4,62)]
CH=[[50,57,62,66],[51,58,63,67],[50,57,62,66],[55,58,62,67],[50,57,62,66],[48,55,60,63],[51,58,63,67],[50,57,62,66]]
def calm():
    m=Mix(84,16)
    for b in range(16):
        c=CH[b//2]; o=b*4
        if b%2==0:
            m.add(strings(c[0]-12,8*m.b,1.2,1.6,700),o,.15,0,.5)
            for i,x in enumerate(c[1:]): m.add(strings(x,8*m.b,1.6,1.8,1000),o,.055,(i-1)*.5,.6)
            if b>=8: m.add(choir(c[2],8*m.b),o,.08,-.3,.7); m.add(choir(c[3],8*m.b),o,.07,.3,.7)
        for i,k in enumerate([0,1,2,3,2,1,3,2]): m.add(pluck(c[k]+12),o+i*.5,.24+.08*(i==0),.45*np.sin(i+b),.45)
        for q,p,v in((0,95,.55),(1.5,190,.22),(2,120,.32),(3,190,.22),(3.5,190,.16)): m.add(frame(p),o+q,v,.15*np.sin(q*3),.35)
        if b%4==0: m.add(taiko(55,1.4,.5),o,.75,0,.5)
        for i in range(8): m.add(shake(),o+i*.5+.25*(i%2),.05,.5,.2)
    for s,d,n in THEME: m.add(reed(n,d*m.b*.97),s,.22,-.12,.55); m.add(reed(n,d*m.b*.97),s+32,.22,.12,.55)
    return m.out(3)
def epic():
    m=Mix(126,24)
    for b in range(24):
        c=CH[(b//2)%8] if b<16 else CH[[0,1,3,1][(b-16)//2]]; o=b*4; root=c[0]-12
        for i,k in enumerate([0,0,1,0,2,0,1,0]*2): m.add(spic(c[k]+(12 if b%4==3 and i>11 else 0),.12),o+i*.25,.2+.14*(i%4==0),-.45,.25); m.add(spic(root+(12 if i%8==4 else 0),.12,1500),o+i*.25,.22+.12*(i%4==0),.35,.2)
        if b%2==0:
            m.add(strings(root,8*m.b,.05,.5,1100),o,.13,0,.3)
            for i,x in enumerate(c[1:]): m.add(choir(x+(12 if b>=16 else 0),8*m.b),o,.1+.03*(b>=8),(i-1)*.6,.6)
        for q,p,v in((0,52,1),(.75,66,.5),(1.5,60,.75),(2,52,.85),(2.75,66,.5),(3,60,.7),(3.5,72,.55)): m.add(taiko(p),o+q,v*1.15,(p-60)*.025,.35)
        if b%4==3:
            for i in range(8): m.add(taiko(70+i*4,.6),o+2+i*.25,.5+.08*i,(-1)**i*.4,.35)
            m.add(swell(4*m.b),o,.32,0,.3)
        if b%8==0: m.add(crash(),o,.55,.2,.5); m.add(taiko(42,2),o,1.3,0,.5)
        for i in range(8): m.add(shake(),o+i*.5,.1,.5,.15)
    for s,d,n in THEME:
        for sh,off,v in((-12,0,.5),(-12,32,.5),(0,32,.34)): m.add(brass(n+sh,d*m.b*.95),s+off,v,.12 if sh else -.2,.45)
        m.add(strings(n+12,d*m.b,.06,.25,3000),s+32,.22,-.35,.5)
    for i,c in enumerate([0,1,3,1]):
        for j,(q,d) in enumerate(((0,1.5),(1.5,1.5),(3,1),(4,3),(7,1))):
            for x in (CH[c][0],CH[c][1],CH[c][3],CH[c][2]+12): m.add(brass(x+(j==4),d*m.b*.9),64+i*8+q,.27,(x-60)*.02,.45)
    return m.out(2.4)
if __name__=='__main__':
    import subprocess,wave,json
    info={}
    for name,fn in(('tomb',calm),('gods',epic)):
        y=fn(); L=y.shape[1]; P=int(.25*SR); y=np.concatenate([y[:,-P:],y,y[:,:P]],1); w=(np.clip(y,-1,1)*32000).astype('<i2').T.tobytes()
        with wave.open(f'{name}.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes(w)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{name}.wav','-b:a','112k',f'public/music/{name}.mp3'],check=True); info[name]=L/SR
        F=np.abs(np.fft.rfft(y.mean(0)))**2; fr=np.fft.rfftfreq(y.shape[1],1/SR); print([round(10*np.log10(F[(fr>=a)&(fr<b)].sum()/F.sum()),1) for a,b in((20,120),(120,500),(500,2000),(2000,6000),(6000,16000))])
        e=np.abs(y.mean(0)); e=np.convolve(e,np.ones(1000)/1000)[::500]; print('punch',np.percentile(e,95)/np.percentile(e,20))
        a=y[0,P:P+L]; print(name,L/SR,'rms',np.sqrt((y**2).mean()),'peak',abs(y).max(),'seam',abs(a[0]-a[-1]))
    print(info)
