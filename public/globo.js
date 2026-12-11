/* FUT27 · planeta para elegir el idioma. Se dibuja punto a punto en un canvas (proyeccion
   ortografica); los continentes son contornos simplificados hechos a mano. Las banderas son
   los paises que se pueden elegir; cada uno pone su idioma. */
var PAISES_IDIOMA=[
 {cod:"us",n:"EE. UU.",lat:39,lon:-98,l:"en"},
 {cod:"mx",n:"MÉXICO",lat:23.6,lon:-102.5,l:"es"},
 {cod:"br",n:"BRASIL",lat:-10,lon:-52,l:"pt"},
 {cod:"ar",n:"ARGENTINA",lat:-34.6,lon:-64,l:"es"},
 {cod:"pt",n:"PORTUGAL",lat:39.6,lon:-8,l:"pt"},
 {cod:"es",n:"ESPAÑA",lat:40.2,lon:-3.7,l:"es"},
 {cod:"en",n:"INGLATERRA",lat:52.5,lon:-1.5,l:"en"},
 {cod:"fr",n:"FRANCIA",lat:46.6,lon:2.4,l:"fr"},
 {cod:"de",n:"ALEMANIA",lat:51.1,lon:10.4,l:"de"},
 {cod:"it",n:"ITALIA",lat:42.8,lon:12.5,l:"it"}
];
var CONTINENTES=[
 [[-165,65],[-158,71],[-140,70],[-125,70],[-110,68],[-95,70],[-85,68],[-80,63],[-90,58],[-82,52],[-78,58],[-70,60],[-62,58],[-56,52],[-66,45],[-70,42],[-76,38],[-76,35],[-81,31],[-80,26],[-82,25],[-84,30],[-90,29],[-97,27],[-97,22],[-92,18],[-87,21],[-88,16],[-83,15],[-83,10],[-79,9],[-80,8],[-85,10],[-92,14],[-96,16],[-105,20],[-106,23],[-110,24],[-112,29],[-110,23],[-115,30],[-118,34],[-124,40],[-124,46],[-123,49],[-130,54],[-136,58],[-145,60],[-152,59],[-158,57],[-162,60],[-165,62]],
 [[-80,9],[-77,8],[-72,12],[-62,11],[-60,8],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-13],[-39,-18],[-41,-22],[-48,-26],[-49,-29],[-53,-34],[-58,-35],[-57,-38],[-62,-39],[-65,-42],[-66,-47],[-69,-51],[-68,-55],[-72,-54],[-74,-50],[-75,-45],[-73,-38],[-71,-30],[-70,-18],[-75,-15],[-77,-12],[-81,-6],[-81,-2],[-80,1],[-78,4],[-77,7]],
 [[-9,43],[-9,39],[-6,36],[-2,37],[0,39],[3,42],[3,43],[7,43],[10,44],[12,42],[16,38],[18,40],[13,45],[19,42],[24,38],[23,40],[26,41],[29,41],[36,36],[35,33],[34,31],[32,30],[34,28],[39,22],[43,13],[45,13],[52,16],[57,19],[59,22],[56,25],[54,24],[51,26],[48,30],[50,30],[57,26],[62,25],[67,24],[70,21],[73,17],[77,8],[80,12],[80,15],[87,21],[91,22],[94,17],[98,16],[98,8],[101,3],[104,1],[103,6],[100,13],[105,9],[109,12],[106,20],[110,21],[117,23],[121,28],[122,31],[120,36],[122,37],[119,39],[121,40],[125,40],[127,38],[129,35],[129,40],[133,43],[140,48],[141,53],[136,54],[143,59],[155,59],[163,60],[160,65],[170,63],[180,65],[180,69],[170,70],[160,70],[150,72],[140,72],[130,71],[115,73],[105,77],[95,76],[80,73],[70,73],[68,69],[60,69],[55,68],[44,68],[40,66],[33,67],[29,71],[23,70],[15,68],[10,63],[5,62],[6,58],[10,59],[12,56],[18,60],[19,63],[25,65],[21,61],[24,60],[30,60],[22,58],[21,55],[14,54],[10,54],[8,56],[8,54],[5,53],[3,51],[-2,49],[-5,48],[-1,46],[-2,44]],
 [[-17,21],[-17,15],[-15,11],[-13,8],[-8,4],[-3,5],[3,6],[9,4],[9,1],[12,-5],[13,-12],[12,-17],[15,-27],[18,-33],[20,-35],[26,-34],[32,-29],[35,-24],[35,-19],[40,-15],[40,-10],[39,-5],[42,0],[46,2],[51,11],[44,11],[43,13],[39,18],[35,23],[34,28],[32,31],[25,32],[20,31],[19,30],[16,31],[11,33],[10,37],[3,37],[-2,35],[-6,36],[-10,30],[-13,27]],
 [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
 [[114,-22],[114,-34],[118,-35],[124,-34],[131,-31],[137,-34],[140,-38],[146,-39],[150,-37],[153,-31],[153,-25],[146,-19],[145,-15],[142,-11],[141,-17],[136,-15],[137,-12],[132,-11],[129,-15],[125,-14],[122,-18]],
 [[-55,60],[-43,60],[-38,65],[-22,70],[-20,75],[-18,80],[-30,83],[-55,82],[-70,78],[-66,76],[-58,75],[-55,70],[-53,66]],
 [[-5,50],[1,51],[2,53],[-1,55],[-2,57],[-2,58.6],[-5,58.6],[-6,57],[-5,55],[-3,54],[-4,53],[-5,52],[-4,51]],
 [[-6,52],[-6,54.5],[-8,55.2],[-10,54],[-10,52]],
 [[130,31],[132,34],[135,34],[140,35],[141,39],[142,43],[145,44],[141,45],[140,41],[139,38],[136,37],[132,35]],
 [[109,1],[110,-3],[116,-4],[119,1],[117,7],[113,3]],
 [[95,5],[98,4],[106,-6],[103,-5],[96,2]],
 [[172,-34],[178,-38],[174,-42],[171,-46],[167,-46],[171,-41]],
 [[-24,64],[-22,66],[-15,66.5],[-13,65],[-18,63.4]],
 [[141,-2],[150,-6],[147,-10],[141,-9]]
];
var Globo=(function(){
 var cv,ctx,img,N=520,R=N/2-2,X,Y,Z,DENTRO,tierra,MW=720,MH=360;
 var lon0=-3.7,lat0=30,objLon=-3.7,objLat=30,arr=null,ultimoArr=0,anim=0,vivo=false,alCambiar=null,sel=5;
 function mapa(){var c=document.createElement("canvas");c.width=MW;c.height=MH;var g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,MW,MH);g.fillStyle="#fff";
  CONTINENTES.forEach(function(p){g.beginPath();p.forEach(function(q,i){var x=(q[0]+180)/360*MW,y=(90-q[1])/180*MH;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()});
  var d=g.getImageData(0,0,MW,MH).data;tierra=new Uint8Array(MW*MH);for(var i=0;i<MW*MH;i++)tierra[i]=d[i*4]>127?1:0}
 function prepara(){var n=N*N;X=new Float32Array(n);Y=new Float32Array(n);Z=new Float32Array(n);DENTRO=new Uint8Array(n);
  for(var py=0;py<N;py++)for(var px=0;px<N;px++){var x=(px+.5-N/2)/R,y=(N/2-py-.5)/R,r=x*x+y*y,i=py*N+px;if(r<=1){X[i]=x;Y[i]=y;Z[i]=Math.sqrt(1-r);DENTRO[i]=1}}}
 function pinta(){var d=img.data,cl=Math.cos(lat0*Math.PI/180),sl=Math.sin(lat0*Math.PI/180),L0=lon0*Math.PI/180,G=180/Math.PI;
  for(var i=0,n=N*N;i<n;i++){var o=i*4;if(!DENTRO[i]){d[o+3]=0;continue}
   var x=X[i],y=Y[i],z=Z[i],sp=y*cl+z*sl,zp=z*cl-y*sl,lat=Math.asin(sp)*G,lon=(L0+Math.atan2(x,zp))*G;
   lon=((lon+180)%360+360)%360-180;
   var u=Math.floor((lon+180)/360*MW),v=Math.floor((90-lat)/180*MH);if(u>=MW)u=MW-1;if(v>=MH)v=MH-1;if(v<0)v=0;
   var luz=.62+.38*Math.max(0,-.35*x+.45*y+.82*z),borde=Math.pow(z,.35);
   var r,g,b;
   if(tierra[v*MW+u]){r=168;g=196;b=246}else{r=18;g=70;b=196}
   var mlo=Math.abs(((lon%30)+30)%30-15),mla=Math.abs(((lat%30)+30)%30-15);
   if(mlo>14.45||mla>14.45){r=r*.75+175*.25;g=g*.75+200*.25;b=b*.75+245*.25}
   var k=luz*(.55+.45*borde);d[o]=r*k;d[o+1]=g*k;d[o+2]=b*k;d[o+3]=z<.04?255*z/.04:255}
  ctx.putImageData(img,0,0);pines()}
 function vista(lat,lon){var p=Math.PI/180,f=lat*p,dl=(lon-lon0)*p,a=lat0*p;
  return{x:Math.cos(f)*Math.sin(dl),y:Math.sin(f)*Math.cos(a)-Math.cos(f)*Math.cos(dl)*Math.sin(a),z:Math.sin(f)*Math.sin(a)+Math.cos(f)*Math.cos(dl)*Math.cos(a)}}
 var caja,pinesDiv;
 function pines(){var W=caja.clientWidth||700,r=W/2*(R/(N/2));
  PAISES_IDIOMA.forEach(function(p,i){var e=p.el,v=vista(p.lat,p.lon);
   if(v.z<.08){e.style.display="none";return}
   var s=i===sel?1.7:1,w=48*s;e.style.display="block";e.style.width=w+"px";e.style.height=(w*.75)+"px";
   e.style.left=(W/2+v.x*r-w/2)+"px";e.style.top=(W/2-v.y*r-w*.375)+"px";e.style.opacity=Math.min(1,.25+v.z);
   e.style.zIndex=Math.round(v.z*100)+(i===sel?200:0);e.style.outline=i===sel?"5px solid #eef5ff":"2px solid rgba(225,238,255,.7)"})}
 function corto(a,b){var d=((b-a)%360+540)%360-180;return d}
 function bucle(){if(!vivo){anim=0;return}
  var ahora=Date.now(),mover=!arr&&ahora-ultimoArr>2200;
  if(mover){var dl=corto(lon0,objLon),da=objLat-lat0;
   if(Math.abs(dl)>.05||Math.abs(da)>.05){lon0+=dl*.08;lat0+=da*.08}else{lon0+=.04}}
  pinta();anim=requestAnimationFrame(bucle)}
 function elige(i,quieto){sel=(i+PAISES_IDIOMA.length)%PAISES_IDIOMA.length;var p=PAISES_IDIOMA[sel];objLon=p.lon;objLat=Math.max(-35,Math.min(45,p.lat*.8));
  if(!quieto)ultimoArr=0;if(alCambiar)alCambiar(p)}
 function iniciar(c,pd,cb){cv=c;caja=c.parentNode;pinesDiv=pd;alCambiar=cb;ctx=cv.getContext("2d");cv.width=N;cv.height=N;img=ctx.createImageData(N,N);mapa();prepara();
  PAISES_IDIOMA.forEach(function(p,i){var e=document.createElement("img");e.src="banderas/"+p.cod+".svg";e.alt="";e.dataset.pais=i;
   e.style.cssText="position:absolute;display:none;object-fit:cover;cursor:pointer;pointer-events:auto;box-shadow:0 4px 12px rgba(0,10,50,.55);transition:width .2s,height .2s";
   pd.appendChild(e);p.el=e});
  pd.addEventListener("click",function(e){var t=e.target.closest("[data-pais]");if(t){e.stopPropagation();elige(+t.dataset.pais);if(window.sfx)sfx("cambiar")}});
  function pos(e){var r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,r.width]}
  cv.addEventListener("pointerdown",function(e){var p=pos(e);arr={x:p[0],y:p[1],lon:lon0,lat:lat0,w:p[2]};cv.setPointerCapture(e.pointerId);cv.style.cursor="grabbing"});
  cv.addEventListener("pointermove",function(e){if(!arr)return;var p=pos(e),k=180/arr.w;lon0=arr.lon-(p[0]-arr.x)*k;lat0=Math.max(-70,Math.min(70,arr.lat+(p[1]-arr.y)*k))});
  function suelta(){if(arr){arr=null;ultimoArr=Date.now();cv.style.cursor="grab"}}
  cv.addEventListener("pointerup",suelta);cv.addEventListener("pointercancel",suelta)}
 function arrancar(){vivo=true;if(!anim)anim=requestAnimationFrame(bucle)}
 function parar(){vivo=false}
 function seleccion(){return sel}
 function poner(lang){for(var i=0;i<PAISES_IDIOMA.length;i++)if(PAISES_IDIOMA[i].cod===lang){elige(i,true);var p=PAISES_IDIOMA[i];lon0=p.lon;lat0=objLat;return}}
 return{iniciar:iniciar,arrancar:arrancar,parar:parar,elige:elige,seleccion:seleccion,poner:poner}
})();
