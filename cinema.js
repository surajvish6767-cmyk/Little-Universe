// All motion is derived from the playhead. Seeking to any time reconstructs that frame.
// The scene coordinates have a constant height of 900 and a variable width.
function Cinema(canvas, images) {
  const g=canvas.getContext('2d',{alpha:false}), PI=Math.PI, TAU=2*PI;
  const {sin,cos,pow,sqrt,min,max,abs,floor}=Math;
  const cream='#fff5df', gold='#ffdb94';
  let W, C, tall, type, H=900, cache={};
  const clamp=x=>min(1,max(0,x));
  const lerp=(a,b,p)=>a+(b-a)*p;
  const curve=x=>x*x*(3-2*x);
  const ramp=(a,b,x)=>curve(clamp((x-a)/(b-a)));
  const during=(x,a,b,r=.8)=>ramp(a,a+r,x)*ramp(b,b-r,x);
  const mod=(x,b)=>((x%b)+b)%b;
  const rnd=i=>mod(sin(i*78.233+3.9)*43758.547,1);
  function scope(x,y,s,fn,rotation=0,ys=s){
    g.save();g.translate(x,y);g.rotate(rotation);g.scale(s,ys);fn();g.restore();
  }
  function fade(a,fn){
    if(a<=.001)return;
    g.save();g.globalAlpha*=clamp(a);fn();g.restore();
  }
  function grad(x,y,x1,y1,...cols){
    const p=g.createLinearGradient(x,y,x1,y1);
    cols.forEach((c,i)=>p.addColorStop(i/(cols.length-1),c));return p;
  }
  function rect(x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
  function oval(x,y,a,b,fill,rot=0){
    if(a<=0||b<=0)return;
    g.beginPath();g.ellipse(x,y,a,b,rot,0,TAU);g.fillStyle=fill;g.fill();
  }
  function path(d,fill,line,width=1){
    const shape=cache[d]||(cache[d]=new Path2D(d));
    if(fill){g.fillStyle=fill;g.fill(shape)}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(shape)}
  }
  function glow(x,y,r,a=1,col='255,173,62'){
    if(a<=.001||r<=0)return;
    const l=g.createRadialGradient(x,y,0,x,y,r);
    l.addColorStop(0,'rgba('+col+','+a+')');l.addColorStop(.28,'rgba('+col+','+a*.44+')');
    l.addColorStop(1,'rgba('+col+',0)');rect(x-r,y-r,2*r,2*r,l);
  }
  function sparkle(x,y,size,alpha=1){
    fade(alpha,()=>scope(x,y,size,()=>path('M0 -1 Q.07 -.1 .73 0 Q.07 .1 0 1 Q-.07 .1 -.73 0 Q-.07 -.1 0 -1','#fff6cf')));
  }
  function words(str,x,y,size,font='Poem',color=cream,align='center',maxW=W*.94){
    g.font=size+'px '+font;g.textAlign=align;g.fillStyle=color;g.textBaseline='middle';
    g.fillText(str,x,y,maxW);
  }
  function copy(str,x,y,size,width,align='center',leading=1.46,font='Sans'){
    g.font=size+'px '+font;
    let line='',lines=[];
    for(let w of str.split(' ')){
      if(line && g.measureText(line+' '+w).width>width){lines.push(line);line=w}
      else line+=(line?' ':'')+w;
    }
    lines.push(line);
    lines.forEach((l,i)=>words(l,x,y+i*size*leading,size,font,'#fff6e9',align,width));
    return lines.length*size*leading;
  }
  function rule(x,y,s){
    scope(x,y,s,()=>{
      rect(-95,-.55,190,1.1,grad(-95,0,95,0,'#ffde8f00','#ffde8fee','#ffde8f00'));
      sparkle(0,0,11);
      for(const d of [-1,1]) oval(d*18,0,2.5,2.5,gold);
    });
  }
  // World-space crop. The focal point can travel independently from screen centre.
  function camera(name,zoom=1,fx=.5,fy=.5,sx=.5,sy=.5,extra,part){
    const im=images[name],top=part?part[0]:0,ih=part?part[1]:im.height,iw=im.width;
    // Preserve both people in the widest two-person scenes on a vertical phone.
    // Keep the central action across the top and fade the set into the caption.
    const narrow = W<790 && (name==='home'||name==='blessing'||name==='wedding'||name==='vows');
    const viewH=narrow?(name==='home'?max(337,W*.61):510):H;
    const y0=narrow&&name==='home'?48:0;
    const scale=max(W/iw,viewH/ih)*zoom;
    const dx=min(0,max(W-iw*scale,W*sx-iw*fx*scale));
    const dy=y0+min(0,max(viewH-ih*scale,viewH*sy-ih*fy*scale));
    scope(dx,dy,scale,()=>{
      g.drawImage(im,0,top,iw,ih,0,0,iw,ih);
      if(extra)extra(iw,ih,im);
    });
    if(narrow){
      const edge=viewH+y0;
      if(y0)rect(0,0,W,y0+73,grad(0,0,0,y0+73,'#0c0c24','#0c0c24','#0c0c2400'));
      rect(0,edge-91,W,92,grad(0,edge-91,0,edge,'#0c0c2400','#0c0c24'));
      rect(0,edge,W,H-edge,'#0c0c24');
    }
  }
  function shade(top=.1,bottom=.63) {
    rect(0,0,W,H,grad(0,0,0,H,'rgba(8,8,30,'+top+')','#100d2605','rgba(10,6,26,'+bottom+')'));
  }
  function petals(t,n=29,wind=1){
    for(let i=0;i<n;i++){
      const a=rnd(9*i),b=rnd(i+3),z=rnd(16*i+8),v=t*wind;
      const y=mod(1140*a+(38+70*z)*v+24*sin(v+i),1140)-120;
      const x=mod(b*(W+280)-v*(28+60*z)+55*sin(v*.95+i),W+280)-140;
      const s=3+10*z*z,rotate=v*(1+z*2)+a*8;
      fade(.4+.49*z,()=>scope(x,y,s,()=>{
        path('M-1 0 Q-.4 -1.1 .28 -.82 C1.4 -.8 1 .5 .49 .53 Q-.2 .68 -1 0',i%3?'#f78399':'#ffbd9f');
        path('M-.98 0 Q-.44 .56 .61 .38 Q.15 .17 -.98 0','#bd306e');
      },rotate,.12*s+.86*s*abs(cos(rotate*.68))));
    }
  }
  function fireflies(t,n=48,high=false){
    for(let i=0;i<n;i++){
      const z=rnd(i+1),p=rnd(5*i+8)*30,tau=t*(.55+z*.46)+p;
      const x=mod(W*rnd(i*189)+49*cos(tau*.53)+14*sin(tau*1.7),W);
      const y=high?mod(990*rnd(15*i+10)-t*(13+z*23)+15*sin(tau),990)-35:410+430*rnd(i+8)+53*sin(tau*.74);
      const k=.5+.49*sin(tau*2),r=(.7+2.1*z)*k;
      glow(x,y,13*r,.42*k);
      oval(x,y,r,r,'#ffffc5');
    }
  }
  function water(t,x,y,h,w){
    for(let i=1;i<110;i++){
      const p=rnd(i*26),k=t*(1+rnd(i*23)*1.4)+i;
      const a=x+w*(.36+p)*(.91-rnd(i)*1.82)+sin(k*.66)*10;
      const b=y+h*p+sin(k)*2;
      const d=(1+cos(k))*.5;
      fade(.06+d*.6,()=>oval(a,b,(2+p*19)*(.18+d),.56+p*.83,'#ffe6c2'));
      if(i%12===0)sparkle(a,b,4+5*p,d**5);
    }
  }
  function sky(t){
    for(let i=1;i<106;i++){
      const x=rnd(i)*1100,y=rnd(i-18)*434,k=(1+sin(i+t*(.68+rnd(i))))/2;
      if(i%11===1)sparkle(x,y,k*6+1,k);
      else oval(x,y,.27+1.03*k,.27+1.03*k,'#e9e7fc');
    }
    const u=mod(t+2,9)/9;
    if(u<.22){
      const q=u/.22,x=860-471*q,y=42+211*q;
      fade(sin(PI*q),()=>scope(x,y,1,()=>{
        rect(0,-1,160,2,grad(0,0,160,0,'#fff5c9','#ffd69000'));sparkle(0,0,6);
      },-.422));
    }
    glow(926,202,161,.15+.04*sin(t),'255,223,175');
    water(t,867,589,217,85);
    [[1078,810],[1240,692],[1551,739],[1109,652],[1504,666],[1337,531],[1496,522],[1428,578],[1228,359],[1175,553]].forEach(([x,y],i)=>{
      glow(x,y,i===7?133:81,.36+.1*sin(3*t+i)+.06*sin(8*t+i));sparkle(x,y,7+5*sin(3*t+i),.6);
    });
  }
  function lake(t,mode='cover'){
    const u=mode==='cover'?0:ramp(5,19,t);
    const v=mode==='cover'?.017*(1+sin(t*.28)):0;
    const f=tall?lerp(.766,.856,u):lerp(.56,.85,u);
    camera('night',1+v+u*1.1,f,.5+u*.102,.5,.5,()=>sky(t));
  }
  // A symmetric four-wing butterfly. Each wing hinges and foreshortens on its own beat.
  function butterfly(x,y,s,t,bank=0){
    glow(x,y,82*s,.47);glow(x,y,28*s,.63);
    scope(x,y,s,()=>{
      for(let side of [-1,1]){
        const beat=.5+.5*sin(23*t+sin(5*t)+side*.18);
        scope(0,0,side*(.15+.91*beat),()=>{
          path('M3 0 C22 -57 68 -53 46 -19 Q41 -7 23 -4 Q52 1 31 21 Q16 34 3 7 Z',
            grad(6,0,48,-11,'#ff991d','#ffffcb','#ffd455'),'#fff8b6',2);
          path('M3 2 Q28 -20 47 -37 M3 0 Q17 -1 33 -7 M3 3 Q26 3 31 20',null,'#e3821f',1.25);
          for(let j=0;j<4;j++)oval(28+j*5,-31-j*2,1.55,1.55,'white');
        },side*(.18-.17*beat),.9+.12*beat);
        scope(0,0,side,()=>path('M0 -9 Q4 -23 11 -23',null,'#fffccf',1.2),0,1);
      }
      oval(0,1,2.5,14,'#ffe987');oval(0,-11,3,3,'#fffeba');
    },bank);
  }
  function trail(t,route,scale){
    for(let i=49;i>0;i--){
      const u=i/50,[x,y]=route(t-u*1.45);
      const a=(1-u)*(.64+.36*cos(i+9*t)),r=(1-u)*2.35;
      const xx=x+(rnd(i)*2-1)*(4+u*48),yy=y+u*42*sin(i*4.6+t);
      if(i%5===0)sparkle(xx,yy,r*4,a);
      else fade(a,()=>oval(xx,yy,r,r,'#ffe59b'));
    }
    let [x,y]=route(t),prev=route(t-.04);
    butterfly(x,y,scale,t,.67*Math.tanh((x-prev[0])/6));
  }
  function cover(t){
    lake(t);fireflies(t,47);petals(t,22);
    const flight=v=>[W*(tall?.48:.573)+min(W*.157,113)*cos(.64*v),H*(tall?.245:.54)+51*sin(.93*v)+11*sin(3*v)];
    trail(t,flight,tall?.51:.66);
  }
  function flame(t,x,y,s){
    const gust=sin(8*t)*.09+.06*cos(15*t);
    glow(x,y-41*s,144*s,.57+.06*sin(8*t));
    scope(x,y,s,()=>{
      path('M0 0 C-48 -8 -6 -63 4 -87 C2 -59 45 -18 0 0',grad(0,0,0,-86,'#ff7921','#ffe246','#fff8ac'));
      path('M0 -2 C-24 -12 0 -33 0 -55 C22 -23 14 -10 0 -2','#fffce6');
    },gust,s*(.97+gust));
  }
  function diya(t,lit){
    oval(0,33,92,11,'#32112a85');
    path('M-34 28 Q0 -1 34 28 L39 34 H-39Z',grad(-38,0,38,0,'#632219','#ffcc77','#882f19'),'#ffc655');
    path('M-81 -13 Q0 72 81 -13 Z',grad(-81,0,81,0,'#481423','#c45926','#913617','#ffb440','#50101b'),'#ffbb32',2);
    oval(0,-13,81,12,'#ffbd5a');oval(0,-13,72,9,'#722624');oval(-5,-11,61,6,'#ff9a25');
    for(let i=-4;i<=4;i++)oval(12*i,13-.005*i*i*144,2.7,2.7,gold);
    path('M-26 -10 Q2 -6 0 -27',null,'#ffdea5',4);
    if(lit>0)flame(t,0,-17,lit);
  }
  function gallery(t,z=1){
    camera('gallery',z,.5,.47,.5,.47,()=>{
      water(t,888,502,65,36);
      for(const [x,y] of [[841,79],[360,175],[1303,172],[495,637],[1180,637],[70,666],[1610,664]])
        glow(x,y,130,.32+.11*sin(x+t*3.3));
    });
    fireflies(t,53,true);
  }
  function gateway(t){
    const open=ramp(23.45,27.5,t), approach=ramp(24.2,29.55,t);
    const zoom=1+ .12*ramp(17,24.5,t)+pow(approach,2.25)*(tall?2.7:4.3);
    camera('door',zoom,.501,.486,.5,.49,(iw,ih,img)=>{
      glow(393,325,161,.38+.07*sin(6*t));glow(1288,325,161,.38+.07*cos(6*t));
      if(open===0)glow(839,480,182,.1+.13*ramp(20,23.5,t));
      if(!open)scope(838,845,1.4,()=>diya(t,ramp(20.35,21.12,t)));
    });
    // Two panels rotating inward. Clip the reveal to the door and project the
    // receding surface of each panel with a pinhole camera in narrow strips.
    if(open>0){
      const img=images.door,s=max(W/img.width,H/img.height)*zoom;
      const dx=min(0,max(W-img.width*s,C-img.width*.501*s));
      const dy=min(0,max(H-img.height*s,441-img.height*.486*s));
      const x=dx+838*s,y=dy+91*s,h=724*s,w=244*s;
      g.save();g.beginPath();g.rect(x-w,y,w*2,h);g.clip();
      gallery(t,1.24-.24*approach);
      fade(.96*(1-ramp(24.5,27.1,t)),()=>rect(x-w,y,2*w,h,'#fff0bf'));
      const angle=open*PI*.499, strips=54;
      for(const sign of [-1,1]){
        const a=x+sign*w;
        for(let i=0;i<strips;i++){
          const u=i/strips,v=(i+1)/strips,k=1/(1+.43*u*sin(angle));
          const offset=w*cos(angle)*u*k,far=w*cos(angle)*v/(1+.43*v*sin(angle));
          const xx=a-sign*(sign>0?far:offset);
          g.drawImage(img,838+sign*244-sign*244*(sign>0?v:u),91,244/strips+.45,724,
            xx,y+h*.5*(1-k),far-offset+.9,h*k);
          rect(xx,y+h*.5*(1-k),far-offset+.9,h*k,'rgba(14,7,30,'+(.42*open)+')');
        }
      }
      g.restore();
      scope(x,dy+845*s,1.4*s,()=>diya(t,1));
      glow(x,y+h/2,w*1.7,.52*sin(open*PI),'255,228,151');
    }
  }
  function opening(t){
    if(t<18.5){
      lake(t,'movie');petals(t,29);fireflies(t,64);
      const approach=ramp(9,17.7,t),start=ramp(0,3,t);
      const route=v=>[lerp(W*(tall?.5:.53)+min(235,W*.26)*sin(v*.75-1.8),W*(tall?.52:.74),ramp(9,17.1,v)),
        337+sin(v*1.72)*54+89*cos(v*.85)+15*sin(v*4.7)-57*sin(v*.3)];
      fade(ramp(18.4,17.2,t),()=>trail(t,route,(tall?.63:.95)*(.5+.5*start)*(1+.3*sin(t*1.21)-.53*approach)));
      fade(during(t,0,6.35),()=>{
        shade(.1,.89);rect(0,410,W,490,grad(0,410,0,900,'#05061b00','#05061b85','#05061b00'));
        words('Meri Radhee,',C,623-17*start,tall?47:69,'Verse',gold);
        copy('Tum par kitni kavitaayein likhi hain na maine…',C,686-17*start,tall?21:27,min(W*.86,1020));
      });
      fade(during(t,6.3,12.25),()=>{
        shade(0,.93);rect(0,410,W,490,grad(0,410,0,900,'#05061b00','#05061b85','#05061b00'));
        words('Aaj socha,',C,589,tall?44:63,'Verse',gold);
        copy('ek chhoti si duniya hi bana doon. Tumhare liye.',C,663,tall?21:28,min(W*.83,970));
      });
      fade(during(t,12.1,17.7,1),()=>{
        rect(0,0,W,H,'#0e092997');rule(C,276,1.1);
        const lift=28*ramp(12,16.8,t);
        words('Vaishno’s',C,392-lift,min(119,W*.176),'Poem');
        words('Little Universe',C,509-lift,min(126,W*.15),'Verse',gold);
        words('A Life I Dreamt With You',C,635-lift,min(33,W*.063),'Poem');
      });
    }
    if(t>=17.2&&t<29.75){
      fade(ramp(17.2,18.45,t),()=>gateway(t));
      fireflies(t,33,true);petals(t,24);
      // The butterfly drops a little spark onto the wick.
      const route=v=>{
        const q=ramp(17.4,20.67,v),b=ramp(20.85,23.8,v);
        return [C+(1-q)*min(435,W*.48)*sin(2.17*v)+b*min(200,W*.31)*sin(2.7*v),
          lerp(248+79*sin(4*v),764,q)-b*347];
      };
      fade(during(t,17.56,24.8,.64),()=>trail(t,route,.77-.36*ramp(21,24.6,t)));
      fade(during(t,20.51,22.4,.48),()=>glow(C,739,194,.88,'255,229,129'));
    }
    if(t>=29.1)fade(ramp(29.1,29.7,t),()=>gallery(t));
    if(t>26.9)fade(ramp(26.9,28.7,t),()=>{
      rect(0,0,W,H,'#0b0a2594');rule(C,317,1);
      words('Tum, meri',C,402,min(57,W*.091),'Poem');
      words('nazar se',C,504,min(135,W*.19),'Verse',gold);
      rule(C,620,1);
    });
  }
  function picture(key,x,y,h,angle,glint){
    const im=images[key],w=im.width*h/im.height;
    scope(x,y,1,()=>{
      const l=-w/2,r=-h/2;
      g.save();g.shadowColor='#05021fd0';g.shadowBlur=34;g.shadowOffsetY=16;
      rect(l-14,r-14,w+28,h+28,'#41192b');g.restore();
      const metallic=grad(l,r,-l,-r,'#ffefb6','#9f4f1e','#efc27b','#fff6b4','#c27138','#fffcda');
      rect(l-13,r-13,w+26,h+26,metallic);
      rect(l-10,r-10,w+20,h+20,'#4e2425');
      rect(l-8,r-8,w+16,h+16,metallic);
      rect(l-4,r-4,w+8,h+8,'#7b4427');
      g.drawImage(im,l,r,w,h);
      for(const a of [-1,1])for(const b of [-1,1]){
        const xx=a*(w/2+8),yy=b*(h/2+8);
        oval(xx,yy,6,6,'#af612b');sparkle(xx,yy,9);
      }
      sparkle(l-8+glint*w,r-9,14);
      sparkle(-l+8-glint*w,-r+9,12);
    },angle);
  }
  function blossom(x,y,s,tilt,t,pink){
    scope(x,y,s,()=>{
      for(let row=0;row<2;row++){
        for(let i=0;i<7;i++){
          const m=(1-row*.36)*(.9+.1*sin(i*22));
          scope(0,0,m,()=>{
            const fill=pink?grad(0,-54,0,0,'#fff4c1','#ffa26f','#ca3148'):grad(0,-55,0,0,'#fff0dd','#ff99b4','#b51f51');
            path('M0 2 C-9 -2 -28 -44 -13 -53 Q-5 -59 0 -51 C17 -64 30 -41 0 2',fill,'#fff0e459',1);
            path('M-1 -3 Q-5 -23 0 -42 M0 -4 Q3 -23 10 -34 M-1 -4 Q-4 -28 -9 -32',null,'#fff4c670',.8);
          },i*TAU/7+.42*row+sin(t+i)*.022);
        }
      }
      oval(0,0,10,10,'#ffbf42');
      for(let j=0;j<14;j++)oval(cos(j)*rnd(j)*13,sin(j)*rnd(j)*13,2.5,2.5,'#fff6b2');
    },tilt);
  }
  function steam(t,x,y){
    for(let j=0;j<6;j++){
      const f=mod(t*.5+j*.178,1);
      g.beginPath();
      for(let i=0;i<=14;i++){
        const a=f+i*.017;
        g.lineTo(x+14*cos(j*13)+sin(a*14+t*1.5)*a*17,y-113*a);
      }
      g.strokeStyle='rgba(255,252,230,'+(.22*sin(PI*f))+')';
      g.lineWidth=1+f*5;g.stroke();
    }
  }
  // Everything here is drawn in illustration coordinates. Artwork never stretches.
  function dust(t,w,h,n=34){
    for(let i=0;i<n;i++){
      const v=t*(.41+rnd(i)*.4)+i*20;
      const x=mod(rnd(i+7)*w+24*sin(v)+t*6,w),y=mod(rnd(i+27)*h-11*t+14*cos(v),h);
      const r=(.63+.36*cos(v*2))*(1+2*rnd(i*14));
      oval(x,y,r,r,'#ffefb693');
      if(i%6===1)sparkle(x,y,r*3,.6);
    }
  }
  function travel(t,key){
    // Poles and foliage move past the seat. The frame stops at the passengers' hairline.
    g.save();g.clip(new Path2D(key==='bus0'?
      'M799 28 L1254 7 L1254 488 L920 420 Q918 373 858 342 Q812 304 827 218 Z':
      'M1017 20 L1254 0 L1254 439 L1126 406 Q1120 362 1109 260 Q1092 142 1017 20'));
    for(let j=0;j<8;j++){
      let x=1284-mod(260*t+j*110,880);
      oval(x,319+48*sin(j*68),85,80,'#4e771f21');
    }
    const x=1430-mod(t*734,2815);
    scope(x,0,1,()=>{
      rect(-22,0,44,510,grad(-22,0,22,0,'#392e2a00','#392e2a88','#392e2a00'));
      rect(-12,0,8,510,'#ffffdf60');
    },-.07);
    g.restore();
    const y=mod(t*258,1900)-380;
    scope(y,0,1,()=>rect(-229,-200,458,1000,grad(-229,0,229,0,'#ffe49e00','#ffd99641','#fff5bf00')),.32);
    glow(1020+104*sin(t),122,350,.16+.13*cos(t*1.7));
  }
  function artMotion(key,t,p,w,h){
    if(key.startsWith('bus')) travel(t,key);
    if(key==='office0'||key==='office1'||key==='trip0'){
      const x=key==='office0'?770:1010;
      glow(x+120*cos(p*.51),45,440,.26+.09*sin(t*.88),'255,219,125');
      dust(t,w,h,38);
    }
    if(key==='trip1'){
      for(let i=0;i<8;i++)glow(217+i*66,100+33*cos(i),48,.19+.14*cos(3*t+i));
      glow(1174,362,160,.3+.056*sin(6*t));dust(t,w,h,25);
    }
    if(key==='ride0'){
      water(t,1026,319,108,35);glow(1022,253,159,.43+.07*cos(t));sparkle(1162,386,13,cos(t*1.3)); 
    }
    if(key==='ride1'){glow(818,317,233,.11+.03*sin(t));glow(385,485,99,.37+.06*cos(t*2.3))}
    if(key.startsWith('proposal')){
      if(key==='proposal0'){
        water(t,1032,316,91,102);
        flame(t,877,354,.154);
      }
      const x=key==='proposal0'?565:624,y=key==='proposal0'?250:459;
      sparkle(x,y,15+5*sin(3*t),pow(max(0,cos(1.8*p)),5));
      glow(x,y,49,.39+.23*cos(p*1.8));dust(t,w,h,22);
    }
    if(key==='glance0'){
      flame(t,620,571,1.03);flame(t+2,591,574,.69);flame(t+6,642,578,.5);
      glow(665,472,258,.27+.08*sin(7*t));
    }
    if(key==='glance1'||key==='thread0'||key==='vows0')glow(605+75*cos(t),413,418,.19+.045*sin(7*t));
    if(t>400)domestic(key,t,p,w,h);
  }
  function field(t){
    rect(0,0,W,H,grad(0,0,0,H,'#100f25','#382539','#19132a','#090a1b'));
    fade(.52,()=>fireflies(t,27,true));
  }
  const detailShots=new Set(['dawn0','prayer0','pack0','pack1','return0','return1','thread0']);
  function panel(key,t,p,d){
    const single=key==='blessing', name=single?key:key.slice(0,-1);
    const im=images[name], seam=name==='trip'?668:floor(im.height/2);
    const offset=single?0:(key.endsWith('1')?seam:0),w=im.width;
    const h=(single?im.height:offset?im.height-seam:seam)-10;
    const q=ramp(-2,d+1,p),drift=key.endsWith('1')?1-q:q;
    const last=key==='stars1',move=name==='bus'||key==='ride0';
    const alarm=key==='dawn0'?ramp(5.9,1.52,p):0;
    const insert=!tall&&detailShots.has(key);
    const phoneHeight=min(435,W*(single?.68:.625));
    let top=tall?254-phoneHeight*.5:0;
    let win=tall?phoneHeight:insert?631:single?858:W>1750?760:784;
    let s=(insert?win/h:max(W/w,win/h))*(last?1+.12*(1-q):1.015+.06*drift)*(1+alarm*(tall?.5:.86));
    const aim=name==='tiffin'?.465:single?.52:({office0:.64,office1:.48,bus0:.4,prayer1:.52,ride0:.5,thread1:.49,return0:.47,home0:.5}[key]??.5);
    const anchor=lerp(aim+.052*(q-.5),.027,alarm);
    const x=W>w*s?(W-w*s)*.5:(W-w*s)*anchor;
    const y=top+(win-h*s)*(last?.48:insert?.66+.34*alarm:.19+.81*alarm)+(move?1.5*sin(5*t)+.7*sin(12.5*t):0);
    if(tall||win<H)field(t);
    g.save();g.beginPath();g.rect(0,top,W,win);g.clip();
    if(insert&&x>0){
      rect(0,0,W,win,grad(0,0,0,win,'#4c292b','#693c30','#130d22'));
      for(let j=1;j<=19;j++){
        const ox=(x+50)*rnd(j+44),oy=rnd(j)*625+37*cos(.53*t+j);
        for(const ax of [ox,W-ox]){
          glow(ax,oy,59,.18+.12*cos(t*1.3+j));sparkle(ax,oy,6,.31+.3*cos(t+j));
        }
      }
    }
    scope(x,y,s,()=>{
      g.drawImage(im,0,offset+5,w,h,0,0,w,h);
      artMotion(key,t,p,w,h);
    });
    g.restore();
    if(tall){
      rect(0,top-1,W,40,grad(0,top,0,top+39,'#21182c','#21182c00'));
      rect(0,top+win-47,W,49,grad(0,top+win-47,0,top+win,'#241a30'+'00','#241a30'));
    } else if(insert){
      if(x>0){
        const r=min(110,2*x);
        rect(x-2,0,r,win,grad(x,0,x+r,0,'#3f2026','#45232b49','#45232b00'));
        rect(W-x-r+2,0,r,win,grad(W-x-r,0,W-x,0,'#45232b00','#45232b49','#3f2026'));
      }
      rect(0,win-108,W,H-win+108,grad(0,win-108,0,win,'#17091b00','#170d2125','#0b091c'));
      rect(0,0,W,79,grad(0,0,0,79,'#130d2230','#130d2200'));
    } else if(last){
      rect(0,0,W,335,grad(0,0,0,335,'#060b26c9','#070b2215','#070b2200'));
      rect(0,win-81,W,H-win+82,grad(0,win-81,0,win+1,'#100d2100','#100d21e8','#100d21'));
    } else {
      const at=single?630:385;
      rect(0,at,W,H-at,grad(0,at,0,win,'#0b091c00','#100d2042','#0d0b21c9','#0b091cff'));
      rect(0,0,W,115,grad(0,0,0,115,'#130d225a','#130d2200'));
    }
    if(name==='proposal'||name==='glance'||name==='vows'||name==='thread'||single)petals(t,tall?9:20,.56);
  }
  function dateFrame(t,p,d){
    gallery(t,1.026+.034*sin(.23*p));rect(0,0,W,H,'#0a071c93');
    if(!tall)rect(.36*W,0,.64*W,H,grad(.36*W,0,W,0,'#0b081c00','#0b081cca','#0b081cbd'));
    else rect(0,291,W,609,grad(0,291,0,712,'#0c0b2000','#0c0b20f9'));
    const q=ramp(0,d,p);
    picture('mirror',tall?C:.29*W,tall?255:438,(tall?367:649)*(1+.047*q),-.053+.059*q,.5-.5*cos(.6*t));
    petals(t,9,.54);
  }
  function captions(shot,t,p,d){
    const [,key,title,body,clock]=shot;
    if(key==='opening'||key==='note')return;
    const isRound=key==='round',date=key==='mirror',old=key==='stars1',final=key==='sky';
    const leave=final?1:ramp(d-(isRound||old?.12:1.22),d-(isRound||old?1.5:2.66),p);
    const lift=15*ramp(2,.2,p);
    const x=date&&!tall?W*.705:C;
    const phoneY=min(522,254+min(435,W*.625)/2+91);
    const y=(tall?(date?518:phoneY):date?315:old||final?125:isRound?651:key==='blessing'?688:detailShots.has(key)?671:613)+lift;
    const fs=tall?min(45,W*.09):min(63,W*.043);
    const textY=y+(tall?fs*.88+20:date?88:old?61:66);
    const alignWidth=tall?min(650,W*.864):date?.433*W:min(1148,W*.88);
    const bodySize=tall?type:min(30,W*.0245);
    if(final){
      fade(ramp(.15,2.7,p),()=>{
        if(tall){
          words('Thank you, Vaishno,',C,y,fs,'Verse',gold);
          words('for choosing me.',C,y+fs*1.06,fs,'Verse',gold);
        }else words(title,C,130,70,'Verse',gold);
        fade(ramp(4.5,7,p),()=>{
          words(body,C,tall?y+fs*2.8:219,tall?min(32,W*.062):42,'Poem');
          rule(C,tall?y+fs*2.8+53:276,.89);
        });
      });
      return;
    }
    fade(leave*ramp(.05,1.56,p),()=>{
      if(isRound){
        const gap=tall?28:38;
        for(let j=0;j<7;j++){
          const pos=x+(j-3)*gap,v=j===floor((t-255)/21);
          if(v)glow(pos,y-fs*.84,25,.65);
          sparkle(pos,y-fs*.84,v?13:7,(t-255)/21>j?1:.38);
        }
      } else if(clock){
        if(!tall&&detailShots.has(key)){
          const dy=y-47;
          rect(x-103,dy-1,68,1,grad(x-103,0,x-35,0,'#ffdb9400','#ffdb94'));
          rect(x+35,dy-1,68,1,grad(x+35,0,x+103,0,'#ffdb94','#ffdb9400'));
          words(clock,x,dy,18,'Sans',gold);
        }else words(clock,x,y-fs*.91,tall?15:19,'Sans',gold);
      } else if(!old&&key!=='blessing')rule(x,y-fs*.9,tall?.66:.92);
      words(title,x,y,fs,'Verse',gold,'center',date&&!tall?W*.46:W*.92);
      fade(ramp(1.1,2.65,p),()=>{
        copy(body,x,textY,bodySize,alignWidth,'center',tall?1.36:1.37);
      });
    });
  }
  function scene(i,t){
    const [start,key]=story.shots[i],p=t-start,d=(story.shots[i+1]?.[0]??story.duration)-start;
    if(key==='opening')opening(t/1.4);
    else if(key==='mirror')dateFrame(t,p,d);
    else if(key==='round')procession(t);
    else if(key==='note')letter(t,p);
    else if(key==='stars1'||key==='sky')panel('stars1',t,t-678,33);
    else panel(key,t,p,d);
    if(p>=0)captions(story.shots[i],t,p,d);
  }
  // The next painting dissolves in under the outgoing caption. A vow change never cuts a step.
  function render(time,mode='play',stopAt=story.duration){
    const t=max(0,min(story.duration-.001,time));
    W=canvas.width*H/canvas.height; C=W/2;tall=W<975;
    type=tall?min(25,W*.048):min(32,W*.0238);
    const scale=canvas.height/H;
    g.setTransform(scale,0,0,scale,0,0);rect(0,0,W,H,'#0c0c24');
    if(mode==='cover'){cover(time);return}
    const i=shotAt(t), next=story.shots[i+1];
    scene(i,t);
    if(next&&next[0]<stopAt&&next[0]-t<1.85&&next[1]!==story.shots[i][1]&&next[1]!=='sky'){
      fade(ramp(next[0]-1.85,next[0],t),()=>scene(i+1,t));
    }
  }
  // Further scene drawings
  function alarmClock(t){
    const ring=during(t,469.5,471.69,.12),angle=ring*.032*sin(t*29);
    scope(199,492,1,()=>{
      oval(0,0,69.5,79,grad(-62,-32,40,63,'#e5bd8c','#fde4bd','#ecc396'));
      for(let j=0;j<60;j++)scope(0,0,1,()=>rect(-.7,-77.5,1.6,j%5?2.6:5,'#7b522a'),j*PI/30,.92+.08*cos(2*j*PI/30));
      for(let i=1;i<=12;i++)words(String(i),sin(i*PI/6)*54,-cos(i*PI/6)*61,19,'Sans','#3f2416');
      scope(0,0,1,()=>path('M-2 6 L-4 -28 L0 -42 L4 -28 L2 6Z','#3b281c','#24171a',1),PI+PI/18);
      scope(0,0,1,()=>path('M-2 8 L-2 -47 L0 -60 L2 -47 L2 8Z','#2c1e1c'),PI*2/3);
      scope(0,0,1,()=>rect(-.72,-57,1.44,68,'#ca562c'),TAU*(t-468)/60);
      oval(0,0,6,6,'#362016');oval(-1,-2,2,2,'#fce5a8');
    },angle);
    fade(ring,()=>{
      for(const dir of [-1,1])for(let i=0;i<3;i++){
        const phase=mod((t-469.4)*2.1+i/3,1);
        fade((1-phase)*.9,()=>scope(198+dir*(100+38*phase),346-32*phase,dir,()=>{
          path('M-10 -33 Q9 -21 16 5',null,'#fff7bd',4);
        },-.12,1));
      }
      glow(189,376,148,.36+.2*sin(t*33));
    });
  }
  function nightSky(t,w){
    for(let j=0;j<105;j++){
      const x=w*rnd(j+43),y=10+rnd(j*77)*280,v=.52+.48*cos(t*(.9+rnd(j))+j*7);
      if(x<196&&y>105)continue;
      const a=.34+v*1.28;
      if(j%6===0){sparkle(x,y,6*v+.9,v);glow(x,y,16,v*.36,'179,211,255')}
      else oval(x,y,a,a,'#eef3ffd9');
    }
    for(const start of [686,702.4]){
      const q=(t-start)/2.35;
      if(q>0&&q<1)fade(sin(q*PI),()=>scope(1144-559*q,5+232*q,1,()=>{
        rect(0,-1,186,2,grad(0,0,186,0,'#fffada','#e1e4ff00'));
        sparkle(0,0,8);glow(0,0,20,.57,'208,220,255');
      },-.395));
    }
    for(const x of [121,1146])glow(x,507+sin(x)*11,98,.53+.15*sin(x+t*3.2));
    water(t,946,465,64,101);
  }
  function domestic(key,t,p,w,h){
    switch(key){
      case 'vows0':
        sparkle(633,439,12,cos(t*2));sparkle(458,217,11,sin(p*1.46));break;
      case 'thread0':
        sparkle(686,519,14,cos(p*1.91));sparkle(822,265,9,.5+.5*sin(p*1.85));break;
      case 'thread1':
        glow(722,268,273,.34+.13*cos(t));sparkle(741,340,15,cos(p*2.1));break;
      case 'blessing':
        flame(t,59,789,1.29);flame(t+1.7,93,798,.79);
        glow(270,767,450,.24+.07*cos(t*6));dust(t,w,h);break;
      case 'dawn0':
        alarmClock(t);
        glow(882,82,319,.19+.07*sin(t));dust(t,w,h);break;
      case 'dawn1':
        glow(1052,40,512,.28+.12*sin(.41*t));dust(t,w,h,21);break;
      case 'prayer0':
        steam(t,826,509);steam(t+.4,913,506);
        glow(983,105,373,.25+.08*cos(t*.89));dust(t,w,h);break;
      case 'prayer1':
        flame(t,751,389,.51);glow(797,358,278,.25+.04*sin(t*6));
        flame(t+.52,1073,463,.24);dust(t,w,h);break;
      case 'pack0':
        steam(t,660,494);steam(t+.28,704,485);
        glow(358,168,218,.19+.09*cos(t*.77));dust(t,w,h);break;
      case 'pack1':
        steam(t,505,535);sparkle(733,510,13,sin(t*1.8));dust(t,w,h,20);break;
      case 'tiffin0':
        steam(t,960,308);steam(t+.31,1068,280);
        sparkle(1000,213,8,cos(p*3));dust(t,w,h);break;
      case 'tiffin1':
        glow(518,75,334,.23+.11*cos(.51*t));dust(t,w,h,22);break;
      case 'return0':
        glow(737,210,167,.22+.05*cos(t*2.7));dust(t,w,h,19);break;
      case 'home0':
        glow(690,469,95,.46+.08*cos(t*5));glow(162,117,117,.35+.07*cos(t*4));
        steam(t,620,321);steam(t+.48,493,393);water(t,651,255,53,196);break;
      case 'return1':
        glow(684,121,249,.19+.047*sin(t*3));dust(t,w,h,19);break;
      case 'home1':
        glow(68,244,209,.29+.06*cos(t*3));water(t,1120,148,100,21);
        glow(1114,31,103,.26+.13*sin(.66*t),'176,204,255');break;
      case 'stars0':
        glow(61,172,102,.31+.09*cos(t*3));water(t,1131,263,51,66);
        for(let j=0;j<32;j++)sparkle(rnd(73+j)*489+745,12+rnd(j)*110,3+.92*sin(j*t),.42+.4*sin(t+j));
        break;
      case 'stars1':nightSky(t,w);break;
    }
  }
  function letter(t,p){
    // A folded slip of stationery opens in two stages, then stays still to read.
    panel('tiffin0',t,15,15);
    rect(0,0,W,H,'#140d21c7');fireflies(t,22,true);
    const s=min(.98,W*.856/820),q=ramp(-1.45,1.75,p),fold=ramp(.64,2.51,p);
    scope(C,462+93*(1-q)-37*fold,s*(.68+.32*q),()=>{
      const height=92+194*fold;
      g.save();g.shadowColor='#170813aa';g.shadowBlur=32;g.shadowOffsetY=16;
      rect(-410,-height,820,height*2,'#ffe0ac');g.restore();
      rect(-410,-height,820,height*2,grad(-282,-height,348,height,'#ebbf8d','#fff3d9','#fff4cf','#fac58e'));
      g.save();g.beginPath();g.rect(-410,-height,820,2*height);g.clip();
      for(let i=0;i<3;i++){
        let Y=(i-1)*190-94;
        rect(-409,Y,818,189,grad(0,Y,0,Y+188,'#b4784326','#fff4e200','#fffcf313','#fff9e420'));
      }
      for(const n of [0,5]){
        const m=20+n;
        g.strokeStyle=n?'#be9256':'#a4623b';g.lineWidth=n?.8:1.9;g.strokeRect(-410+m,-285+m,820-m*2,570-m*2);
      }
      blossom(-338,-214,.62,0,t,false);blossom(335,215,.64,1.3,t,true);
      fade(ramp(1.32,2.56,p),()=>{
        const shot=story.shots[shotAt(573)];
        words(shot[2],0,-179,58,'Verse','#8d3340','center',657);
        for(const [i,line] of ['Aaj roti thodi tedhi hai.','Tum paas khadi thi na, dhyaan udhar tha.','Kal bhi wahin khadi rehna.'].entries()){
          fade(ramp(2+.87*i,3.2+.87*i,p),()=>words(line,0,-65+i*65,43,'Poem','#4b2626','center',718));
        }
        fade(ramp(5.45,6.92,p),()=>{
          words('Tumhara Suraj',96,175,53,'Verse','#9b3b36','center',452);
          scope(263,173,.67,()=>path('M0 20 C-56 -15 -11 -41 0 -13 C11 -41 56 -15 0 20','#bf3b46'));
        });
      });
      g.restore();
      fade(1-ramp(.75,1.8,p),()=>{
        scope(0,0,1.34,()=>path('M0 20 C-56 -15 -11 -41 0 -13 C11 -41 56 -15 0 20','#bf3b46'));
      });
    },-.1*(1-q)-.026+.004*cos(t));
  }
  function havan(t) {
    const brass=grad(-154,0,154,0,'#aa4e22','#ffda71','#db7733','#ffcc67','#79331f');
    glow(0,0,261,.51+.11*sin(t*6));
    oval(0,49,192,27,'#63200a7e');
    for(let j=0;j<3;j++){
      scope(0,48-27*j,1-.083*j,()=>{
        path('M-164 0 L-136 -33 H136 L164 0 V10 H-164Z','#7c281a','#51241a',2);
        rect(-163,-4,326,6,brass);
        rect(-156,-17,312,11,grad(0,-17,0,-6,'#f76a2b','#9d311d'));
        for(let x=-144;x<=144;x+=24)oval(x,-11,3.7,3.5,'#ffe68c');
      });
    }
    path('M-146 -16 L-110 -84 H110 L146 -16 Z',brass,'#773016',3);
    path('M-125 -26 L-99 -76 H99 L125 -26Z','#56251b','#ffb646',2.5);
    for(let i=0;i<7;i++){
      scope((i-3)*17,-49-i%3*4,1,()=>{
        rect(-53,-7,106,14,grad(0,-7,0,7,'#b14a16','#5a2416','#2b1921'));oval(-52,0,5,7,'#fda13a');
      },.29*sin(i*2.45));
    }
    for(let i=0;i<7;i++)flame(t+i*1.3,(i-3)*22,-44-7*cos(i),1.29-.22*abs(i-3)+.13*sin(i*9+t*5.5));
    for(let i=0;i<21;i++){
      let f=mod(t*(.35+rnd(i)*.42)+rnd(11+i),1);
      let x=(rnd(i*2)-.5)*136+33*sin(f*4+i)*f;
      fade(sin(f*PI),()=>oval(x,-65-f*202,1.3,2.5+sin(i),'#fffb9b',.42));
    }
    glow(0,-97,141,.18+.05*sin(t*7.1));
  }
  // Foot positions live on one continuous floor ellipse. In perspective the near
  // side is larger, the far side passes behind the fire and hands stay joined by cloth.
  function walker(a,p,bride){
    const z=sin(a),x=848+327*cos(a),y=717+118*z;
    const phase=p*.91+.38*sin(2*a)+(bride?.16:0),side=abs(z)>.48;
    const n=side?floor(mod(phase*2,4)):(cos(a)>0?0:2)+floor(mod(phase*2,2));
    const flip=side?z>0:mod(phase,2)>=1;
    const left=side?(bride?[225,220,227,216]:[244,224,225,210])[n]:220;
    const feet=side?(bride?432:435):435;
    const body=(bride?421:460)*(1+.125*z),height=body-4*cos((phase-.03)*TAU);
    const k=height/(feet-(side?16:8)),sheet=images[side?'steps':'turns'];
    return {x,y,height,draw:()=>{
      const y0=bride?444:0;
      scope(x,y,k*(flip?-1:1),()=>{
        g.drawImage(sheet,Math.round(n*443.5),y0,443,443,-left,-feet,443,443);
      },.008*sin(phase*PI),k);
    }};
  }
  function knot(b,groom,t){
    const mid=(groom.x+b.x)*.5,by=b.y-b.height*.65,gy=groom.y-groom.height*.69;
    const slack=73+.32*(255-abs(b.x-groom.x))+4*sin(2*t);
    g.save();g.lineCap='round';
    for(const [dy,size,col] of [[0,17,'#7d1813'],[0,14,'#f6a037'],[0,10,'#c83e18'],[-2,2,'#ffb845']]){
      g.beginPath();g.moveTo(b.x,by+dy);g.quadraticCurveTo(mid,(by+gy)*.5+slack+dy,groom.x,gy+dy);g.strokeStyle=col;g.lineWidth=size;g.stroke();
    }
    g.restore();
    scope(mid,(by+gy+slack)*.5,1,()=>{
      path('M-4 -6 Q-10 15 -25 28 L-13 35 L2 5 L10 39 L23 35 Q10 15 6 -6Z','#bf2f16','#f99533',2.5);
      oval(0,0,12,7,'#ffb930',.55);oval(0,0,12,6,'#d84911',-.6);
    },.13*sin(t*4));
  }
  function procession(t){
    const p=t-255,ang=TAU*p/21-PI*.5;
    const man=walker(ang,p,false),woman=walker(ang-.812,p,true);
    const focus=(.5+.5*cos(.161*p+1.21)) * ramp(-1,12,p);
    const backdrop=images.mandap;
    const scale=tall?min(W*.000664,.541):min(.723,W/1595)*(1+.126*focus);
    const camY=tall?245-494*scale:300-452*scale;
    const camX=C-(838+64*focus*cos(ang-.37))*scale;
    rect(0,0,W,H,grad(0,0,0,900,'#220f21','#54201f','#180e23','#08081a'));
    scope(camX,camY,scale,()=>{
      g.drawImage(backdrop,0,0);
      // Reflected side posts under layers of out-of-focus lamps for wide screens.
      for(const sign of [-1,1]){
        scope(sign<0?0:1672,0,-1,()=>{
          g.drawImage(backdrop,sign<0?0:1512,0,160,941,sign<0?0:-650,0,650,941);
        },0,1);
        const x=sign<0?0:1672;
        rect(sign<0?-660:1592,0,740,941,grad(x-sign*80,0,x+340*sign,0,'#24102300','#5d1d0ddb','#231021fa','#190d20'));
        for(let i=0;i<13;i++){
          const bx=x+sign*(46+348*rnd(i+7)),by=53+781*rnd(19+i)+22*sin(t*.52+i);
          const pulse=.32+.11*sin(i*15+t);
          glow(bx,by,94,pulse);fade(.39*pulse,()=>oval(bx,by,23,23,'#ffd995'));
        }
      }
      water(t,566,432,60,70);
      glow(567,393,216,.29+.07*sin(t));dust(t,1654,782,45);
      for(const figure of [man,woman]){
        oval(figure.x,figure.y,100,12,'#6d271832');
        oval(figure.x,figure.y-1,59,8,'#63201341');
      }
      knot(woman,man,t);
      const altar={y:718,draw:()=>scope(848,705,1,()=>havan(t))};
      for(const obj of [man,woman,altar].sort((a,b)=>a.y-b.y))obj.draw();
      glow(855,587,196,.17+.04*sin(6*t));
      rect(0,0,1672,145,grad(0,0,0,145,'#4b141a47','#5d170000'));
    });
    if(tall){
      const bottom=camY+941*scale;
      rect(0,camY-2,W,41,grad(0,camY,0,camY+39,'#2b1221','#32122000'));
      rect(0,bottom-38,W,40,grad(0,bottom-38,0,bottom,'#2a102300','#1e1023'));
    }else{
      rect(0,500,W,400,grad(0,500,0,644,'#09092100','#170d213f','#110c22db','#0b0a1d'));
      rect(0,0,W,74,grad(0,0,0,74,'#1209205d','#20082000'));
    }
    petals(t,tall?12:37,.8);fade(.68,()=>fireflies(t,34,true));
  }
  return render;
}
