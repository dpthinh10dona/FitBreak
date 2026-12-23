import { rect } from './paint';

export function drawMarket(c) {
  const box = (x,y,w,h,color) => rect(c,x,y,w,h,color);
  let seed = 71;
  const rand = n => (seed = seed * 16807 % 2147483647) % n;
  box(0,0,480,300,'#236f85');
  for (let i=0;i<440;i++) box(rand(480),rand(300),4+rand(19),2,['#338f99','#71c6b3','#265f77'][i%3]);
  box(35,45,415,215,'#544031');
  box(35,43,415,208,'#72943d');
  box(35,145,415,92,'#c48951');
  for(let y=145;y<234;y+=9)
    for(let x=36+(y%2)*9;x<434;x+=19)
      box(x,y,18,8,['#efbe75','#e4ac64','#f4cb86'][rand(3)]);
  for(let x=0;x<63;x+=8) {
    box(x,165,7,42,'#673c2c');
    box(x,167,7,35,'#d79149');
    box(x,168,2,32,'#ffc778');
  }
  for(const y of [48,247]) for(let x=45;x<450;x+=32) {
    box(x-8,y,32,5,'#63352b');
    box(x-8,y,32,2,'#eda658');
    box(x,y-4,6,14,'#814931');
    box(x,y-5,6,3,'#ffd383');
  }
  for(const x of [50,162,310,430]) {
    box(x-5,53,11,88,'#57302a');
    for(let i=0;i<55;i++) {
      const u=x+rand(42)-21,v=28+rand(58);
      box(u-13,v,26,15,'#194e39');
      box(u-11,v-5,22,14,v<57?'#70ae37':'#37863d');
      box(u-5,v-5,9,3,'#afd747');
    }
  }
  for(const [x,y,color] of [[106,75,'#237a79'],[372,75,'#775394'],[240,64,'#c34431']]) {
    box(x-54,y+8,108,74,'#58322c');
    box(x-50,y+10,100,66,'#a66034');
    box(x-45,y+15,90,35,'#472a2c');
    for(let i=0;i<10;i++) {
      const u=x-60+i*12;
      box(u,y,12,31,'#552731');
      box(u,y,12,24,i%2?color:'#ffe3a2');
      box(u+1,y+24,10,4,i%2?color:'#ffe3a2');
      box(u,y+3,12,3,'#ffffff44');
    }
    for(let i=0;i<3;i++) {
      const u=x-48+i*33;
      box(u,y+48,31,20,'#663820');
      for(let j=0;j<9;j++){
        const a=u+3+j%3*9,b=y+51-Math.floor(j/3)*6;
        box(a,b,8,7,'#77382a');
        box(a,b,7,6,['#e84136','#ffd12e','#f98a23'][(i+x)%3]);
        box(a+1,b,3,2,'#fff49c');
        box(a+4,b-2,3,2,'#79b741');
      }
      box(u,y+55,31,5,'#e7a655');
      box(u,y+62,31,4,'#cc8540');
    }
  }
}
