// Exploded view of the fictional sensor, drawn on an isometric grid.
// Pairs are board coordinates in mm. All layers use the same projection.
function instrumentDrawing(){
  const pt=(x,y,z=0)=>[245+(x-y)*1.2,229+(x+y)*.595-z].join(',');
  const poly=(a,f='none',extra='')=>`<polygon points="${a.map(p=>pt(...p)).join(' ')}" fill="${f}" ${extra}/>`;
  const line=(a,extra='')=>`<polyline fill="none" points="${a.map(p=>pt(...p)).join(' ')}" ${extra}/>`;
  const plane=(x,y,z,w,h,c,extra='')=>poly([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],c,extra);
  function box(x,y,z,w,h,d,top,front,side){
    return poly([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]],front)
      +poly([[x+w,y,z],[x+w,y+h,z],[x+w,y+h,z+d],[x+w,y,z+d]],side)
      +plane(x,y,z+d,w,h,top);
  }
  const circle=(x,y,z,r,fill,extra='')=>`<ellipse cx="${pt(x,y,z).split(',')[0]}" cy="${pt(x,y,z).split(',')[1]}" rx="${r*1.65}" ry="${r*.84}" fill="${fill}" ${extra}/>`;
  const series=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('');
  const ivory='#fcfaf0',shadow='#b8cbbd',sage='#dfebdf',deep='#123e35',green='#277760',gold='#f3aa41',silver='#d6e3d6';
  const posts=[[-75,-48],[75,-48],[-75,48],[75,48]];
  let svg=`<svg class="instrument" viewBox="0 0 490 440" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V5" stroke="#1f5146" stroke-width="1.5"/></pattern></defs>
    <g stroke="${deep}" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.35">`;
  svg+=plane(-86,-60,-125,192,135,'url(#hatch)','opacity=".33" stroke="none"');
  svg+=box(-92,-65,-115,184,130,32,ivory,sage,shadow);
  svg+=plane(-85,-58,-83,170,116,shadow)+line([[-85,-47,-83],[83,-47,-83],[83,58,-83]]);
  svg+=plane(-72,-46,-83,142,91,sage);
  svg+=series(7,i=>line([[92,-44+i*5,-91],[92,-44+i*5,-106]],'stroke-width="2.6"'));
  svg+=series(3,i=>line([[-75,65,-99+i*4],[27,65,-99+i*4]],'opacity=".4" stroke-width=".8"'));
  svg+=box(46,63,-110,29,8,21,ivory,shadow,sage)+poly([[51,71,-106],[70,71,-106],[70,71,-94],[51,71,-94]],deep);
  for(let [x,y] of posts){
    svg+=box(x-5,y-5,-83,10,10,10,ivory,sage,shadow)+circle(x,y,-73,2,deep);
    svg+=line([[x,y,-73],[x,y,-3]],'stroke="#d07a18" stroke-dasharray="4 4"');
  }
  svg+=box(-83,-56,0,166,112,5,green,deep,'#175246');
  svg+='<g stroke="#a2d7b2" stroke-width="1">';
  svg+=series(8,i=>line([[-52+i*3,-37,5],[-52+i*3,-23,5],[-36+i*3,-7,5],[-12+i*3,-7,5]]));
  svg+=series(7,i=>line([[5+i*3,5,5],[5+i*3,26-i,5],[22+i*3,43-i,5],[47,43-i,5]]));
  svg+=series(5,i=>line([[3+i*4,-10,5],[3+i*4,-31,5],[14+i*4,-42,5],[62,-42,5]]));
  svg+=series(4,i=>line([[-6,i*4+1,5],[-26,i*4+1,5],[-48,i*4+23,5],[-67,i*4+23,5]]));
  svg+=plane(-78,-51,5,156,102,'none')+'</g>';
  svg+=series(13,i=>circle(-35+5*i,48,5,1.65,gold,'stroke-width=".6"'));
  svg+=box(-70,-42,5,24,20,11,ivory,silver,shadow);
  svg+=series(4,i=>box(34+i*9,-36,5,6,12,5,gold,ivory,sage));
  svg+=series(5,i=>box(-69,-12+i*6,5,17,4,4,silver,shadow,deep));
  svg+=series(7,i=>box(-11+i*5,-21,5,2.6,41,3,ivory,shadow,shadow));
  svg+=series(7,i=>box(-16,-15+i*5,5,42,2.5,3,ivory,shadow,shadow));
  svg+=box(-12,-17,6,34,34,10,'#24473f',deep,'#0d2e28')+circle(-6,-11,16,1.4,ivory);
  svg+=box(50,-12,5,22,19,13,ivory,sage,shadow)+series(4,i=>box(54+i*4,-9,18,1.3,4,6,gold,gold,gold));
  svg+=box(-51,27,5,28,13,8,'#354841',deep,shadow);
  svg+=series(3,i=>box(43+i*8,21,5,5,14,4,ivory,shadow,gold));
  for(let [x,y] of posts){
    svg+=circle(x,y,5,3.6,gold)+circle(x,y,5,1.7,deep)+line([[x,y,11],[x,y,95]],'stroke="#d07a18" stroke-dasharray="4 4"');
  }
  svg+=box(-92,-65,99,184,130,13,ivory,sage,shadow);
  svg+=plane(-86,-59,112,172,118,sage)+plane(-84,-57,112,168,114,ivory,'stroke-width=".7"');
  svg+=series(7,i=>plane(-61,-30+i*7,112,23,2.4,deep));
  svg+=circle(13,-5,112,30,'#eaf1e8')+circle(13,-5,112,26,green);
  svg+=line([[-1,-3,112],[10,6,112],[26,-18,112]],'stroke="#fcfaf0" stroke-width="5"');
  svg+=series(3,i=>circle(45+i*8,35,112,2.5,i===0?gold:shadow));
  for(let [x,y] of posts)svg+=circle(x,y,112,3.7,silver)+line([[x-2,y,112],[x+2,y,112]]);
  svg+=`</g><g stroke="currentColor" fill="none" opacity=".74" stroke-width="1.1">
    <path d="M80 88H47L28 69M379 226L423 188H462M115 345L75 385H40"/>
    <g fill="#e59933"><circle cx="80" cy="88" r="3.5"/><circle cx="379" cy="226" r="3.5"/><circle cx="115" cy="345" r="3.5"/></g>
    <path d="M324 30L466 101 M319 35L330 25 M459 107L472 95 M309 39L328 20 M445 120L470 95" opacity=".6"/>
    <path d="M36 280v-85m-5 4 5-5 5 5m-10 76 5 5 5-5"/>
  </g><g font-family="monospace" font-size="12" letter-spacing="1.1" fill="currentColor"><text x="17" y="62">01</text><text x="445" y="181">02</text><text x="19" y="389">03</text><text x="377" y="45" transform="rotate(26 377 45)">110 mm</text></g></svg>`;
  return svg;
}
