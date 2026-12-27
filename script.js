const $=id=>document.getElementById(id), glc=$('gl'), fxc=$('fx'), g=fxc.getContext('2d');
const gl=glc.getContext('webgl');
const video=Object.assign(document.createElement('video'),{muted:true,playsInline:true});
video.autoplay=true;document.body.prepend(video);
const names=['DUAL-TONE','BAHAYA ĐỎ','ÂM BẢN','NHIỆT','CẦU VỒNG','GLITCH','PIXEL','PHÁC THẢO','TRONG SUỐT','HỒNG PASTEL 🎀','KẸO BÔNG 🍭','TRÁI TIM 💖','LẤP LÁNH ✨','CHẤM BI 🍓','HOA ANH ĐÀO 🌸','BONG BÓNG 🫧','CẦU VỒNG SỮA 🦄'];
const FRAG=`precision highp float;
uniform sampler2D tex;uniform vec2 res,off,size,q[4];uniform float t,open;uniform int mode;
vec3 cam(vec2 p){vec2 u=(p-off)/size;return texture2D(tex,vec2(1.-u.x,u.y)).rgb;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}
vec3 world(vec2 p){
 vec3 c=cam(p);float l=lum(c);
 if(mode==0){vec3 a=l<.3?vec3(.05,0,.8):l<.5?vec3(1,0,.9):l<.72?vec3(1,.9,0):vec3(0,1,1);return a;}
 if(mode==1)return l<.33?vec3(0):l<.66?vec3(.85,0,0):vec3(1);
 if(mode==2)return 1.-c;
 if(mode==3)return clamp(1.5-abs(4.*l-vec3(3,2,1)),0.,1.);
 if(mode==4)return mix(c,.5+.5*cos((p.x+p.y)/9.-t*8.+vec3(0,4.2,2.1)),.85);
 if(mode==5){float s=sin(floor(p.y/14.)*7.+t*20.)>.6?35.:6.;return vec3(cam(p+vec2(s,0)).r,c.g,cam(p-vec2(s,0)).b)*vec3(.7,.9,1.3);}
 if(mode==6)return cam(floor(p/18.)*18.+9.);
 if(mode==7){float e=abs(l-lum(cam(p+vec2(2,0))))+abs(l-lum(cam(p+vec2(0,2))));return vec3(1.-e*8.);}
 if(mode==8)return c;
 vec3 soft=mix(c,vec3(1),.25);
 if(mode==9)return soft*vec3(1.1,.82,.92)+vec3(.08,0,.04);
 if(mode==10)return mix(mix(vec3(.55,.45,.85),vec3(1,.65,.82),smoothstep(.1,.5,l)),vec3(.75,.96,1),smoothstep(.5,.9,l));
 if(mode==11){vec2 g=p/80.+vec2(0,t*.6);g.x+=.5*mod(floor(g.y),2.);vec2 h=(fract(g)-.5)*vec2(3.,-3.);float a=dot(h,h)-.8;
  return a*a*a-h.x*h.x*h.y*h.y*h.y<0.?vec3(1,.3,.55):soft*vec3(1,.85,.92);}
 if(mode==12){vec2 g=p/60.,k=floor(g),h=abs(fract(g)-.5);float r=rnd(k),tw=max(0.,sin(t*4.+r*30.));
  float star=step(sqrt(h.x)+sqrt(h.y),.75*tw)*step(.6,r);return mix(soft*vec3(.85,.8,1.1),vec3(1,.97,.6),star);}
 if(mode==13){vec2 g=p/45.;g.x+=.5*mod(floor(g.y),2.);return length(fract(g)-.5)<.2?vec3(1):mix(vec3(.95,.25,.4),vec3(1,.75,.8),l);}
 if(mode==14||mode==15){vec3 col=soft*(mode==14?vec3(1.05,.9,.95):vec3(.85,.97,1.1));
  for(int i=0;i<2;i++){float z=70.+float(i)*45.;vec2 g=p+vec2(sin(t+p.y/90.)*25.,(mode==14?-1.:1.)*t*(50.+float(i)*30.));
   vec2 k=floor(g/z),h=fract(g/z)-.5+(vec2(rnd(k),rnd(k+7.))-.5)*.4;
   if(mode==14){float a=atan(h.y,h.x)+rnd(k)*6.+t,r=length(h);if(r<.17+.07*abs(cos(a*2.5)))col=r<.06?vec3(1,.85,.3):vec3(1,.66,.8);}
   else{float r=length(h);col=mix(col,vec3(1),smoothstep(.04,0.,abs(r-.22))+step(length(h+vec2(.09,.09)),.04));}}
  return col;}
 return mix(c,.75+.25*cos(p.x/160.+p.y/220.-t*2.+vec3(0,4.2,2.1)),.55);
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec3 col=vec3(0);float al=0.;
 if(open>0.){bool in_=false;float d=1e5;
  for(int i=0;i<4;i++){vec2 a=q[i],b=i==0?q[3]:i==1?q[0]:i==2?q[1]:q[2];
   vec2 e=b-a,w=p-a;d=min(d,length(w-e*clamp(dot(w,e)/max(dot(e,e),1.),0.,1.)));
   if((a.y>p.y)!=(b.y>p.y)&&p.x<e.x*(p.y-a.y)/e.y+a.x)in_=!in_;}
 if(in_){col=world(p);al=1.;}
  float k=1.-smoothstep(1.,2.5,d);
  col=mix(col,vec3(1),k);al=max(al,k);}
 gl_FragColor=vec4(col*al,al);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let U={};
function initGL(){
 const pr=gl.createProgram();
 gl.attachShader(pr,shader(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
 gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const k of ['WRAP_S','WRAP_T'])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(const k of ['res','off','size','q','t','open','mode'])U[k]=gl.getUniformLocation(pr,k);
}
let W,H,view,model,hands=[],cur=0,lastV=-1,cool=0,touching=false;
function resize(){const d=Math.min(devicePixelRatio,1.5);W=glc.width=fxc.width=innerWidth*d|0;H=glc.height=fxc.height=innerHeight*d|0;gl.viewport(0,0,W,H);
 if(video.videoWidth){const s=Math.max(W/video.videoWidth,H/video.videoHeight),w=video.videoWidth*s,h=video.videoHeight*s;view={x:(W-w)/2,y:(H-h)/2,w,h}}}
addEventListener('resize',resize);video.onresize=resize;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const bones=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
const label=()=>$('hud').textContent='MODE: 2D (xoay & kéo)\nBỘ LỌC: '+names[cur]+'  [Chạm ngón cái - ngón út]\nViết: giơ ngón trỏ | Xóa: bấm nút Xóa chữ\nĐổi camera: phím C';
const next=()=>{cur=(cur+1)%names.length;label()};
function read(lm){const p=lm.map(k=>({x:view.x+(1-k.x)*view.w,y:view.y+k.y*view.h}));return{p,s:dist(p[0],p[9])}}
function detect(){
 const found=model.detectForVideo(video,performance.now()).landmarks.map(read).sort((a,b)=>a.p[0].x-b.p[0].x);
 // làm mượt khớp tay để không rung
 found.forEach(h=>{const old=hands.find(o=>dist(o.p[0],h.p[0])<h.s);h.stroke=old?.stroke;if(old)h.p=h.p.map((n,i)=>{const o=old.p[i],a=Math.min(1,.3+dist(o,n)/h.s*2);return{x:o.x+(n.x-o.x)*a,y:o.y+(n.y-o.y)*a}})});
 hands=found;
}
let ink=[];
const clearBtn=document.body.appendChild(Object.assign(document.createElement('button'),{id:'clear',textContent:'Xóa chữ'}));
clearBtn.onclick=e=>{e.stopPropagation();clearBtn.blur();ink=[];hands.forEach(h=>h.stroke=null)};
const up=(h,a,b)=>dist(h.p[a],h.p[0])>dist(h.p[b],h.p[0])*1.15;
const folded=h=>!up(h,12,10)&&!up(h,16,14)&&!up(h,20,18);
// khung xương thu nhỏ bên phải
const tips=['#ff5fa2','#ffd23f','#5dff9b','#4fd8ff','#c58bff','#fff'];
function skeleton(){
 const pw=Math.min(W*.3,H*.55),ph=pw*video.videoHeight/video.videoWidth,x=W-pw-16,y=(H-ph)/2;
 g.save();g.fillStyle='#000b';g.strokeStyle='#ff9fcb';g.lineWidth=3;g.beginPath();g.rect(x,y,pw,ph);g.fill();g.stroke();g.clip();
 g.lineWidth=4;g.lineCap='round';
 for(const h of hands){
  const P=h.p.map(q=>({x:x+(q.x-view.x)/view.w*pw,y:y+(q.y-view.y)/view.h*ph}));
  bones.forEach((f,n)=>{g.strokeStyle=g.fillStyle=tips[n];g.beginPath();f.forEach(i=>g.lineTo(P[i].x,P[i].y));g.stroke();
   f.forEach(i=>{g.beginPath();g.arc(P[i].x,P[i].y,4,0,7);g.fill()})});
 }
 g.fillStyle='#fff';g.font=`bold ${pw/18|0}px monospace`;g.fillText('KHUNG XƯƠNG: '+hands.length+' tay',x+8,y+pw/14);g.restore();
}
function frame(now){
 requestAnimationFrame(frame);
 if(video.readyState<2||video.currentTime===lastV)return;
 lastV=video.currentTime;detect();
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video);
 const touch=hands.some(h=>up(h,12,10)&&dist(h.p[4],h.p[20])<h.s*.35);
 if(touch&&!touching&&now>cool){next();cool=now+700}
 touching=touch;
 const [a,b]=hands;
 let pen=false,fist=false;
 for(const h of hands){
  const write=up(h,8,6)&&folded(h);
  if(!up(h,8,6)&&folded(h))fist=true;
  if(write){pen=true;if(!ink.includes(h.stroke))ink.push(h.stroke=[]);h.stroke.push(h.p[8])}
  else h.stroke=null;
 }
 const show=b&&!pen&&!fist;
 gl.uniform2f(U.res,W,H);gl.uniform2f(U.off,view.x,view.y);gl.uniform2f(U.size,view.w,view.h);
 if(show)gl.uniform2fv(U.q,[a.p[8],b.p[8],b.p[4],a.p[4]].flatMap(p=>[p.x,p.y]));
 gl.uniform1f(U.t,now/1000%1000);gl.uniform1f(U.open,show?1:0);gl.uniform1i(U.mode,cur);
 gl.drawArrays(gl.TRIANGLES,0,3);
 g.clearRect(0,0,W,H);skeleton();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=1.5;
 g.lineWidth=7;g.lineCap=g.lineJoin='round';
 for(const l of ink)if(l.length){g.beginPath();g.moveTo(l[0].x,l[0].y);l.forEach(p=>g.lineTo(p.x,p.y));g.stroke()}
 g.lineWidth=1.5;
 for(const h of hands){
  for(const f of bones){g.beginPath();f.forEach(i=>g.lineTo(h.p[i].x,h.p[i].y));g.stroke()}
  for(const p of h.p){g.beginPath();g.arc(p.x,p.y,3.5,0,7);g.fill()}
 }
}
addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.());
let camIndex=-1;
async function switchCam(){
 const cams=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');
 const now=video.srcObject.getVideoTracks()[0].getSettings().deviceId;
 if(camIndex<0)camIndex=cams.findIndex(d=>d.deviceId===now);
 camIndex=(camIndex+1)%cams.length;
 try{
  const stream=await navigator.mediaDevices.getUserMedia({video:{deviceId:{exact:cams[camIndex].deviceId}}});
  video.srcObject.getTracks().forEach(t=>t.stop());
  video.srcObject=stream;await video.play();resize();lastV=-1;label();
  $('hud').textContent+='\nCamera: '+cams[camIndex].label+' '+video.videoWidth+'x'+video.videoHeight;
 }catch(err){$('hud').textContent='Không mở được '+cams[camIndex].label+'. Nhấn C để thử camera khác.'}
}
addEventListener('keydown',e=>{if(e.code==='Space')next();if(e.code==='KeyC'&&video.srcObject)switchCam()});
(async()=>{
 try{
  initGL();
  const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const {HandLandmarker,FilesetResolver}=await import(base+'/vision_bundle.mjs');
  model=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'GPU'},runningMode:'VIDEO',numHands:2});
  video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});
  await video.play();resize();label();requestAnimationFrame(frame);
 }catch(err){$('hud').textContent='Không mở được. Kiểm tra mạng, quyền camera rồi tải lại trang.\n'+err.message}
})();
