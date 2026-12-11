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
 /* dibuja en un lienzo visible: de pie sobre una sombra, mas alto o mas bajo segun la altura */
 var turno=new WeakMap();
 function dibujar(cv,d,kit,vista,op){op=op||{};var yo={};turno.set(cv,yo);
  componer(d,kit,vista,function(im){if(turno.get(cv)!==yo)return;var x=cv.getContext("2d");x.clearRect(0,0,cv.width,cv.height);
   if(!im){x.fillStyle="rgba(200,220,255,.5)";x.font="40px Manga, sans-serif";x.textAlign="center";x.fillText("...",cv.width/2,cv.height/2);return}
   var alt=(d&&d.altura)||DEF.altura,k=vista==="cuerpo"?Math.max(.9,Math.min(1.06,0.9+(alt-160)/45*0.16)):1;
   var esc=Math.min(cv.width/im.width,cv.height/im.height)*(op.zoom||1),w=im.width*esc*k,h=im.height*esc*k,X=(cv.width-w)/2,Y=cv.height-h;
   if(vista==="cuerpo"){var g=x.createRadialGradient(cv.width/2,cv.height-h*0.055,4,cv.width/2,cv.height-h*0.055,w*0.42);
    g.addColorStop(0,"rgba(2,10,40,.55)");g.addColorStop(1,"rgba(2,10,40,0)");x.fillStyle=g;x.save();x.translate(cv.width/2,cv.height-h*0.055);x.scale(1,0.22);x.translate(-cv.width/2,-(cv.height-h*0.055));
    x.beginPath();x.arc(cv.width/2,cv.height-h*0.055,w*0.42,0,7);x.fill();x.restore()}
   x.drawImage(im,X,Y,w,h)})}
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
