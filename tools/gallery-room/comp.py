import numpy as np,cv2,sys,json,shutil,os
d=sys.argv[1];out='/home/claude/jonswaii/models/gallery';os.makedirs(out,exist_ok=True)
S={'walls':1.0,'floor':1.0,'props':1.0}
for n in S:
    a=np.load(f'{d}/{n}.npy').astype('f4');print(n,a.shape,[round(float(np.percentile(a,p)),3) for p in(5,50,90,99,99.9)])
    l=np.log1p(a*20);l=cv2.bilateralFilter(l,7,.22,2.2);a=np.expm1(l)/20
    s=min(1.6,float(np.percentile(a.max(2),99.7)));S[n]=round(s,4);e=np.where(a/s<=.0031308,a/s*12.92,1.055*np.clip(a/s,1e-9,1)**(1/2.4)-.055)
    b=(e*255+np.random.default_rng(1).uniform(-.5,.5,e.shape)).clip(0,255).astype('uint8');cv2.imwrite(f'{out}/lm-{n}.jpg',b[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,88])
print(json.dumps(S));shutil.copy(f'{d}/gallery.glb',f'{out}/room.glb');print(open(f'{d}/lens.json').read())
for t in('brick','char','wood','floor'):shutil.copy(f'/tmp/bl/room/{t}.jpg',f'{out}/{t}.jpg')
