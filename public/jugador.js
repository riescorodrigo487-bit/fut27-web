/* FUT27 · tu jugador.
   Las capas salen de Blender (tools/jugador3d/humano.py, modelos CC0 de MakeHuman) y aqui se juntan y se tinen:
   base (piel y cara) + mascaras de la equipacion e iris (se multiplican por el color) + cejas y pelo (gris, se tinen). */
var Jugador=(function(){
 var DIR="img/jugador/";
 var GRUPO=[0,0,1,2,2,2];
 var TONOS=[["#f1d3bd"],["#c99a73"],["#e2bf97"],["#a86f4c"],["#7a4b2e"],["#4d2e1d"]];
 var CARAS=4,CEJAS=3;
 var PEINADOS=[["calvo","CALVO"],["rapado","RAPADO"],["corto","CORTO"],["corto2","CORTO CON VOLUMEN"],["medio","MEDIO"],["afro","AFRO"],["largo","LARGO"],["coleta","COLETA"]];
 var COL_PELO=[["#1b1512","NEGRO"],["#3d2718","CASTAÑO OSCURO"],["#6b4528","CASTAÑO"],["#9b6c40","CASTAÑO CLARO"],["#d6ad6b","RUBIO"],["#ead3a0","RUBIO CLARO"],["#93401f","PELIRROJO"],["#a3a3a3","CANOSO"]];
 var COL_OJOS=[["#4a2b17","MARRÓN OSCURO"],["#7d5130","MARRÓN"],["#b07d3c","MIEL"],["#6f9445","VERDE"],["#5f93d1","AZUL"],["#a5b4c2","GRIS"]];
 var BOTAS=[["#202020","NEGRAS"],["#f4f4f4","BLANCAS"],["#e03030","ROJAS"],["#2a6ae0","AZULES"],["#f7cf1d","AMARILLAS"],["#35c759","VERDES"],["#ff6fb0","ROSAS"],["#ff8a1f","NARANJAS"]];
 var DEF={tono:1,cara:0,peinado:"corto",pelo:1,cejas:0,ojos:1,botas:0,altura:182,pie:0,nac:0};

 var imgs={},canales={};
 function img(n){if(!imgs[n]){var i=new Image();i.src=DIR+n+".webp";imgs[n]=i}return imgs[n]}
 function lista(n,cb){var faltan=n.length,mal=false;if(!faltan)return cb(true);
  n.forEach(function(x){var i=img(x);function ok(){if(--faltan===0)cb(!mal)}
   if(i.complete&&i.naturalWidth)ok();else if(i.complete&&!i.naturalWidth){mal=true;ok()}
   else{i.addEventListener("load",ok,{once:true});i.addEventListener("error",function(){mal=true;ok()},{once:true})}})}
 function lienzo(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c}
 /* una mascara RGB -> tres lienzos blancos con la mascara como transparencia */
 function canal(n,k){var id=n+"#"+k;if(canales[id]!==undefined)return canales[id];
  var im=img(n),w=im.naturalWidth,h=im.naturalHeight;
  try{var c=lienzo(w,h),x=c.getContext("2d");x.drawImage(im,0,0);var d=x.getImageData(0,0,w,h),p=d.data;
   var out=[lienzo(w,h),lienzo(w,h),lienzo(w,h)];
   for(var j=0;j<3;j++){var o=out[j].getContext("2d"),od=o.createImageData(w,h),q=od.data;
    for(var i=0;i<p.length;i+=4){q[i]=q[i+1]=q[i+2]=255;q[i+3]=p[i+j]*p[i+3]/255}
    o.putImageData(od,0,0);canales[n+"#"+j]=out[j]}}
  catch(e){canales[n+"#0"]=canales[n+"#1"]=canales[n+"#2"]=null}
  return canales[id]}
 function capasDe(d,vista){var g=GRUPO[d.tono],fin="_g"+g+"_c"+d.cara+"_"+vista;
  return{base:"base_t"+d.tono+"_c"+d.cara+"_"+vista,m1:"mascara1"+fin,m2:"mascara2"+fin,cejas:"cejas_"+d.cejas+fin,
   pelo:d.peinado==="calvo"?null:"pelo_"+d.peinado+fin}}
 /* multiplica por el color lo que marca la mascara */
 function multiplica(x,m,color,tmp){if(!m)return;var t=tmp.getContext("2d");t.globalCompositeOperation="source-over";t.clearRect(0,0,tmp.width,tmp.height);
  t.drawImage(m,0,0);t.globalCompositeOperation="source-in";t.fillStyle=color;t.fillRect(0,0,tmp.width,tmp.height);t.globalCompositeOperation="source-over";
  x.globalCompositeOperation="multiply";x.drawImage(tmp,0,0);x.globalCompositeOperation="source-over"}
 /* una capa gris tenida de un color (mantiene su transparencia) encima */
 function encima(x,im,color,tmp){var t=tmp.getContext("2d");t.globalCompositeOperation="source-over";t.clearRect(0,0,tmp.width,tmp.height);
  t.drawImage(im,0,0);t.globalCompositeOperation="multiply";t.fillStyle=color;t.fillRect(0,0,tmp.width,tmp.height);
  t.globalCompositeOperation="destination-in";t.drawImage(im,0,0);t.globalCompositeOperation="source-over";x.drawImage(tmp,0,0)}
 function hex(v,tabla){return typeof v==="string"&&v.charAt(0)==="#"?v:(tabla[v]||tabla[0])[0]}
 /* d: aspecto; kit: {camiseta,ribete,pantalon,medias}; cb(lienzo) */
 function componer(d,kit,vista,cb){d=Object.assign({},DEF,d||{});var c=capasDe(d,vista),n=[c.base,c.m1,c.m2,c.cejas];if(c.pelo)n.push(c.pelo);
  lista(n,function(ok){var b=img(c.base);if(!b.naturalWidth)return cb(null);
   var w=b.naturalWidth,h=b.naturalHeight,out=lienzo(w,h),x=out.getContext("2d"),tmp=lienzo(w,h);
   x.drawImage(b,0,0);
   if(img(c.m1).naturalWidth){multiplica(x,canal(c.m1,0),kit.camiseta,tmp);multiplica(x,canal(c.m1,1),kit.pantalon,tmp);multiplica(x,canal(c.m1,2),kit.medias,tmp)}
   if(img(c.m2).naturalWidth){multiplica(x,canal(c.m2,0),hex(d.botas,BOTAS),tmp);multiplica(x,canal(c.m2,1),hex(d.ojos,COL_OJOS),tmp);multiplica(x,canal(c.m2,2),kit.ribete,tmp)}
   var pelo=hex(d.pelo,COL_PELO);
   if(img(c.cejas).naturalWidth)encima(x,img(c.cejas),pelo,tmp);
   if(c.pelo&&img(c.pelo).naturalWidth)encima(x,img(c.pelo),pelo,tmp);
   cb(out)})}
 /* dibuja en un lienzo visible: de pie sobre una sombra, mas alto o mas bajo segun la altura.
    De cuerpo entero el jugador esta vivo (respira, cambia el peso de pierna, mira, da saltitos): ver "vida" mas abajo */
 var turno=new WeakMap();
 function sitio(cv,im,alt,vista,zoom){var k=vista==="cuerpo"?Math.max(.9,Math.min(1.06,0.9+(alt-160)/45*0.16)):1;
  var esc=Math.min(cv.width/im.width,cv.height/im.height)*(zoom||1),w=im.width*esc*k,h=im.height*esc*k;return{w:w,h:h,X:(cv.width-w)/2,Y:cv.height-h}}
 function sombra(x,cv,s,f){var cy=cv.height-s.h*0.055,r=s.w*0.42*f;if(r<=4)return;var g=x.createRadialGradient(cv.width/2,cy,4,cv.width/2,cy,r);
  g.addColorStop(0,"rgba(2,10,40,"+(.55*f)+")");g.addColorStop(1,"rgba(2,10,40,0)");x.fillStyle=g;x.save();x.translate(cv.width/2,cy);x.scale(1,0.22);x.translate(-cv.width/2,-cy);
  x.beginPath();x.arc(cv.width/2,cy,r,0,7);x.fill();x.restore()}
 function dibujar(cv,d,kit,vista,op){op=op||{};var yo={};turno.set(cv,yo);
  componer(d,kit,vista,function(im){if(turno.get(cv)!==yo)return;var x=cv.getContext("2d");
   if(!im){quitarVida(cv);x.clearRect(0,0,cv.width,cv.height);x.fillStyle="rgba(200,220,255,.5)";x.font="40px Manga, sans-serif";x.textAlign="center";x.fillText("...",cv.width/2,cv.height/2);return}
   var alt=(d&&d.altura)||DEF.altura;
   if(vista==="cuerpo"&&!op.quieto&&darVida(cv,im,alt,op.zoom))return;
   quitarVida(cv);x.clearRect(0,0,cv.width,cv.height);
   var s=sitio(cv,im,alt,vista,op.zoom);if(vista==="cuerpo")sombra(x,cv,s,1);
   x.drawImage(im,s.X,s.Y,s.w,s.h)})}

 /* ---------------- vida ----------------
    La imagen del jugador se deforma con una malla en WebGL. Cada parte del cuerpo (capsulas medidas en la vista
    "cuerpo", 373x1080) se mueve a su manera y cada punto de la malla mezcla el movimiento de las partes que tiene cerca. */
 var PARTES=[ /* [x1,y1,x2,y2,radio]... */
  [[178,45,178,165,50]],                                  /* 0 cabeza */
  [[95,250,260,250,40],[178,280,178,470,88]],             /* 1 pecho y hombros */
  [[120,520,225,520,55]],                                 /* 2 cadera */
  [[55,245,37,420,22],[37,420,58,625,20]],                /* 3 brazo de la izquierda */
  [[300,245,325,425,22],[325,425,328,610,20]],            /* 4 brazo de la derecha */
  [[100,600,95,745,40],[95,745,84,985,30]],               /* 5 pierna de la izquierda */
  [[222,600,225,740,36],[225,740,226,950,28]],            /* 6 pierna de la derecha */
  [[65,1005,118,1050,30]],                                /* 7 pie de la izquierda */
  [[205,965,258,1032,30]]];                               /* 8 pie de la derecha */
 var CINTURA=[172,500],CUELLO=[178,198],HOMBRO=[[58,245],[298,245]],TOBILLO=[[85,990],[227,955]],CADERA=[[108,590],[222,590]];
 var BORDE={i:22,d:22,a:46,b:8},SALTO=30,AGACHE=10,MARGEN=0.965,PASO=10;
 var GL,vivos=new Map(),bucle=0;
 var quieto=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 function gl0(){if(GL!==undefined)return GL;GL=null;
  try{var c=document.createElement("canvas"),g=c.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});
   if(!g)return GL;
   var sh=function(t,s){var o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o};
   var p=g.createProgram();
   g.attachShader(p,sh(g.VERTEX_SHADER,"attribute vec2 p;attribute vec2 t;uniform vec2 m;varying vec2 v;void main(){v=t;gl_Position=vec4(p.x/m.x*2.0-1.0,1.0-p.y/m.y*2.0,0.0,1.0);}"));
   g.attachShader(p,sh(g.FRAGMENT_SHADER,"precision mediump float;uniform sampler2D s;varying vec2 v;void main(){gl_FragColor=texture2D(s,v);}"));
   g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error("enlace");
   g.useProgram(p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
   GL={c:c,g:g,aP:g.getAttribLocation(p,"p"),aT:g.getAttribLocation(p,"t"),uM:g.getUniformLocation(p,"m"),bP:g.createBuffer(),bT:g.createBuffer(),bI:g.createBuffer(),malla:null};
   c.addEventListener("webglcontextlost",function(e){e.preventDefault();GL=null;var v=Array.from(vivos.entries());vivos.clear();
    v.forEach(function(p){var cv=p[0],e2=p[1],x=cv.getContext("2d"),s=sitio(cv,e2.im,e2.alt,"cuerpo",e2.zoom);x.clearRect(0,0,cv.width,cv.height);sombra(x,cv,s,1);x.drawImage(e2.im,s.X,s.Y,s.w,s.h)})});
  }catch(e){GL=null}return GL}
 function distSeg(x,y,s,kx,ky){var ax=s[0]*kx,ay=s[1]*ky,bx=s[2]*kx,by=s[3]*ky,dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?((x-ax)*dx+(y-ay)*dy)/l:0;
  t=t<0?0:t>1?1:t;var ex=x-ax-t*dx,ey=y-ay-t*dy;return Math.sqrt(ex*ex+ey*ey)-s[4]*kx}
 /* la malla: un punto cada PASO px, con las tres partes que mas le tiran y su peso */
 function hacerMalla(W,H){var kx=W/373,ky=H/1080,nx=Math.ceil(W/PASO)+1,ny=Math.ceil(H/PASO)+1,n=nx*ny,sig=10*kx;
  var rx=new Float32Array(n),ry=new Float32Array(n),uv=new Float32Array(n*2),pi=new Uint8Array(n*3),pw=new Float32Array(n*3),w=new Float64Array(PARTES.length);
  for(var j=0;j<ny;j++)for(var i=0;i<nx;i++){var v=j*nx+i,x=Math.min(i*PASO,W),y=Math.min(j*PASO,H);rx[v]=x;ry[v]=y;uv[v*2]=x/W;uv[v*2+1]=y/H;
   for(var k=0;k<PARTES.length;k++){var d=1e9;PARTES[k].forEach(function(s){d=Math.min(d,distSeg(x,y,s,kx,ky))});w[k]=Math.exp(-Math.max(d,0)/sig)}
   var orden=[0,1,2,3,4,5,6,7,8].sort(function(a,b){return w[b]-w[a]}),tot=w[orden[0]]+w[orden[1]]+w[orden[2]];
   for(var q=0;q<3;q++){pi[v*3+q]=orden[q];pw[v*3+q]=w[orden[q]]/tot}}
  var idx=new Uint16Array((nx-1)*(ny-1)*6),o=0;
  for(j=0;j<ny-1;j++)for(i=0;i<nx-1;i++){var a=j*nx+i;idx[o++]=a;idx[o++]=a+1;idx[o++]=a+nx;idx[o++]=a+1;idx[o++]=a+nx+1;idx[o++]=a+nx}
  return{W:W,H:H,kx:kx,ky:ky,n:n,rx:rx,ry:ry,uv:uv,pi:pi,pw:pw,idx:idx,pos:new Float32Array(n*2)}}
 /* matrices 2D [a,b,c,d,e,f]: x'=a*x+c*y+e, y'=b*x+d*y+f */
 function mul(m,n){return[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]]}
 function mover(x,y){return[1,0,0,1,x,y]}
 function girar(p,g){var c=Math.cos(g),s=Math.sin(g);return mul(mover(p[0],p[1]),mul([c,s,-s,c,0,0],mover(-p[0],-p[1])))}
 function escalar(p,sx,sy){return mul(mover(p[0],p[1]),mul([sx,0,0,sy,0,0],mover(-p[0],-p[1])))}
 function aplica(m,p){return[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]]}
 function suave(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
 /* lo que hace en cada momento: respira y cambia el peso siempre; a ratos salta, mira a un lado o encoge los hombros */
 function gestos(e,t){var r={h:0,c:0,giro:0,brazos:0,hombros:0},a=e.accion;
  if(!a&&t>=e.sig){var n=e.cuenta++,tipo=n===0?"saltos":["saltos","mirar","saltos","hombros"][(n+Math.floor(Math.random()*2))%4];
   a=e.accion={tipo:tipo,t0:t,n:3+Math.floor(Math.random()*2),lado:Math.random()<.5?-1:1};a.dur=tipo==="saltos"?a.n*0.44+0.22:tipo==="mirar"?2.6:1.3}
  if(!a)return r;var u=t-a.t0;
  if(u>=a.dur){e.accion=null;e.sig=t+3.5+Math.random()*4;return r}
  if(a.tipo==="saltos"){var T=0.44,i=Math.floor(u/T),v=(u-i*T)/T;
   if(i<a.n){if(v<0.3)r.c=Math.sin(Math.PI*v/0.3)*(i===0?0.8:1);else r.h=Math.sin(Math.PI*(v-0.3)/0.7)}
   else{v=(u-a.n*T)/0.22;r.c=0.7*Math.sin(Math.PI*Math.min(1,v))}
   r.brazos=r.h*0.045}
  else if(a.tipo==="mirar")r.giro=a.lado*0.075*suave(0,0.5,u)*(1-suave(1.9,2.6,u));
  else r.hombros=Math.sin(Math.PI*Math.min(1,u/0.65))*(u<0.65?1:0)+Math.sin(Math.PI*Math.max(0,(u-0.65)/0.65))*(u>=0.65?0.6:0);
  return r}
 /* las matrices de cada parte en el momento t */
 function pose(e,t,M){var kx=M.kx,ky=M.ky,P=function(p){return[p[0]*kx,p[1]*ky]};
  var g=gestos(e,t),b=Math.sin(t*2*Math.PI/3.8),s=Math.sin(t*2*Math.PI/7.3+0.6);
  var lift=-g.h*SALTO*ky,px=7*s*kx,py=g.c*AGACHE*ky,cin=P(CINTURA),cue=P(CUELLO);
  var cad=mul(mover(px,py+lift),girar(cin,0.011*s));
  var beta=-0.55*px/(280*ky);
  var pecho=mul(mover(px,py+lift),mul(girar(cin,beta),escalar(cin,1+0.006*b,1+0.01*b+0.022*g.hombros)));
  var c2=aplica(pecho,cue),cab=mul(mover(c2[0]-cue[0],c2[1]-cue[1]),girar(cue,beta+0.028*Math.sin(t*2*Math.PI/9.1+1)+g.giro));
  var m=[cab,pecho,cad];
  [0,1].forEach(function(l){var h=P(HOMBRO[l]),h2=aplica(pecho,h),sw=(l?-1:1)*(0.016*Math.sin(t*2*Math.PI/3.8+0.5)+g.brazos);
   m[3+l]=mul(mover(h2[0]-h[0],h2[1]-h[1]),girar(h,beta+sw))});
  [0,1].forEach(function(l){var A=P(TOBILLO[l]),C=P(CADERA[l]),ux=C[0]-A[0],uy=C[1]-A[1],L=ux*ux+uy*uy;
   /* la cadera se va (px,py) y el tobillo se queda: lo de en medio se reparte */
   var fx=ux/L,fy=uy/L,D=[px,py];
   m[5+l]=[1+D[0]*fx,D[1]*fx,D[0]*fy,1+D[1]*fy,-D[0]*(A[0]*fx+A[1]*fy),lift-D[1]*(A[0]*fx+A[1]*fy)]});
  m[7]=mover(0,lift);m[8]=mover(0,lift);
  return{m:m,h:g.h}}
 function darVida(cv,im,alt,zoom){if(quieto||!gl0())return false;var ya=vivos.get(cv);quitarVida(cv);
  var g=GL.g,tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  try{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im)}catch(err){g.deleteTexture(tex);return false}
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  /* si ya se movia (otro peinado, otra equipacion...) sigue el mismo movimiento sin cortes */
  var e={im:im,tex:tex,alt:alt,zoom:(zoom||1)*MARGEN,t0:ya?ya.t0:performance.now(),sig:ya?ya.sig:1.2,cuenta:ya?ya.cuenta:0,accion:ya?ya.accion:null};
  vivos.set(cv,e);pintarVivo(cv,e,(performance.now()-e.t0)/1000);
  if(!bucle)bucle=requestAnimationFrame(animar);return true}
 function quitarVida(cv){var e=vivos.get(cv);if(!e)return;vivos.delete(cv);if(GL)GL.g.deleteTexture(e.tex)}
 function animar(ahora){bucle=0;vivos.forEach(function(e,cv){if(!cv.isConnected){quitarVida(cv);return}
   if(cv.offsetParent)pintarVivo(cv,e,(ahora-e.t0)/1000)});
  if(vivos.size)bucle=requestAnimationFrame(animar)}
 function pintarVivo(cv,e,t){if(!GL)return;var g=GL.g,im=e.im,W=im.width,H=im.height,M=GL.malla;
  if(!M||M.W!==W||M.H!==H){M=GL.malla=hacerMalla(W,H);
   g.bindBuffer(g.ARRAY_BUFFER,GL.bT);g.bufferData(g.ARRAY_BUFFER,M.uv,g.STATIC_DRAW);
   g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,GL.bI);g.bufferData(g.ELEMENT_ARRAY_BUFFER,M.idx,g.STATIC_DRAW)}
  var bi=Math.round(BORDE.i*M.kx),ba=Math.round(BORDE.a*M.ky),cw=W+bi+Math.round(BORDE.d*M.kx),ch=H+ba+Math.round(BORDE.b*M.ky);
  if(GL.c.width!==cw||GL.c.height!==ch){GL.c.width=cw;GL.c.height=ch}
  var ps=pose(e,t,M),m=ps.m,pos=M.pos,rx=M.rx,ry=M.ry,pi=M.pi,pw=M.pw;
  for(var v=0;v<M.n;v++){var x=rx[v],y=ry[v],X=0,Y=0;
   for(var q=0;q<3;q++){var w=pw[v*3+q];if(!w)continue;var a=m[pi[v*3+q]];X+=w*(a[0]*x+a[2]*y+a[4]);Y+=w*(a[1]*x+a[3]*y+a[5])}
   pos[v*2]=X+bi;pos[v*2+1]=Y+ba}
  g.viewport(0,0,cw,ch);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform2f(GL.uM,cw,ch);
  g.bindTexture(g.TEXTURE_2D,e.tex);
  g.bindBuffer(g.ARRAY_BUFFER,GL.bP);g.bufferData(g.ARRAY_BUFFER,pos,g.DYNAMIC_DRAW);g.enableVertexAttribArray(GL.aP);g.vertexAttribPointer(GL.aP,2,g.FLOAT,false,0,0);
  g.bindBuffer(g.ARRAY_BUFFER,GL.bT);g.enableVertexAttribArray(GL.aT);g.vertexAttribPointer(GL.aT,2,g.FLOAT,false,0,0);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,GL.bI);g.drawElements(g.TRIANGLES,M.idx.length,g.UNSIGNED_SHORT,0);
  var x2=cv.getContext("2d"),s=sitio(cv,im,e.alt,"cuerpo",e.zoom),k=s.w/W;
  x2.clearRect(0,0,cv.width,cv.height);sombra(x2,cv,s,1-0.45*ps.h);
  x2.drawImage(GL.c,s.X-bi*k,s.Y-ba*k,cw*k,ch*k)}
 /* colores de la equipacion a partir de los dos del club */
 function luz(h){var n=parseInt(h.slice(1),16);return(((n>>16)&255)*299+((n>>8)&255)*587+(n&255)*114)/1000}
 function kitDe(a,b){return{camiseta:a,ribete:b,pantalon:luz(a)>200?a:b,medias:a}}
 /* para el motor: piel 1-4, color y peinado del juego */
 function motor(d){d=Object.assign({},DEF,d||{});
  return{piel:[1,2,2,3,4,4][d.tono]||2,pelo:["black","brown","brown","darkblonde","blonde","blonde","red","blonde"][d.pelo]||"black",
   peinado:{calvo:"bald",rapado:"short01",corto:"short01",corto2:"short02",medio:"medium01",afro:"medium02",largo:"long01",coleta:"long02"}[d.peinado]||"short01",
   altura:(d.altura||182)/100}}
 return{DEF:DEF,TONOS:TONOS,CARAS:CARAS,CEJAS:CEJAS,PEINADOS:PEINADOS,COL_PELO:COL_PELO,COL_OJOS:COL_OJOS,BOTAS:BOTAS,
  componer:componer,dibujar:dibujar,kitDe:kitDe,motor:motor}
})();
