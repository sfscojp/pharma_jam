import numpy as np, wave, math
from pathlib import Path
sr=22050
score={
'garden':(80,60,[0,2,4,7,9,12],[0,2,4,2,1,3,4,3,2,4,5,4,3,1,2,0,4,3,2,1,0,2,3,4,5,4,2,3,1,2,1,0],[0,3,2,1]),
'study':(89,57,[0,2,5,7,9,12],[0,1,3,4,3,2,1,0,2,3,5,4,3,2,0,1,2,4,3,1,0,2,3,5,4,2,3,1,2,0,1,0],[0,2,3,1]),
'night':(63,55,[0,2,3,7,10,12],[0,2,3,2,4,3,1,2,0,1,2,5,4,3,2,1,2,4,3,2,1,0,1,3,4,5,3,2,1,2,1,0],[0,2,4,3]),
'victory':(104,62,[0,2,4,7,9,12],[0,2,3,5,4,3,4,5,1,2,4,3,2,4,5,5,0,3,4,5,4,3,2,4,0,2,4,5,3,4,2,0],[0,3,4,2])}
for name,(bpm,root,scale,notes,bass) in score.items():
 total=15; a=np.zeros(sr*total); beat=30/bpm
 def add(n,t,d,v):
  start=int(t*sr); count=min(int(d*sr),len(a)-start)
  if count<=0:return
  x=np.arange(count)/sr; f=440*2**((n-69)/12)
  env=np.minimum(1,x/.025)*np.exp(-x/(d/5))*np.minimum(1,(d-x)/.02)
  a[start:start+count]+=v*env*(np.sin(2*np.pi*f*x)+.12*np.sin(4*np.pi*f*x))
 for i in range(int(total/beat)+1):
  t=i*beat;add(root+scale[notes[i%len(notes)]],t,beat*2.5,.25)
  if i%4==0:
   rr=root-12+scale[bass[(i//8)%4]];add(rr,t,beat*4.4,.15);add(rr+7,t+.09,beat*3,.055)
 a*=np.minimum(1,np.arange(len(a))/(sr*.3));a*=np.minimum(1,np.arange(len(a))[::-1]/(sr*.65))
 with wave.open('assets/audio/'+name+'.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes())
