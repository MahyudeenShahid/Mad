import sys, json, numpy as np, soundfile as sf
sys.path.insert(0,'.')
from kokoro_onnx import Kokoro
V='E:/projects/Mad/brag-output/voice/'
k=Kokoro(V+'kokoro-v1.0.onnx',V+'voices-v1.0.bin')
LINES={'feed':"By tomorrow, you'll forget all of this.",'friend':"Leo's best friend left him a message, at their old café.",'goes':"It only opens if he goes there.",'brand':"This is Postmark.",'app':"The app that hides messages at real places."}
def trim(a,sr):
    e=np.abs(a)>0.008; i=np.where(e)[0]; return a[max(0,i[0]-int(.02*sr)):min(len(a),i[-1]+int(.08*sr))]
for name,(v,lang,sp) in json.loads(sys.argv[1]).items():
    out={}
    for key,t in LINES.items():
        a,sr=k.create(t,voice=v,speed=sp,lang=lang); a=trim(a,sr); sf.write(f'v_{name}_{key}.wav',a,sr); out[key]=round(len(a)/sr,2)
    w=sum(len(t.split()) for t in LINES.values()); print(name,v,out,'words/min',round(w/sum(out.values())*60))
