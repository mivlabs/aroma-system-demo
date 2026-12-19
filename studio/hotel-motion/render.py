from pathlib import Path
import math,subprocess
import cv2,numpy as np
W,H,FPS=900,600,24
SW,SH=1026,684
PX,PY=(SW-W)/2,(SH-H)/2
rows,cols=np.mgrid[0:H,0:W].astype('float32')
# Pixel-space focal length tied to width, so comparisons preserve aspect ratio.
F=SW*.92
X=(cols-(W-1)/2)/F; Y=(rows-(H-1)/2)/F
pose={
  'entry':('lobby-scale',(-.078,-.01,-.115),.033,.008,3.2),
  'desk':('lobby-reception',(.105,.008,-.11),-.049,-.004,2.95),
  'lounge':('lobby-lounge',(-.135,-.025,-.054),.064,.010,3.3),
}
def smooth(t):
 return t*t*(3-2*t)
def shot(zone):
 stem,(mx,my,mz),yaw,pitch,duration=pose[zone]
 img=cv2.imread(f'../../{stem}.webp')
 texture=cv2.resize(img,(SW,SH),interpolation=cv2.INTER_AREA)
 depth=np.load(f'{zone}-depth.npy')
 # Smoothed inverse depth and a fixed overscan keep the stonework stable.
 depth=cv2.resize(depth,(SW,SH),interpolation=cv2.INTER_CUBIC)
 depth=cv2.GaussianBlur(np.clip(depth,0,1),(0,0),8.6)
 near=.24+.57*np.power(depth,1.08)
 file=f'hotel-{zone}.mp4'
 cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-threads','3','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',file]
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 count=round(duration*FPS)
 for i in range(count):
  t=i/(count-1)
  # Glide settles at the approved still. Distances are relative, not measurements.
  travel=1-smooth(t)
  theta=yaw*travel; phi=pitch*travel
  cos,sin=np.cos(theta),np.sin(theta)
  v1=Y*np.cos(phi)-np.sin(phi)
  z1=Y*np.sin(phi)+np.cos(phi)
  a=(X*cos+z1*sin)/(z1*cos-X*sin)
  b=v1/(z1*cos-X*sin)
  ax=(a-X)*F; by=(b-Y)*F
  dx=(mx-a*mz)*F*travel; dy=(my-b*mz)*F*travel
  u=cols+PX;v=rows+PY
  for k in range(7):
   d=cv2.remap(near,u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
   nu=cols+PX+ax+dx*d
   nv=rows+PY+by+dy*d
   if k==0:u=nu.astype(np.float32);v=nv.astype(np.float32)
   else:u=(u*.35+nu*.65).astype(np.float32);v=(v*.35+nv*.65).astype(np.float32)
  frame=cv2.remap(texture,u,v,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
  if i in (0,count//3,2*count//3,count-1):cv2.imwrite(f'{zone}-{i:03}.jpg',frame,[cv2.IMWRITE_JPEG_QUALITY,89])
  p.stdin.write(frame.tobytes())
 p.stdin.close()
 if p.wait()!=0:raise RuntimeError(file)
 print(file,Path(file).stat().st_size,flush=True)
if __name__=='__main__':
 import sys
 for z in sys.argv[1:] or pose:shot(z)
