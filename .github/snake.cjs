const fs=require('fs')
function build(weeks,t=null,demo=false){
 const live=t===null, X=i=>27+i*18,Y=j=>100+j*18,W=weeks.length*18+36, tiles=[],path=[[-36,154]],max=weeks.length
 let total=0,months='',grid=''
 const box=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
 const txt=(x,y,v,c,size,align='start')=>'<text x="'+x+'" y="'+y+'" font-family="DejaVu Sans Mono,monospace" font-size="'+size+'" font-weight="bold" fill="'+c+'" text-anchor="'+align+'">'+v+'</text>'
 for(let i=0;i<W-36;i+=18){
 let x=i/18,acts=[]
 for(let d of weeks[x].contributionDays){
 if(d.date.endsWith('-01')&&x<max-1)months+=txt(X(x)-6,80,'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[Number(d.date.slice(5,7))-1],'#9198a1',12)
 grid+=box(X(x)-7,Y(d.weekday)-7,14,14,d.contributionCount>0?(d.contributionCount>=4?'#39d353':'#238636'):'#212830',3)
 if(d.contributionCount>0)acts.push(d)}
 }
 const route=[];
 let y=3; const first=weeks.find(s=>s.contributionDays.some(d=>d.contributionCount)); if(first&&first.contributionDays.some(d=>d.contributionCount&&d.weekday<3)&&first.contributionDays.some(d=>d.contributionCount&&d.weekday>3))y=0;
 function move(x,b){while(y!==b){y+=Math.sign(b-y);route.push([x,y])}}
 for(let x=-3;x<max;x++){
  route.push([x,y]);if(x<0)continue;
  let active=[];
  for(let d of weeks[x].contributionDays){
   let j=d.weekday,n=d.contributionCount;
   if(n){active.push(j);tiles.push({x,y:j,n})}
  }
  if(!active.length){
    if(x%5===1){
     let next=weeks.slice(x+1).find(s=>s.contributionDays.some(d=>d.contributionCount))
     let target=[1,5,3,0,4,6,2][Math.floor(x/5)%7]
     if(next){let q=next.contributionDays.filter(d=>d.contributionCount).map(d=>d.weekday)
     if(target>Math.min(...q)&&target<Math.max(...q))target=Math.max(...q)}
     move(x,target)
    }
    continue
  }
  let a=Math.min(...active),b=Math.max(...active);
  let next=[];
  for(let z=x+1;z<max&&!next.length;z++)next=weeks[z].contributionDays.filter(d=>d.contributionCount).map(d=>d.weekday);
  let down=y<=a;
  let end=down?b:a;
  if(next.length && Math.min(...next)<end && Math.max(...next)>end)end=down?Math.max(...next):Math.min(...next);
  move(x,end);
 }
 for(let i=max;i<max+13;i++)route.push([i,y]);
 for(let t of tiles){t.at=route.findIndex(([x,y])=>x===t.x&&y===t.y);if(t.at<0)throw Error('missing tile')}
 tiles.sort((a,b)=>a.at-b.at);
 path.length=0; for(let [i,j] of route)path.push([X(i),Y(j)])
 for(let v of tiles){v.k=v.at;v.x=X(v.x);v.y=Y(v.y);total+=v.n;v.sum=total}
 let ds=[0]
 for(let i=1;i<path.length;i++)ds.push(ds.at(-1)+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
 const times=ds.map(v=>v/ds.at(-1)*.94);times.push(1);path.push(path.at(-1))
 const dur=Math.max(11,Math.ceil(ds.at(-1)/130)), anim=(prop,vals,ts,sec=dur,mode='linear')=>'<animate attributeName="'+prop+'" dur="'+sec+'s" values="'+vals.join(';')+'" keyTimes="'+ts.join(';')+'" calcMode="'+mode+'" repeatCount="indefinite"/>'
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' 270" width="'+W+'" height="270"><title>Frost Trail · '+total+(demo?' commits':' contributions')+'</title><style>@media(prefers-color-scheme:light){rect[fill="#212830"]{fill:#eff2f5}text{fill:#30363d}text[fill="#6fffd9"]{fill:#116329}rect[fill="#30363d"]{fill:#d1d9e0}}</style>'+(live?'':box(0,0,W,270,'#0d1117'))
 let at=t||0
 s+=txt(21,38,'FROST TRAIL','#e6edf3',25)+txt(W-180,35,demo?'COMMITS':'CONTRIBUTIONS','#b1bac4',15,'end')
 s+=months+grid
 let prev=0
 for(let j=0;j<=tiles.length;j++){
 let a=j?times[tiles[j-1].k]:0,b=j<tiles.length?times[tiles[j].k]:1
 let val=j?tiles[j-1].sum:0
 let vis=(at>=a&&at<b)?1:0
 s+='<g opacity="'+vis+'">'+(live?anim('opacity',a?[0,1,0]:[1,0],a?[0,a,b]:[0,b],dur,'discrete'):'')+txt(W-157,39,String(val).padStart(3,'0'),'#6fffd9',25)+txt(W-102,39,'/ '+String(total).padStart(3,'0'),'#e6edf3',21)+'</g>'
 }
 for(let v of tiles){
 let a=times[v.k],c=v.n>1?'#ffda68':'#50ffcb'
 s+='<g transform="translate('+v.x+' '+v.y+')"><g opacity="'+(at<a?1:0)+'">'+(live?anim('opacity',[1,0],[0,a],dur,'discrete'):'')+'<circle r="12" fill="'+c+'" opacity=".14"/><path d="M0 -9L7 0 0 9 -7 0Z" fill="'+c+'"/>'+box(-2,-3,4,6,'#fffce0')+'</g>'
 let end=Math.min(.999,a+.055),f=(at-a)/(end-a)
 if(live||(f>=0&&f<1))s+='<g opacity="'+(live?0:1-f)+'">'+(live?anim('opacity',[0,0,1,0,0],[0,a,a+.001,end,1]):'')+txt(0,v.y<125?35:-18,'+'+v.n,c,17,'middle')+'</g>'
 s+='</g>'
 }
 const colors=['#b5faff','#81eaff','#57d2ff','#43b4ff','#5995ff','#767fff','#8b6cf5','#8f5bdf','#804dc7','#7345b3','#613995','#543581']
 let enter=times.findIndex(u=>u>at)-1
 const rot=path.map(([x,y],i)=>path[i+1]?.[0]===x?(path[i+1][1]>y?90:-90):0)
 for(let j=11;j>=0;j--){
   let start=j<9?0:times[tiles[j-9]?.k]
   if(start==null||(!live&&at<start))continue
   let track=path.map((_,k)=>k<j?[X(-3-j+k),path[0][1]]:path[k-j])
   let u=(at-times[enter])/(times[enter+1]-times[enter])
   let p=track[enter].map((v,k)=>v+u*(track[enter+1][k]-v))
   s+='<g transform="translate('+p.join(' ')+')">'+(live?'<animateTransform attributeName="transform" type="translate" values="'+track.map(q=>q.join(' ')).join(';')+'" keyTimes="'+times.join(';')+'" dur="'+dur+'s" repeatCount="indefinite"/>':'')
   if(start&&live)s+=anim('opacity',[0,1,0],[0,start,1],dur,'discrete')
   if(j){
    let z=16-Math.floor(j*.52)
    s+=box(-z/2,-z/2,z,z,colors[j],3)+box(-z/2+2,-z/2+2,z-5,2,'#ffffff55',1)
   }else{
    s+='<g transform="rotate('+rot[enter]+')">'+(live?'<animateTransform attributeName="transform" type="rotate" calcMode="discrete" values="'+rot.join(';')+'" keyTimes="'+times.join(';')+'" dur="'+dur+'s" repeatCount="indefinite"/>':'')
    s+='<path fill="#e4faff" d="M-4 -5H-10V-8H-13V-12H-9V-10H-5ZM-4 5H-10V8H-13V12H-9V10H-5Z"/>'+box(-9,-9,19,18,'#55cfff',4)+box(-7,-8,15,15,'#9beeff',3)+box(4,-5,8,10,'#d4fbff',2)
    for(let v of [-6,2])s+=box(0,v,5,4,'#132338',1)+box(3,v,1.5,1.5,'white')
    s+=box(9,-3,2,2,'#368ab6')+box(9,1,2,2,'#368ab6')+'</g>'
   }
   s+='</g>'
 }
 s+=box(20,231,W-40,2,'#30363d')+txt(20,254,'@jv4214331-del','#9198a1',14)+txt(W-20,254,tiles.length+' ACTIVE DAYS','#b1bac4',14,'end')+'</svg>'
 return {svg:s,dur,tiles}
}
module.exports=build
if(require.main===module)fs.writeFileSync('assets/snake.svg',build(JSON.parse(fs.readFileSync(0,'utf8'))).svg)
