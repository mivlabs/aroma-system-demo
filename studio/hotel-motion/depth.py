from pathlib import Path
import cv2,numpy as np,onnxruntime as ort
opt=ort.SessionOptions();opt.intra_op_num_threads=6;opt.inter_op_num_threads=1
s=ort.InferenceSession('depth-anything.onnx',sess_options=opt,providers=['CPUExecutionProvider'])
inp=s.get_inputs()[0];print(inp.name,inp.shape,flush=True)
files={'entry':'lobby-scale','desk':'lobby-reception','lounge':'lobby-lounge'}
for tag,name in files.items():
 im=cv2.imread(f'../../{name}.webp')
 rgb=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)
 blob=cv2.resize(rgb,(518,518),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
 blob=(blob-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
 x=s.run(None,{inp.name:np.ascontiguousarray(blob.transpose(2,0,1)[None])})[0].squeeze()
 u,v=np.percentile(x,[2,98]);x=np.clip((x-u)/(v-u),0,1).astype(np.float32)
 np.save(f'{tag}-depth.npy',x)
 cv2.imwrite(f'{tag}-depth.jpg',cv2.applyColorMap(np.uint8(x*255),cv2.COLORMAP_TURBO))
 print(tag,x.shape,float(u),float(v),flush=True)
