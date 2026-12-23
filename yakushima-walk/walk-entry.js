import{STOPS,advance,advanceManual,band,clamp,floor,heading,limit,mix,path,scramble,smooth}from"./walk-part-CGE5DE55.js";var lenses=[.82,1,1.6,2.35];function boundedLens(x){return Number.isFinite(x)?clamp(x,.82,2.5):1}function focalFor(w,h,zoom=1){return(h>w?1.08:1.54)*boundedLens(zoom)}function cameraRise(z){return mix(Math.atan2(floor(z+4)-floor(z),4)*.72-.107,-.178,smooth(534,550,z))}function nextLens(current){return lenses.find(x=>x>current+.025)??lenses[0]}function pinchLens(initial,from,to){return Number.isFinite(to)&&from>=12&&to>0?boundedLens(initial*to/from):boundedLens(initial)}function lensFrame(current,target,dt,reduced2=!1){return reduced2||Math.abs(target-current)<.006?target:mix(current,target,1-Math.exp(-Math.max(dt,0)*16))}function lensLabel(current){let x=Math.round(current*10)/10;return(Math.abs(current-.82)<.024?"0.82":String(x))+"×"}function dragGain(zoom){return 1/boundedLens(zoom)}function projection(p,zoom,w,h){let f4=focalFor(w,h,zoom);return[(2*p.x-1)*w/(f4*h),(1-2*p.y)/f4]}function zoomAnchor(oldPoint,newPoint,from,to,tilt,w,h){if(!(w>0&&h>0))return{yaw:0,pitch:0};let[a,b]=projection(oldPoint,from,w,h),[x,y]=projection(newPoint,to,w,h),elevation=(Math.sin(tilt)+b*Math.cos(tilt))/Math.hypot(1,a,b),base=Math.asin(clamp(elevation*Math.hypot(1,x,y)/Math.hypot(1,y),-1,1))-Math.atan(y),next=clamp(base,-1.42,1.42),bearing=(v,d,t)=>Math.atan2(v,Math.cos(t)-d*Math.sin(t));return{yaw:bearing(a,b,tilt)-bearing(x,y,next),pitch:next-tilt}}function tuneDisplay(scale2,settled2,samples2,slow,late,retina){let distressed=slow/samples2>.327,halfRate=retina&&late/samples2>.545;if(distressed||halfRate)return{scale:Math.max(.58,scale2*(distressed?.82:.885)),settled:0};let stable=slow<2&&late<4;return stable&&scale2<1&&settled2>=1?{scale:Math.min(1,scale2+.054),settled:0}:{scale:scale2,settled:stable?Math.min(2,settled2+1):0}}function fullSampleSurface(w,h,low,scale2){return!low&&scale2>=.995&&w*h<=17e5}function photoSurface(w,h,phone,maxTexture){let side2=Math.min(phone?1880:2320,maxTexture),area=phone?166e4:299e4,density=Math.min(side2/Math.max(w,h),Math.sqrt(area/(w*h)));return{width:Math.max(1,Math.floor(w*density)),height:Math.max(1,Math.floor(h*density))}}var{sin,cos,PI,max,min,hypot}=Math;function fernFrondProfile(seed2=304){let state=seed2>>>0,R=()=>(state=Math.imul(1664525,state)+1013904223>>>0)/4294967296,root=t=>[256+9*sin(t*PI)*sin(3.4*t+.43),5+497*t],stem=Array.from({length:17},(_,i)=>root(i/16)),blades=[];for(let i=0;i<18;i++){let t=.067+i*.05,size=sin(PI*min(1,(t+.09)/1.17))**.61*(1-.5*t);for(let side2 of[-1,1]){let s=t+(side2===1?.01:-.003)+(R()-.5)*.009,base=root(s),length=(57+203*size)*(.89+.19*R()),dx=side2*length,dy=(51+27*t)*(.68+.47*R()),shape2=R()*PI*2,wide=(5+12*size)*(.78+.31*R()),outline=[];for(let sign of[1,-1])for(let j=0;j<=18;j++){let q=sign===1?j/18:1-j/18,x=base[0]+dx*q,y=base[1]+dy*q+9*sin(q*PI),tangent=[dx,dy+9*PI*cos(q*PI)],len=hypot(...tangent),profile=max(.018,sin(q*PI)**.56)*(1-.36*q),tooth=1+.098*sin(PI*9*q+shape2+sign*.73)+.032*cos(PI*15*q+shape2),edge=wide*profile*tooth*sign;outline.push([max(7,min(505,x-tangent[1]/len*edge)),max(4,min(506,y+tangent[0]/len*edge))])}let spine=Array.from({length:13},(_,i2)=>{let q=i2/12;return[base[0]+dx*q,base[1]+dy*q+9*sin(q*PI)]});blades.push({outline,base,length,spine})}}let tip2=root(.91);return blades.push({base:tip2,length:49,spine:[tip2,[252,507]],outline:[[tip2[0],tip2[1]],[tip2[0]-8,tip2[1]+18],[252,507],[tip2[0]+7,tip2[1]+17]]}),{stem,blades}}function paintFernFrond(ctx,seed2=304){let{stem,blades}=fernFrondProfile(seed2);ctx.save(),ctx.fillStyle=ctx.strokeStyle="#fff",ctx.lineCap="round",ctx.lineJoin="round";for(let k=0;k<blades.length;k++){let{outline,spine}=blades[k],a=spine[0],b=spine.at(-1),wax=ctx.createLinearGradient(a[0],a[1],b[0],b[1]),shade=174+Math.round(17*sin(k*2.17+.6));wax.addColorStop(0,"rgb("+[shade,shade,shade].join(",")+")"),wax.addColorStop(.44,"rgb("+[219,219,219].join(",")+")"),wax.addColorStop(.83,"rgb("+[192,192,192].join(",")+")"),wax.addColorStop(1,"rgb("+[165,165,165].join(",")+")"),ctx.fillStyle=wax,ctx.beginPath(),ctx.moveTo(...outline[0]);for(let p of outline.slice(1))ctx.lineTo(...p);ctx.closePath(),ctx.fill(),ctx.strokeStyle="#ededed",ctx.lineWidth=1.15,ctx.beginPath(),ctx.moveTo(...spine[0]);for(let p of spine.slice(1))ctx.lineTo(...p);ctx.stroke()}ctx.strokeStyle="#e6e6e6";for(let i=1;i<stem.length;i++)ctx.beginPath(),ctx.moveTo(...stem[i-1]),ctx.lineTo(...stem[i]),ctx.lineWidth=4.8*(1-i/24),ctx.stroke();ctx.restore()}var{abs,cos:cos2,sin:sin2,hypot:hypot2,PI:PI2}=Math,mix2=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t),extend=([x,y,z],a,length,lift)=>[x+cos2(a)*length,y+lift,z+sin2(a)*length];function ravineDepthSite(z,d,r){let offset=abs(d);return z>30&&z<114&&offset>12.8&&offset<27.1&&r>=.18&&(offset>=19.4||r<=.22)}function ravineDepthCanopy({p,axis,r,h,light:light2},env){let{Mesh:Mesh2,path:path2,floor:floor2,limit:limit3,groundY:groundY2,random:random2,wetBank:wetBank2}=env,seed2=Math.round(p[0]*3221+p[2]*4271),m=new Mesh2(seed2,180),R=random2(seed2),d=p[0]-path2(p[2]);if(!ravineDepthSite(p[2],d,r)||wetBank2(d,p[2],1.21))return m.pack();let valid2=([x,y,z])=>y>groundY2(x,z)+.3&&(abs(x-path2(z))>limit3(z)+1.2||y>floor2(z)+4.3),clean2=mesh=>{for(let j=0;j<mesh.vertices.length;j+=10)if(!valid2(mesh.vertices.subarray(j,j+3)))return!1;return!0},heading2=d>0?PI2:0;for(let j=0;j<2;j++){let from=mix2(axis[2+j],axis[3+j],.51+.37*R()),a=heading2+(j===0?-1:1)*(.29+.85*R()),reach=h*(.18+.07*R()),elbow=extend(from,a+.2,reach*.49,reach*(.12+.1*R())),tip2=extend(elbow,a-.16,reach*.51,reach*(-.13+.14*R()));if(![from,elbow,tip2].every(valid2))continue;let part=new Mesh2(seed2+j*451,100);part.tube([from,elbow,tip2],[r*.21,r*.115,.012],14,4,light2*.93,0,a);let needle=R()>.52;for(let k=0;k<4;k++){let root=mix2(elbow,tip2,.13+k*.22),heading3=a+(k%2?-1:1)*(.48+.57*R()),len=reach*(.49+.32*R()),rise2=len*(-.17+.31*R()),width=len*(.76+.25*R());part.spray(root,heading3,len,width,rise2,needle?25:40,light2*(.92+.18*R()),len*.1)}let mesh=part.pack();clean2(mesh)&&m.append(mesh)}return m.pack()}var ravineLeaderSite=(z,d,r,layer=0)=>z>31&&z<111&&abs(d)>6&&abs(d)<27&&r>=.16&&Math.sin(z*.731+d*1.683+layer*.43)>-.48;function ravineCedarLeader({p,lower,tip:tip2,r,h,light:light2,layer=0},env){let{Mesh:Mesh2,path:path2,floor:floor2,limit:limit3,groundY:groundY2,random:random2}=env,d=p[0]-path2(p[2]),seed2=Math.round(p[2]*5631+p[0]*1733+layer*49),R=random2(seed2),m=new Mesh2(seed2,220);if(!ravineLeaderSite(p[2],d,r,layer))return m.pack();let clear=([x,y,z])=>y>groundY2(x,z)+.3&&(abs(x-path2(z))>limit3(z)+.7||y>floor2(z)+3.8),phase2=6.2831853*R();for(let tier=0;tier<2;tier++){let stem=mix2(lower,tip2,tier===0?.32:.72);for(let j=0;j<4;j++){let a=phase2+j*PI2*.5+tier*.63+(R()-.5)*.31,reach=h*(tier===0?.093:.067)*(.78+.43*R()),elbow=extend(stem,a+.18,reach*.44,reach*.07),last2=extend(elbow,a-.14,reach*.56,reach*(-.13+.19*R()));if(![stem,elbow,last2].every(clear))continue;let part=new Mesh2(seed2+tier*701+j*41,70);part.tube([stem,elbow,last2],[r*.12,r*.067,.007],14,4,light2*.91,0,a);let rise2=reach*(.18+.29*R()),len=reach*(.86+.24*R());part.spray(elbow,a+.35,len,len*(.81+.16*R()),rise2,25,light2*(.95+.22*R()),len*.12),part.spray(last2,a-.43,len*.79,len*.73,rise2*.77,40,light2*(.87+.23*R()),len*.081);let packet=part.pack(),safe=!0;for(let i=0;i<packet.vertices.length;i+=10)if(!clear(packet.vertices.subarray(i,i+3))){safe=!1;break}safe&&m.append(packet)}}return m.pack()}var{hypot:hypot3,min:min2,max:max2}=Math;function refineRockRings(mesh,start,first,levels,sides2,rx,ry,rz,groundY2){let count=(levels+1)*sides2,extra=mesh.n,at=(k,i)=>(start+k*sides2+(i+sides2)%sides2)*10,bowLimit=.062*min2(rx,rz),yLimit=.048*ry;for(let k=0;k<=levels;k++)for(let i=0;i<sides2;i++){let v=mesh.v,A2=at(k,i),B=at(k,i+1),P=at(k,i-1),Q=at(k,i+2),delta2=j=>(v[A2+j]+v[B+j]-v[P+j]-v[Q+j])*.0625,dx=delta2(0),dz=delta2(2),len=hypot3(dx,dz),taper=len>bowLimit?bowLimit/len:1,x=(v[A2]+v[B])*.5+dx*taper,z=(v[A2+2]+v[B+2])*.5+dz*taper,y=(v[A2+1]+v[B+1])*.5+min2(yLimit,max2(-yLimit,delta2(1)));v[A2+1]<groundY2(v[A2],v[A2+2])-.018&&v[B+1]<groundY2(v[B],v[B+2])-.018&&(y=min2(y,groundY2(x,z)-.018));let n=[v[A2+3]+v[B+3],v[A2+4]+v[B+4],v[A2+5]+v[B+5]],length=hypot3(...n)||1;mesh.point([x,y,z],n.map(x2=>x2/length),v[A2+6],(v[A2+7]+v[B+7])*.5,v[A2+8],v[A2+9])}mesh.m=first;let id=(k,i)=>start+k*sides2+(i+sides2)%sides2,mid2=(k,i)=>extra+k*sides2+(i+sides2)%sides2;for(let k=1;k<=levels;k++)for(let i=0;i<sides2;i++)mesh.cell(id(k-1,i),mid2(k-1,i),mid2(k,i),id(k,i)),mesh.cell(mid2(k-1,i),id(k-1,i+1),id(k,i+1),mid2(k,i));return count}var{sin:sin3,cos:cos3,abs:abs2,PI:PI3}=Math,shift=([x,y,z],a,l,r)=>[x+cos3(a)*l,y+r,z+sin3(a)*l],lerp=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t),ravineSkirtSite=(z,d,layer)=>z>27&&z<109&&abs2(d)>4.3&&abs2(d)<20.5&&layer<2;function ravineCrownSkirts({p,bend:bend2,fork,r,h,light:light2,leafy,layer},{path:path2,limit:limit3,floor:floor2,groundY:groundY2,random:random2,Mesh:Mesh2}){let seed2=Math.trunc(3241*p[0]+9073*p[2]+913*layer),R=random2(seed2),m=new Mesh2(seed2,380),sh=new Mesh2(seed2+17,100),d=p[0]-path2(p[2]);if(!ravineSkirtSite(p[2],d,layer))return{mesh:m.pack(),shadow:sh.pack()};let T=d>0?PI3:0,clear=([x,y,z])=>y>groundY2(x,z)+.22&&(abs2(x-path2(z))>limit3(z)+.87||y>floor2(z)+2.95),clean2=packet=>{for(let i=0;i<packet.vertices.length;i+=10)if(!clear(packet.vertices.subarray(i,i+3)))return!1;return!0};for(let j=0;j<2;j++){let t=.13+.64*R(),from=j===0?lerp(bend2,fork,t*.57):lerp(bend2,fork,.54+.45*t),a=T+(j===0?-1:1)*(.41+.65*R())+(R()-.5)*.62,reach=h*(.18+.1*R())*(j===1?.92:1),elbow=shift(from,a+.21,reach*.44,reach*(.055+.145*R())),tip2=shift(elbow,a-.19,reach*.56,reach*(-.21+.18*R()));if(![from,elbow,tip2].every(clear))continue;let twig=new Mesh2(seed2+j*131,230),shadow=new Mesh2(seed2+j*347,70);twig.tube([from,elbow,tip2],[r*.22,r*.127,.012],14,5,light2*.91,0,a);for(let k=0;k<3;k++){let root=k===0?lerp(from,elbow,.81):lerp(elbow,tip2,k*.38),direction=a+(k%2?1:-1)*(.43+.78*R()),length=reach*(.42+.32*R()),width=length*(leafy?.82:.61),rise2=length*(-.24+.34*R()),kind=leafy?40:25,tint=light2*(.82+.29*R()),camber=length*(.1+.1*R()),sprig=new Mesh2(seed2+k*419,45);sprig.spray(root,direction,length,width,rise2,kind,tint,camber);let blade2=sprig.pack();clean2(blade2)&&(twig.append(blade2),k===1&&shadow.append(blade2))}let built=twig.pack();built.indices.length&&shadow.m>0&&clean2(built)&&(m.append(built),sh.append(shadow.pack()))}return{mesh:m.pack(),shadow:sh.pack()}}var mainCedarSite=(z,d,r)=>z>28&&z<108&&Math.abs(d)>4.4&&Math.abs(d)<19.4&&r>.22;function mainCedarRavineBoughs({p,axis,r,h,light:light2},env){let{Mesh:Mesh2,path:path2}=env,m=new Mesh2(Math.trunc(p[2]*4191+p[0]*721),700),d=p[0]-path2(p[2]);if(!mainCedarSite(p[2],d,r))return m.pack();let leafy=Math.sin(1.59*p[2]+1.37*p[0])>.36,bands=[{bend:axis[2],fork:axis[3],h:h*.76,light:light2*.86,leafy,layer:0},{bend:axis[3],fork:axis[4],h:h*.88,light:light2*.94,leafy:!leafy,layer:1}];for(let part of bands){let mesh=ravineCrownSkirts({p,r,...part},env).mesh;mesh.indices.length+m.m<=1480&&m.append(mesh)}return m.pack()}function mossStoneWeight(d,z,r){let x=Math.abs(d);return band(268,279,307,325,z)*smooth(2.06,2.58,x)*(1-smooth(3.35,5.2,x))*smooth(.2,.34,r)*(1-smooth(.9,1.26,r))}function seatMossStone(p,center,latitude,height,weight,ground){if(weight<=0)return p;let[x,y,z]=p,tuck=(1-smooth(.11,.655,latitude))*weight*.23,X2=x+(center[0]-x)*tuck,Z=z+(center[2]-z)*tuck,seam=ground(X2,Z)-.057+height*.34*smooth(-.03,.66,latitude),lower=Math.min(y,seam),blend2=weight*(1-smooth(.36,.78,latitude));return[X2,y+(lower-y)*blend2,Z]}function treadStonePose(d,z,rx,ry,rz){let profile=.57+.43*Math.sin(2.631*z+d*.73)**2,seat=.48+.4*Math.sin(1.738*z+2.67*d)**2,sign=Math.sign(d),edge=.075+.116*Math.sin(3.27*z-.62*d)**2;return{d:d+sign*edge,z:z+.14*Math.sin(z*3.827+d*1.833),rx:rx*(.68+.29*profile),ry:ry*(.53+.38*seat),rz:rz*(.74+.27*seat),sink:ry*(.11+.22*(1-profile))}}var{PI:PI4,cos:cos4,sin:sin4,hypot:hypot4,abs:abs3}=Math,add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),sub=(a,b)=>add(a,b,-1),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{let n=hypot4(...a)||1;return a.map(x=>x/n)},X=(a,k)=>a.map(x=>x*k);function select(z){return z>25&&z<72||z>151&&z<178||z>229&&z<254||z>270&&z<319||z>410&&z<429}var closeTreeTips=(d,z,r)=>select(z)&&abs3(d)>1.83&&abs3(d)<5.4&&r>.42;function packBranchTips(m,from,az,length,rise2,shade,seed2,{path:path2,floor:floor2,limit:limit3}){if(length>.01&&from[1]<=floor2(from[2])+2.56)return 0;let R=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,forward=[cos4(az),0,sin4(az)],out=[],free=([x,y,z])=>y>floor2(z)+2.6||abs3(x-path2(z))>limit3(z)+.38,vector=(a,y)=>[cos4(a),y,sin4(a)],middle=add(from,vector(az,rise2*.62-.1),length*.44),end=add(from,vector(az+.18,rise2-.29),length*.85);if(![from,middle,end].every(free))return 0;out.push({axis:[from,middle,end],angles:[az-.58,az+.55,az-.15],size:1});for(let k=0;k<2;k++){let side2=k?-1:1,a=az+side2*(.51+.34*R()),root=k?middle:add(from,sub(middle,from),.54),tip2=add(root,vector(a,-.22+.22*R()),length*(.31+.17*R())),knot=add(root,sub(tip2,root),.56);knot[1]+=.043,[root,knot,tip2].every(free)&&out.push({axis:[root,knot,tip2],angles:[a-side2*.56,a+side2*.56,a+.12],size:.82})}let leaves2=0;for(let{axis,angles,size}of out){let r=.013*size;m.tube(axis,[r,r*.76,r*.23],44,5,shade,0,az+kphase(angles));for(let i=0;i<9;i++){let use=i<4?0:1,t=use?(i-3)/5.35:(i+.59)/4.3,root=add(axis[use],sub(axis[use+1],axis[use]),t),h=angles[i===8?2:i%2],len=(.085+.182*R()**.72)*size*(1-.4*i/9),bow=(R()-.44)*.47,side2=norm(vector(h+PI4/2,bow)),blade2=X(norm(vector(h,-.31+R()*.56)),len),mid2=add(root,blade2,.49);mid2[1]+=.17*len*(R()+.19);let width=len*(.085+R()*.125),left=add(mid2,side2,-width),right=add(mid2,side2,width*.88),tip2=add(root,blade2);tip2[1]-=.13*len;let ridge=add(mid2,[0,1,0],len*.043);if(![root,left,right,ridge,tip2].every(free))continue;let tint=shade*(.66+.43*R()),n=norm(cross(sub(left,root),sub(tip2,root))),v=m.n;m.point(root,n,54,tint*.83,.5,0),m.point(left,n,54,tint,0,.5),m.point(ridge,norm(add(n,norm(vector(h+PI4/2,.23)),.32)),54,tint*1.04,.5,.5),m.point(right,norm(add(n,norm(vector(h-PI4/2,.12)),.36)),54,tint*.95,1,.5),m.point(tip2,n,54,tint,.5,1),m.tri(v,v+1,v+2),m.tri(v,v+2,v+3),m.tri(v+1,v+4,v+2),m.tri(v+2,v+4,v+3),leaves2++}}return leaves2}var kphase=a=>a[0]*.18+a[2]*.37;function roundFordHorizon(y,d,z,level){if(d>=-32||z<=121||z>=145)return y;let s=smooth(32,44,-d)*band(121,126,135,145,z),roll=1.54*Math.sin((z-126)*.25)+.49*Math.sin((z-124)*.49),shoulder=level+7.36+roll,tip2=Math.max(0,y-shoulder);return y-s*tip2*smooth(0,1.03,tip2)}var{sin:sin5,cos:cos5,abs:abs4,min:min3,max:max3,hypot:hypot5,atan2,PI:PI5}=Math,TAU=PI5*2,lerp2=(a,b,t)=>a+(b-a)*t,cross2=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub2=(a,b)=>a.map((x,i)=>x-b[i]),normal=p=>{let q=hypot5(...p)||1;return p.map(x=>x/q)},trunkPockets=[[-11.901,487.37],[-1.169,515.217],[4.407,476.401],[-2.122,461.388],[3.343,521.949],[6.267,469.713],[-3.926,496.591],[-14.201,496.367],[-9.412,520.145]];function clearOfClimbTrunks(x,z){return!trunkPockets.some(([a,b])=>abs4(x-a)<.105&&abs4(z-b)<.106)}var profiles=[[1.04,-.27],[1.02,-.146],[.99,-.032],[.937,.096],[.819,.226],[.642,.396],[.413,.569],[.211,.672],[.013,.703]];function climbOutcropShape(x,z,rx,ry,rz,seed2,twist,{groundY:groundY2,path:path2,limit:limit3}){let bed=groundY2(x,z),dx=groundY2(x-.32*rx,z)-groundY2(x+.32*rx,z),dz=groundY2(x,z-.31*rz)-groundY2(x,z+.31*rz),magnitude=hypot5(dx,dz),sink=max3(0,max3(rx,rz)-1.03)*.29,down=magnitude>1e-4?[dx/magnitude,dz/magnitude]:[cos5(seed2),sin5(seed2)],skew=atan2(down[1],down[0])+(1.06+.71*sin5(seed2*1.73))+twist*.71,s=sin5(skew),c=cos5(skew),interior=abs4(x-path2(z))<6.25,N2=interior?rx>1.08?11:10:8,bands=(interior?[0,1,2,3,4,6,8]:[0,2,3,5,8]).map(i=>profiles[i]);return{rows:bands.map(([radius,h],j)=>{let cap=j/(bands.length-1),shift6=rx*(.086+.076*sin5(seed2*1.9))*sin5(cap*2.48),row=[];for(let i=0;i<N2;i++){let a=i*TAU/N2+twist*.51,rough=1+.094*sin5(3*a+seed2)*cos5(.23*j)+.062*cos5(5.3*a-.7*seed2)+.038*sin5(9*a+.72*j),u2=(rx*cos5(a)+rz*.17*sin5(a+seed2*.63))*radius*rough,w=rz*sin5(a)*radius*rough,Z=z+s*u2+c*w+down[1]*shift6,d=x+c*u2-s*w+down[0]*shift6-path2(Z),X2=path2(Z)+Math.sign(x-path2(z))*max3(abs4(d),limit3(Z)+.62),g=groundY2(X2,Z),erosion=(.092*cos5(2*a+seed2)+.041*sin5(5*a+.79*j+seed2)-.037*cos5(a*7-.41*j))*sin5(PI5*cap)*ry,top=lerp2(g,bed,min3(.54,max3(0,cap-.31)*.66))+ry*h+erosion,Y=h<-.2?g-.185-ry*.145-sink:h<-.1?g-.102-ry*.081-sink*.81:h<0?g-.026-sink*.74:top;row.push([X2,Y,Z])}return row}),bed}}function addShape(m,rows4,seed2,shade,kind,rim){let N2=rows4[0].length,K=rows4.length,index=m.n,tufts=[];for(let j=0;j<K;j++)for(let i=0;i<N2;i++){let p=rows4[j][i],q=rows4[j][(i+1)%N2],a=rows4[j][(i+N2-1)%N2],u2=rows4[min3(K-1,j+1)][i],d=rows4[max3(0,j-1)][i],n=normal(cross2(sub2(q,a),sub2(u2,d)));if(j>=K-2&&n[1]<0&&(n=n.map(x=>-x)),j<K-2){let radial=sub2(p,rows4[K-1][i]);n[0]*radial[0]+n[2]*radial[2]<0&&(n=n.map(x=>-x))}let h=j/(K-1),tone2=shade*(.87+.12*h+.063*sin5(seed2+i*.79+j*.51)),v=m.point(p,n,kind,tone2,seed2+i/N2,h*2-1);if(j){let b=index+j*N2+(i+1)%N2;m.cell(v-N2,v,b,b-N2)}rim&&h>.52&&h<.96&&n[1]>.52&&sin5(i*2.71+j*.81+seed2)>.68&&tufts.length<3&&tufts.push([p.map((x,k)=>x+n[k]*.004),n,.038+.044*rim,.79+.1*h,Math.floor(114213+17377*seed2+731*i+313*j),!0])}if(N2>0){let cap=rows4[K-1],end=normal(cross2(sub2(cap[2],cap[0]),sub2(cap[4],cap[0]))),n=end[1]>0?end:end.map(x=>-x),head=cap.reduce((p,q)=>p.map((x,k)=>x+q[k]/N2),[0,0,0]),P=m.point(head,n,kind,shade,seed2,1);for(let j=0;j<N2;j++)m.tri(P,index+(K-1)*N2+(j+1)%N2,index+(K-1)*N2+j)}for(let t of tufts)m.tuft(...t)}function packClimbOutcrop(m,x,z,rx,ry,rz,kind,shade,detail,rim,env){let seed2=m.R()*8,twist=m.R()*.72-.36,rings2=(detail>=10?7:detail>=7?5:3)+1;for(let j=0;j<2*detail*rings2;j++)m.R();let{rows:rows4,bed}=climbOutcropShape(x,z,rx,ry,rz,seed2,twist,env);return addShape(m,rows4,seed2,shade,kind,rim),bed}var{cos:cos6,sin:sin6,max:max4,hypot:hypot6,abs:abs5}=Math,mix3=(a,b,t)=>a+(b-a)*t,unit=(x,y,z)=>{let h=hypot6(x,y,z)||1;return[x/h,y/h,z/h]},anchors=[[0,.32,.24,.29],[1,.48,.32,.31],[3,.51,.23,.27]];function nurseShelfSites(vertices,first,stride4,loft,groundY2){let read=(row,col)=>vertices.subarray((first+row*loft+col)*stride4,(first+row*loft+col)*stride4+6),sites3=[];for(let g=0;g<anchors.length;g++){let[row,lower,size,spread]=anchors[g],best=-1/0,section=-1;for(let j=0;j<loft-1;j++){let a=read(row,j),d=read(row+1,j),nx=(a[3]+d[3])*.5,ny=(a[4]+d[4])*.5;if(nx<.72||ny<-.38||ny>.48)continue;let x=mix3(a[0],d[0],lower),z=mix3(a[2],d[2],lower);if(mix3(a[1],d[1],lower)-groundY2(x,z)<.22)continue;let w=nx-abs5(ny-.04)*.97;w>best&&(best=w,section=j)}if(!(section<0))for(let k=0;k<3;k++){let a=read(row,section),b=read(row,section+1),d=read(row+1,section),u2=.07+.23*k,t=lower+(k-1)*.14,p=Array.from(a,(value,i)=>value*(1-u2-t)+b[i]*u2+d[i]*t);if(p[1]-groundY2(p[0],p[2])<.22)continue;let N2=unit(p[3],p[4],p[5]),E=unit(N2[0],0,N2[2]),anchor=p.slice(0,3);sites3.push({anchor,N:N2,E,size:size*(.85-.18*k),spread:spread*(.69+.087*k),phase:g*1.84+k*2.6})}}return sites3}function nurseShelfSurface(site){let{anchor:p,N:N2,E,size,spread,phase:phase2}=site,H=[-E[2],0,E[0]],start=p.map((v,i)=>v-N2[i]*.044),bands=[.04,.19,.41,.67,.86,1],cols=13,vertices=[];for(let layer=0;layer<2;layer++)for(let i=0;i<bands.length;i++)for(let j=0;j<cols;j++){let u2=j/(cols-1),t=bands[i],a=(u2-.5)*2.84,curve6=cos6(a),fan=.96+.185*sin6(a*3.3+phase2)+.089*cos6(a*7.4+phase2),advance2=size*t*fan*(.46+.54*curve6),side2=spread*sin6(a)*t*(.74+.26*curve6)*fan,arch=.034*sin6(t*2.71)-.055*t*t+.02*sin6(a*3.4+phase2)*t*t,surface2=layer===0?arch:arch-(.006+.045*sin6(t*3.03))*max4(.48,curve6),pos=start.map((v,k)=>v+E[k]*advance2+H[k]*side2+(k===1?surface2:0)),bevel=i===bands.length-1?.31:.074,n=unit(bevel*E[0]+.13*H[0]*sin6(a),layer===0?.91:-.92,bevel*E[2]+.13*H[2]*sin6(a));vertices.push({pos,n,u:u2,t,shade:.76+(.14-.026*layer)*curve6})}let triangles=[],rows4=cols*bands.length;for(let i=1;i<bands.length;i++)for(let j=1;j<cols;j++){let b=i*cols+j,a=b-cols,c=b-1,d=a-1;triangles.push([d,a,c],[a,b,c],[d+rows4,c+rows4,a+rows4],[a+rows4,c+rows4,b+rows4])}for(let j=1;j<cols;j++){let a=rows4-cols+j-1,b=a+1;triangles.push([a,a+rows4,b],[b,a+rows4,b+rows4])}return{vertices,triangles}}function packNurseShelves(m,first,loft,stride4,groundY2){let sites3=nurseShelfSites(m.v,first,stride4,loft,groundY2);for(let site of sites3){let{vertices,triangles}=nurseShelfSurface(site),ids=vertices.map(q=>m.point(q.pos,q.n,84,q.shade,q.u,q.t));for(let[a,b,c]of triangles)m.tri(ids[a],ids[b],ids[c])}return sites3.length}var{cos:cos7,sin:sin7,hypot:hypot7}=Math;function seatedTreadLeaf(x,z,angle,length,phase2,groundY2){let sn=sin7(angle),cs=cos7(angle),curl=.009+.012*phase2,points=[[.04,0,.003],[.43,-.178,.011],[.46,0,.013],[.48,.213,.008],[.79,-.141,curl*.72],[.78,.149,curl*.56],[1,.016,curl]].map(([p,q,h])=>{let X2=x+length*(p*cs-q*sn),Z=z+length*(p*sn+q*cs);return[X2,groundY2(X2,Z)+h,Z]}),faces2=[[0,2,1],[0,3,2],[1,2,4],[2,3,5],[2,5,4],[4,5,6]];for(let f4 of faces2){let[a,b,c]=f4.map(i=>points[i]),X2=(a[0]+b[0]+c[0])/3,Z=(a[2]+b[2]+c[2])/3,h=(a[1]+b[1]+c[1])/3-groundY2(X2,Z);if(!Number.isFinite(h)||h<-.004||h>.027)return null}return{points,faces:faces2}}function packTreadLeaf(m,x,z,angle,length,phase2,groundY2,valid2=null){let v=seatedTreadLeaf(x,z,angle,length,phase2,groundY2);if(!v||valid2&&!v.points.every(([x2,,z2])=>valid2(x2,z2)))return!1;let kinds4=phase2<.77?56:57,coordinates=[[.5,0],[0,.43],[.5,.46],[1,.48],[.12,.79],[.88,.78],[.52,1]],ids=v.points.map((p,i)=>{let dx=groundY2(p[0]-.021,p[2])-groundY2(p[0]+.021,p[2]),dz=groundY2(p[0],p[2]-.021)-groundY2(p[0],p[2]+.021),inv=1/(hypot7(dx,.042,dz)||1),t=coordinates[i],c=.68+.29*phase2;return m.point(p,[dx*inv,.042*inv,dz*inv],kinds4,c,t[0],t[1])});for(let[a,b,c]of v.faces)m.tri(ids[a],ids[b],ids[c]);return!0}var{sin:sin8,cos:cos8,hypot:hypot8,abs:abs6,PI:PI6}=Math,TAU2=PI6*2,WOOD=42,LEAF=54,move=([x,y,z],a,r,h)=>[x+cos8(a)*r,y+h,z+sin8(a)*r],mix4=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),unit2=(x,y,z)=>{let d=hypot8(x,y,z)||1;return[x/d,y/d,z/d]};function plate(m,base,a,len,w,tilt,lr,tint){let sx=cos8(a),sz=sin8(a),N2=unit2(-sx*tilt,1,-sz*tilt),edge=[];for(let[u2,r]of[[0,.009],[.31,.84],[.67,1],[1,.012]]){let b=move(base,a,u2*len,len*(tilt*u2+.169*sin8(PI6*u2)-.11*u2*u2));edge.push([-1,0,1].map(s=>{let width=r*w*s,height=width*lr-abs6(width)*.29,x=b[0]-sz*width,z=b[2]+sx*width,n=unit2(N2[0]-sz*s*.18,N2[1],N2[2]+sx*s*.18);return m.point([x,b[1]+height,z],n,LEAF,tint,(s+1)*.5,u2)}))}for(let j=1;j<edge.length;j++)for(let k=1;k<3;k++)m.cell(edge[j-1][k-1],edge[j][k-1],edge[j][k],edge[j-1][k])}function cliffSprig(m,host,hostNormal,riverFacing,size,R,allowed4){let n=hostNormal,root=host.map((v,i)=>v-n[i]*.117),label=riverFacing<0?PI6:0,a=label+.61*(R()-.5),top=move(host,a,.3*size,.8*size),bridge=move(host,a-.34,.11*size,.38*size),shade=.7+.21*R(),radii=[.052,.034,.016].map(x=>x*size);m.tube([root,bridge,top],radii,WOOD,6,shade,0,13.76+R());for(let j=0;j<5;j++){let b=(j%2?PI6:-PI6)*.54/(j===4?2:1),p=j%3===0?mix4(root,bridge,.84):mix4(bridge,top,.17+.14*j),bearing=a+(j===1?1.03:b)+(R()-.5)*.56,spread=(.36+.27*R())*size,len=(.115+.113*R())*size,elbow=move(p,bearing-.24,spread*.52,size*(.08+.14*R())),tip2=move(p,bearing,spread,size*(.21+.13*R()));if(allowed4(tip2[0],tip2[2],.47)){m.tube([p,elbow,tip2],[.025*size,.014*size,.0032],WOOD,5,shade,0,8.4+j*.47);for(let i=0;i<8;i++){let s=(i+.83)/9.1,v=s<.52?mix4(p,elbow,s/.52):mix4(elbow,tip2,(s-.52)/.48),angle=bearing+(i%2?-.77:.91)*(1.05-radii[0])+.25*(R()-.5),l=len*(.94+.5*R())*(1-.33*s),end=move(v,angle,l,0);allowed4(end[0],end[2],.31)&&plate(m,v,angle,l,l*(.23+.092*R()),-.44+.71*R(),-.3+.63*R(),shade*(.84+.21*R()))}}}}var{sin:sin9,cos:cos9,min:min4,max:max5,hypot:hypot9,abs:abs7}=Math,TAU3=2*Math.PI,WEATHERED=72,QUARTZ=66,SNAG=37,WOOD2=53,blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),move2=([x,y,z],a,b,c)=>[x+a,y+b,z+c],norm2=(x,y,z)=>{let d=hypot9(x,y,z)||1;return[x/d,y/d,z/d]},sub3=(a,b)=>a.map((v,i)=>v-b[i]),cross3=(a,b)=>norm2(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),graniteLedges=[[-2.62,550.48,.37],[-3.08,550.91,.59],[-4.17,551.19,.48],[-4.38,552.17,.5],[-4.23,553.25,.4],[-3.67,553.96,.57],[2.43,550.46,.34],[3,551.68,.61],[2.58,553.44,.8],[4.02,551.39,.57]];function summitChips(m,{path:path2,limit:limit3,groundY:groundY2,shelfTop,random:random2}){let R=random2(628153),support=(x,z)=>max5(groundY2(x,z),shelfTop(x,z)),count=0;for(let[d,at,spread]of graniteLedges)for(let i=0;i<13;i++){let turn=R()*TAU3,dst=R()**.86*spread,z=at+dst*sin9(turn),x=path2(z)+d+dst*cos9(turn),r=.031+R()**2.34*.122;if(abs7(x-path2(z))<limit3(z)+r*1.95+.32||!Number.isFinite(shelfTop(x,z)))continue;let y=support(x,z),r1=r*(.52+.47*R()),h=r*(.19+.35*R()),sides2=5+(i%3===2?1:0),rim=[],F=TAU3*R(),dark=.72+.22*R(),k=i%5===4?QUARTZ:WEATHERED;for(let s=0;s<sides2;s++){let w=F+s*TAU3/sides2,L=.76+.34*R(),a=x+L*r*cos9(w),b=z+L*r1*sin9(w),seat=support(a,b);if(!Number.isFinite(seat)||abs7(seat-y)>max5(.036,r*.64)){rim.length=0;break}rim.push([a,seat,b,w,.055+.13*R()])}if(!rim.length)continue;let crown=m.point([x+.062*r,y+h,z-.19*r1],[0,1,0],k,dark,.48,.89),ring2=rim.map(([x2,y2,z2,w,v])=>[m.point([x2,y2+h*v,z2],norm2(cos9(w),.92,sin9(w)),k,dark*.97,w/TAU3,.55),m.point([x2,y2-.024,z2],norm2(cos9(w),.22,sin9(w)),k,dark*.88,w/TAU3,.17)]);for(let j=0;j<sides2;j++){let[a,b]=ring2[j],[c,d2]=ring2[(j+1)%sides2];m.tri(a,crown,c),m.cell(a,c,d2,b)}count++}return count}function exposedCap(m,p,direction,radius,j){let N2=norm2(...direction),A2=cross3(N2,abs7(N2[1])>.83?[0,0,1]:[0,1,0]),B=cross3(N2,A2),i=m.point(move2(p,N2[0]*.021,N2[1]*.021,N2[2]*.021),N2,WOOD2,.76,.5,.03),ring2=[];for(let a=0;a<10;a++){let phi=a*TAU3/10,R=radius*(.82+.21*sin9(a*2.9+j)),err=radius*.49*cos9(a*2.82+j*3.15),pt=p.map((v,b)=>v+R*(cos9(phi)*A2[b]+sin9(phi)*B[b])+err*N2[b]);ring2.push(m.point(pt,N2,WOOD2,.73+.14*sin9(a*3.4+j),a/9,.91))}for(let a=0;a<10;a++)m.tri(i,ring2[a],ring2[(a+1)%10])}function summitRemnants(m,{path:path2,groundY:groundY2}){for(let[i,d,z,long,lean,fan]of[[1,-12.4,566.3,7.1,.39,.77]]){let x=path2(z)+d,y=groundY2(x,z),p=[x,y-.28,z],trunk=[p,move2(p,lean*.12,long*.2,.09),move2(p,-.11,long*.42,.36),move2(p,lean*.54,long*.65,.34),move2(p,lean*.91,long*.87,.06),move2(p,lean*1.19,long,.08)],sizes=[.32,.291,.242,.172,.104,.054];m.tube(trunk,sizes,SNAG,14,.86-i*.057,0,541+i*.128,!0),exposedCap(m,trunk.at(-1),sub3(trunk.at(-1),trunk.at(-2)),sizes.at(-1)*.81,i);for(let j=0;j<4;j++){if(j===2&&i===1)continue;let k=1+Math.round(j*.77),a=trunk[k],b=trunk[k+1],foot=blend(a,b,.22+.1*sin9(j*2.94)),side2=j%2?-1:1,elbow=move2(foot,side2*(.41+j*.09)*fan,long*(.075+.011*j),.25*side2),join=move2(elbow,side2*.29*fan,.3+j*.07,.062*side2),tip2=move2(join,side2*(.44-.071*j)*fan,.22+j*.041,.17*side2-.041*j),r=(.101-j*.011)*fan;if(m.tube([foot,elbow,join,tip2],[r,r*.62,r*.39,.023],SNAG,9,.84,0,.41*i+j*.52),exposedCap(m,tip2,sub3(tip2,join),.016,i+j*3),j%2===1){let root=blend(elbow,join,.62),end=move2(root,side2*.21,.42+.21*i,.12*side2);m.tube([root,blend(root,end,.56),end],[.036,.025,.009],SNAG,6,.82,0,.018*i+j*.19)}}}}var{sin:sin10,cos:cos10,PI:PI7,hypot:hypot10}=Math,TAU4=2*PI7,FIBRIL=28,unit3=(x,y,z)=>{let h=hypot10(x,y,z)||1;return[x/h,y/h,z/h]},cross4=([a,b,c],[d,e,f4])=>unit3(b*f4-c*e,c*d-a*f4,a*e-b*d);function mossFibrils(m,p,n,scale2,shade,R,stony=!1){let B=cross4(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0]),A2=cross4(B,n),point3=(x,y,z)=>p.map((v,i)=>v+x*A2[i]+y*B[i]+z*n[i]),contour=(x,y,f4)=>unit3(n[0]+f4*(x*A2[0]+y*B[0]),n[1]+f4*(x*A2[1]+y*B[1]),n[2]+f4*(x*A2[2]+y*B[2])),size=scale2*(.43+.49*R())*(stony?.73:1),turn=TAU4*R(),tone2=shade*(.85+.15*R()),count=7,crown=stony?-1:m.point(point3(.032*size,0,.21*size),n,FIBRIL,tone2,0,.66),rings2=[];for(let i=0;i<count;i++){let a=turn+i*TAU4/count+.2*(R()-.5),c=cos10(a),s=sin10(a),w=size*(.53+.68*R()),offset=.019*size*sin10(i*2.4+a),rimTone=tone2*(.9+.1*R());if(stony||rings2.push(m.point(point3(w*c,w*s,-size*.125+offset),contour(c,s,.23),FIBRIL,rimTone,i/count,.25)),i===2)continue;let k=(.32+.47*R())*w,side2=size*(.1+.067*R()),a0=point3(k*c-side2*s,k*s+side2*c,(stony?-.12:.1)*size),a1=point3(k*c+side2*s,k*s-side2*c,(stony?-.08:.057)*size),a2=point3(c*(k+.38*w)+s*.13*w,s*(k+.42*w)-c*.13*w,size*(.23+.37*R())),b=m.point(a0,contour(c,s,.3),FIBRIL,tone2*.98,.14,.36),d=m.point(a1,contour(c,s,.39),FIBRIL,tone2*.84,.91,.36),e=m.point(a2,contour(c,s,.63),FIBRIL,tone2*1.12,.48,.97);m.tri(b,d,e)}if(!stony)for(let j=0;j<count;j++)m.tri(crown,rings2[j],rings2[(j+1)%count])}var{sin:sin11,cos:cos11,hypot:hypot11,abs:abs8,PI:PI8}=Math,TAU5=PI8*2,WOOD3=42,LEAF2=54,move3=([x,y,z],a,r,h)=>[x+cos11(a)*r,y+h,z+sin11(a)*r],mix5=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),unit4=(x,y,z)=>{let d=hypot11(x,y,z)||1;return[x/d,y/d,z/d]};function plate2(m,base,a,len,w,tilt,lr,tint){let sx=cos11(a),sz=sin11(a),N2=unit4(-sx*tilt,1,-sz*tilt),edge=[];for(let[u2,r]of[[0,.009],[.31,.84],[.67,1],[1,.012]]){let b=move3(base,a,u2*len,len*(tilt*u2+.169*sin11(PI8*u2)-.11*u2*u2));edge.push([-1,0,1].map(s=>{let width=r*w*s,height=width*lr-abs8(width)*.29,x=b[0]-sz*width,z=b[2]+sx*width,n=unit4(N2[0]-sz*s*.18,N2[1],N2[2]+sx*s*.18);return m.point([x,b[1]+height,z],n,LEAF2,tint,(s+1)*.5,u2)}))}for(let j=1;j<edge.length;j++)for(let k=1;k<3;k++)m.cell(edge[j-1][k-1],edge[j][k-1],edge[j][k],edge[j-1][k])}function cliffSprig2(m,host,hostNormal,riverFacing,size,R,allowed4){let n=hostNormal,root=host.map((v,i)=>v-n[i]*.117),label=riverFacing<0?PI8:0,a=label+.61*(R()-.5),top=move3(host,a,.3*size,.8*size),bridge=move3(host,a-.34,.11*size,.38*size),shade=.7+.21*R(),radii=[.052,.034,.016].map(x=>x*size);m.tube([root,bridge,top],radii,WOOD3,6,shade,0,13.76+R());for(let j=0;j<5;j++){let b=(j%2?PI8:-PI8)*.54/(j===4?2:1),p=j%3===0?mix5(root,bridge,.84):mix5(bridge,top,.17+.14*j),bearing=a+(j===1?1.03:b)+(R()-.5)*.56,spread=(.36+.27*R())*size,len=(.115+.113*R())*size,elbow=move3(p,bearing-.24,spread*.52,size*(.08+.14*R())),tip2=move3(p,bearing,spread,size*(.21+.13*R()));if(allowed4(tip2[0],tip2[2],.47)){m.tube([p,elbow,tip2],[.025*size,.014*size,.0032],WOOD3,5,shade,0,8.4+j*.47);for(let i=0;i<8;i++){let s=(i+.83)/9.1,v=s<.52?mix5(p,elbow,s/.52):mix5(elbow,tip2,(s-.52)/.48),angle=bearing+(i%2?-.77:.91)*(1.05-radii[0])+.25*(R()-.5),l=len*(.94+.5*R())*(1-.33*s),end=move3(v,angle,l,0);allowed4(end[0],end[2],.31)&&plate2(m,v,angle,l,l*(.23+.092*R()),-.44+.71*R(),-.3+.63*R(),shade*(.84+.21*R()))}}}}var TAU6=Math.PI*2,{sin:sin12,cos:cos12,abs:abs9,max:max6,min:min5,hypot:hypot12,atan2:atan22}=Math,bluffs=Object.freeze([[-2.8,-10.91,1.27,2.39,.96,.14],[1.7,-10.12,1.02,2.54,1.21,-.16],[4.55,-11.22,1.27,2.86,.97,.32],[7.51,-10.28,1.02,2.42,1.05,-.17],[8.78,-12.22,1.44,2.8,1.17,.19],[12.1,-9.78,1.03,2.61,1.07,.12],[14.99,-11.12,1.41,2.74,1.03,-.19],[17.73,-10.21,1.19,2.66,.83,.18],[21.16,-11.6,1.2,2.22,.61,-.18]].map(Object.freeze)),rings=[[1,-.49],[1,-.26],[.97,-.018],[.92,.25],[.88,.38],[.68,.39],[.34,.43],[.018,.45]],V=17,sub4=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],unit5=(x,y,z)=>{let k=hypot12(x,y,z)||1;return[x/k,y/k,z/k]},cross5=(a,b)=>unit5(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),mix6=(a,b,k)=>a+(b-a)*k,sample=(a,b,c,x,z)=>{let p=x-a[0],q=z-a[2],dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],det=dx*ez-dz*ex;if(abs9(det)<1e-7)return-1/0;let u2=(p*ez-q*ex)/det,v=(q*dx-p*dz)/det;return u2>=-.002&&v>=-.002&&u2+v<=1.002?a[1]+(b[1]-a[1])*u2+(c[1]-a[1])*v:-1/0};function bluffRings(site,{path:path2,groundY:groundY2,wetBank:wetBank2}){let[z,d,rx,rz,h,a]=site,center=path2(z)+d,c=cos12(a),s=sin12(a),seed2=z*.61,admissible=(x,z2)=>x-path2(z2)<-8.03&&!wetBank2(x-path2(z2),z2,.27),R=[];for(let i=0;i<rings.length;i++){let[width,level]=rings[i],row=[];for(let j=0;j<V;j++){let f4=j*TAU6/V,broken=1+.129*sin12(3*f4+seed2)+.073*cos12(f4*7+seed2*.7)+.05*sin12(f4*11+i*.69),u2=Math.sign(cos12(f4))*abs9(cos12(f4))**.81*rx,w=sin12(f4)*rz,zz=z+width*broken*(u2*s+w*c),x=center+width*broken*(u2*c-w*s)+.16*sin12(i*.64+f4)*width;for(let k=0;k<8&&!admissible(x,zz);k++)x-=.231;if(!admissible(x,zz))return[];let g=groundY2(x,zz),seam=(.061*sin12(f4*4.11+seed2)+.035*cos12(f4*6.3+i))*width,strata=level*h+seam+.043*cos12(3.9*f4+i)*h,y=g+(i<2?min5(strata,-.16):strata);row.push([x,y,zz])}R.push(row)}return R}function packEntryBluffs(m,base,span,env){if(base>=span||base+span<0)return;let{path:path2,groundY:groundY2,wetBank:wetBank2,random:random2}=env,R=random2(827519+base*67),faces2=[],dry2=(x,z)=>x-path2(z)<-8.03&&!wetBank2(x-path2(z),z,.29);for(let site of bluffs){if(site[0]<base||site[0]>=base+span)continue;let rows4=bluffRings(site,env),top=rows4.length-1;if(top<1)continue;let moss=[];for(let i=0;i<rows4.length;i++)for(let j=0;j<V;j++){let p=rows4[i][j],nxt=(j+1)%V,before=(j+V-1)%V,side2=sub4(rows4[i][nxt],rows4[i][before]),out=sub4(rows4[min5(i+1,top)][j],rows4[max6(0,i-1)][j]),N2=cross5(out,side2),color2=(.74+.22*i/top)*(.92+.13*sin12(site[0]*3.1+j*.66)),id=m.point(p,N2,36,color2,j/V,i/top);if(i){let next=j===V-1?id-j:id+1;if(m.cell(id-V,id,next,next-V),i>2){let a=rows4[i-1][j],b=rows4[i-1][nxt],c=rows4[i][nxt];faces2.push([a,b,p],[b,c,p])}}if(i>=4&&i<=6&&N2[1]>.39&&R()>.38){let size=.049+.076*R();moss.push([p,N2,size])}}for(let[p,n,k]of moss)m.tuft(p.map((v,i)=>v+n[i]*.006),n,k,.66+.27*R(),Math.round(55298*R()))}let height=(x,z)=>{let y=groundY2(x,z);for(let[a,b,c]of faces2)y=max6(y,sample(a,b,c,x,z));return y},plants2=[[.25,-9.66,1.26],[2.35,-11.72,1.11],[3.96,-9.54,1.07],[6.79,-10.03,1.42],[8.12,-11.67,1.35],[10.68,-9.67,1.03],[12.99,-10.42,1.12],[15.6,-12.05,1.42],[17.3,-9.06,1.21],[20.35,-11.92,.91]];for(let[z,d,size]of plants2){if(z<base||z>=base+span)continue;let x=path2(z)+d;if(!dry2(x,z))continue;let y=height(x,z),n=unit5(height(x-.14,z)-height(x+.14,z),.92,height(x,z-.14)-height(x,z+.14));n[1]>.3&&cliffSprig2(m,[x,y,z],n,1,size,R,dry2)}if(base===0)for(let[x,z,r]of m.stems){let d=x-path2(z);if(z<1.2||z>12.64||!(d<-10.55&&d>-14.2)||r<.32)continue;let turn=atan22(.39*sin12(z*.87),1),baseY=groundY2(x,z);for(let i=0;i<2;i++){let a=turn+(i-.5)*1.06,w=r*(1.39+.7*i),P=[],K=[];for(let j=0;j<15;j++){let t=j/14,xx=x+cos12(a)*w*t*2.75,zz=z+sin12(a)*w*t*2.75+.2*sin12(t*3.67);if(!dry2(xx,zz))break;let g=height(xx,zz),y=j<3?mix6(baseY+r*.44,g-.038,t*7):g-.038+.072*sin12(t*Math.PI);P.push([xx,y,zz]),K.push(max6(.012,r*.4*(1-t)**1.7))}P.length>4&&(P.at(-1)[1]=height(P.at(-1)[0],P.at(-1)[2])-.09,m.tube(P,K,31,8,.82,0,z*4.732+i))}}}var{sin:sin13,cos:cos13,min:min6,max:max7,hypot:hypot13,abs:abs10}=Math,clamp2=(v,lo=0,hi=1)=>min6(hi,max7(lo,v)),smooth2=(a,b,v)=>{let t=clamp2((v-a)/(b-a));return t*t*(3-2*t)},mix7=(a,b,t)=>a+(b-a)*t,TAU7=2*Math.PI,N=56,C=8,kindBed=26,kindFilm=24,kindFoam=27,rainMark=.365,axes=[[12.06,-11.57,.91]];function curve(t,[z,d,w]){return[z-3.06*t-.68*sin13(t*3.9)+.095*sin13(t*13),d+(d+7.06)*-t+.17*sin13(t*6.56)+.1*sin13(t*10.99),w*(.082+.103*t+.213*smooth2(.38,.96,t))*(1-.61*smooth2(.91,1,t))+.018*cos13(t*15.3)]}function exposedBank(mesh,groundY2){let B=new Map,v=mesh.v,f4=mesh.f,key=(x,z)=>x+z*4096,W=.64,host=new Set([1,26,36,41,52]);for(let i=0;i<mesh.m;i+=3){let a=f4[i]*10,b=f4[i+1]*10,c=f4[i+2]*10;if(!host.has(v[a+6]))continue;let xx=v[a],yy=v[a+1],zz=v[a+2],X2=v[b],Z=v[b+2],u2=v[c],w=v[c+2];if(min6(zz,Z,w)>12.85||max7(zz,Z,w)<7.75||max7(xx,X2,u2)<-12.4||min6(xx,X2,u2)>-3.5)continue;let dx=X2-xx,dz=Z-zz,ex=u2-xx,ez=w-zz,det=dx*ez-dz*ex;if(abs10(det)<1e-8)continue;let rec=[xx,yy,zz,ez/det,ex/det,dz/det,dx/det,v[b+1]-yy,v[c+1]-yy];for(let z=Math.floor(min6(zz,Z,w)/W);z<=Math.floor(max7(zz,Z,w)/W);z++)for(let x=Math.floor(min6(xx,X2,u2)/W);x<=Math.floor(max7(xx,X2,u2)/W);x++){let id=key(x,z);B.has(id)||B.set(id,[]),B.get(id).push(rec)}}return(x,z)=>{let g=groundY2(x,z),y=g;for(let[X2,Y,Z,ez,ex,dz,dx,dy,ey]of B.get(key(Math.floor(x/W),Math.floor(z/W)))||[]){let p=x-X2,q=z-Z,a=p*ez-q*ex,b=q*dx-p*dz;if(a>=-.001&&b>=-.001&&a+b<=1.001){let waterSeat=Y+a*dy+b*ey;waterSeat<g+1.21&&(y=max7(y,waterSeat))}}return y}}function branchPoint(t,u2,line2,{path:path2,groundY:groundY2,stream:stream2,bank},layer){let[z,d,w]=curve(t,line2),[zz,dd]=curve(clamp2(t+.012),line2),[za,da]=curve(clamp2(t-.012),line2),x=path2(z)+d,rx=path2(zz)+dd-path2(za)-da,rz=zz-za,size=hypot13(rx,rz)||1,s=layer===0?2.2:1,X2=x-u2*rz/size*w*s,Z=z+u2*rx/size*w*s,water=stream2(Z).h,Y=bank(X2,Z),g=groundY2(X2,Z),rad=1-max7(0,abs10(u2)-.14)**2,approach=smooth2(.65,.95,t),toe=smooth2(.86,1,t),floor2=mix7(Y+.02+.037*rad,water+.052+.19*(1-approach),approach)-.069*toe,height=layer===0?mix7(g-.03,floor2-.026,max7(0,1-abs10(u2)**1.28)):floor2+.013+.036*rad*(1-toe)+.005*sin13(t*TAU7*4.13+u2*3.9);return[X2,height,Z]}function submit(m,rows4,cols,sample2,kind,shade){let grid=[];for(let r=0;r<=rows4;r++){let row=[];for(let c=0;c<=cols;c++)row.push(sample2(r/rows4,c/cols*2-1));grid.push(row)}for(let r=0;r<=rows4;r++)for(let c=0;c<=cols;c++){let p=grid[r][c],a=grid[max7(0,r-1)][c],b=grid[min6(rows4,r+1)][c],d=grid[r][max7(0,c-1)],e=grid[r][min6(cols,c+1)],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u2=e[0]-d[0],v=e[1]-d[1],w=e[2]-d[2],nx=y*w-z*v,ny=z*u2-x*w,nz=x*v-y*u2,l=hypot13(nx,ny,nz)||1,sg=ny>=0?1:-1,id=m.point(p,[nx/l*sg,ny/l*sg,nz/l*sg],kind,shade(r/rows4,c/cols),c/cols*2-1,kind===kindFoam?r/rows4:(1-r/rows4)*5.6);r&&c&&(sg>0?m.cell(id-cols-2,id-1,id,id-cols-1):m.cell(id-cols-2,id-cols-1,id,id-1))}return grid}function packEntryRaincourse(m,base,span,env){if(base===0){env={...env,bank:exposedBank(m,env.groundY)};for(let line2 of axes){submit(m,N,C,(t,u2)=>branchPoint(t,u2,line2,env,0),kindBed,(t,u2)=>.59+.13*cos13(65*t+u2*2.4)),submit(m,N,C,(t,u2)=>branchPoint(t,u2,line2,env,1),kindFilm,()=>rainMark);for(let f4=0;f4<3;f4++){let a=.517+f4*.112,b=a+.203-f4*.035;submit(m,13,3,(t,u2)=>{let at=mix7(a,b,t),width=(.187+f4*.055)*sin13(PI9*t)+.02,q=branchPoint(at,(f4-1)*.43+u2*width+.06*sin13(t*9+f4),line2,env,1);return[q[0],q[1]+.006,q[2]]},kindFoam,(t,u2)=>.49+.32*sin13(PI9*t))}}}}var PI9=Math.PI;var{sin:sin14,cos:cos14,PI:PI10,hypot:hypot14,abs:abs11,max:max8,min:min7}=Math,TAU8=2*PI10,mix8=(a,b,t)=>a+(b-a)*t,lerp3=(a,b,t)=>a.map((x,i)=>mix8(x,b[i],t)),norm3=(x,y,z)=>{let d=hypot14(x,y,z)||1;return[x/d,y/d,z/d]},STEM=51,LEAF3=54,FERN=58,creekSpecimens=Object.freeze([[2.35,1.92,1.06,1,1.49],[3.46,2.66,.84,0,.51],[5.24,-1.8,.97,1,2.31],[7.88,2.03,1.03,1,.37],[9.66,2.53,.88,0,1.92],[12.22,2.28,1.18,1,3.34],[15.66,-1.84,1.05,1,3.2],[19.44,2.21,.95,0,1.17],[23.78,-1.77,.91,1,-.23],[27.24,2.14,1.02,1,3.19]].map(Object.freeze)),widthProfile=[.055,.62,1,.88,.48,.057];function lamina(m,start,tip2,width,bend2,shade,mat,seed2,allowed4){let a=tip2[0]-start[0],b=tip2[2]-start[2],h=hypot14(a,b)||1,tx=b/h,tz=-a/h,length=hypot14(a,tip2[1]-start[1],b);if(!allowed4(...start)||!allowed4(...tip2)||length<.02)return!1;let grid=[],detail=5,rev=Math.sin(seed2*7.5);for(let j=0;j<widthProfile.length;j++){let t=j/(widthProfile.length-1),c=lerp3(start,tip2,t),w=widthProfile[j]*width;c[1]+=sin14(t*PI10)*bend2;let row=[];for(let i=0;i<detail;i++){let f4=i/(detail-1)*2-1,xx=c[0]+f4*tx*w,zz=c[2]+f4*tz*w,yy=c[1]+width*(.37*(1-f4*f4)+.12*rev*f4)*sin14(t*PI10);if(!allowed4(xx,yy,zz))return!1;let tangent=(tip2[1]-start[1]+PI10*cos14(t*PI10)*bend2)/length,side2=sin14(t*PI10)*(.65*f4-.12*rev),n=norm3(-tangent*a/h+tx*side2,1,-tangent*b/h+tz*side2);row.push([[xx,yy,zz],n,shade*(.91+.18*t+.06*rev),i/(detail-1),t])}grid.push(row)}for(let j=0;j<grid.length;j++)for(let i=0;i<detail;i++){let[p,n,k,u2,v]=grid[j][i],id=m.point(p,n,mat,k,u2,v);i&&j&&m.cell(id-detail-1,id-detail,id,id-1)}return!0}function packCreekGarden(m,base,span,{path:path2,limit:limit3,groundY:groundY2,wetBank:wetBank2,random:random2}){if(!(base<0||base>span))for(let[z,d,k,kind,turn]of creekSpecimens){if(z<base||z>=base+span)continue;let x=path2(z)+d,g=groundY2(x,z),world=(s,a,h)=>[x+s*cos14(a),g+h,z+s*sin14(a)],allowed4=(xx,y,zz)=>{let dx=xx-path2(zz);return abs11(dx)>limit3(zz)+.38&&(!wetBank2(dx,zz,.05)||y>g+.19)&&y>groundY2(xx,zz)-.17};if(wetBank2(d,z,.065))continue;let R=random2(Math.floor(25371+z*19593)),tint=.66+.23*R();if(kind===0)for(let j=0;j<5;j++){let a=turn+j*TAU8/5+.19*(R()-.5),len=k*(.83+.33*R()),rise2=k*(.48+.19*R()),curve6=t=>world(len*(t*.83+.17*t*t),a+.16*sin14(t*2.1),-.075+rise2*sin14(PI10*.82*t)+.048*t),nodes=Array.from({length:10},(_,i)=>curve6(i/9));if(!nodes.slice(1).some(p=>!allowed4(...p))){m.tube(nodes,nodes.map((p,i)=>(1-i/10)*k*.013+.0023),STEM,5,tint,0,j*.52);for(let i=0;i<8;i++){let s=(i+1)/9,b=curve6(s),length=len*(.08+.23*sin14(PI10*s**.69))*(1-.25*s);for(let side2 of[-1,1]){let ang=a+side2*(1.05-.5*s)+.11*(R()-.5),tip2=[b[0]+cos14(ang)*length,b[1]+length*(.15+.15*R())-.076*s,b[2]+sin14(ang)*length];lamina(m,b,tip2,length*(.134+.065*R()),length*.1,tint+.095*R(),FERN,a+s,allowed4)}}}}else{let stem=[x,g-.087,z];for(let j=0;j<4;j++){let a=turn+j*2.38+.37*(R()-.5),len=k*(.36+.48*R()),rise2=k*(.81+.64*R()),P=[stem,world(len*.21,a,rise2*.46),world(len*.54,a+.24,rise2*.85),world(len,a+.18,rise2)];if(!P.slice(1).some(q=>!allowed4(...q))){m.tube(P,[.024*k,.024*k,.015*k,.005*k],STEM,6,tint,0,j*.57);for(let i=0;i<8;i++){let t=.25+.75*i/7,segment=Math.min(2,Math.floor(t*3)),b=lerp3(P[segment],P[segment+1],t*3-segment),phi=a+(i%2?1:-1)*(1.01+.69*R()),reach=k*(.15+.16*R()),q=[b[0]+cos14(phi)*reach*.18,b[1]+.017,b[2]+sin14(phi)*reach*.18],e=[b[0]+cos14(phi)*reach,b[1]+reach*(-.21+.47*R()),b[2]+sin14(phi)*reach];lamina(m,q,e,reach*(.225+.075*R()),reach*.12,tint+.13*R(),LEAF3,a+t,allowed4)&&m.tube([b,q],[.005*k,.003*k],STEM,5,tint,0,i*.49)}}}}}}var entryBankSites=Object.freeze([[4.67,1.9,.94,5.23,1],[10.55,1.7,.83,1.26,0],[17.72,1.92,1.11,4.73,1]].map(Object.freeze)),add2=(a,b)=>a.map((v,i)=>v+b[i]),sub5=(a,b)=>a.map((v,i)=>v-b[i]),scale=(p,a)=>p.map(x=>x*a),cross6=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],bankLeafProfile=[.025,.58,.95,1,.763,.481,.021];function bankBlade(m,start,tip2,w,curve6,tint,kind,phase2,allowed4){if(!allowed4(start)||!allowed4(tip2))return!1;let d=sub5(tip2,start),along2=norm3(...d),u2=norm3(d[2],0,-d[0]),P=[],N2=3,rows4=kind===FERN?5:7;for(let j=0;j<rows4;j++){let row=[],t=j/(rows4-1),s=sin14(PI10*t),at=lerp3(start,tip2,t),outline=kind===FERN?max8(.018,s**.7)*(1-.31*t):bankLeafProfile[j];at[1]+=curve6*s;for(let k=0;k<N2;k++){let f4=-1+2*k/(N2-1),edge=abs11(f4),widths=outline*(1+(kind===FERN?.11:.06)*sin14(t*24+phase2)*edge),p=add2(at,scale(u2,f4*w*widths)),fold=(1-f4*f4)*w*.36+f4*w*.23*sin14(phase2+4.28*t),shake=.083*w*sin14(t*20+phase2)*edge;if(p[1]+=(fold+shake)*s,!allowed4(p))return!1;row.push(p)}P.push(row)}for(let j=0;j<rows4;j++)for(let k=0;k<N2;k++){let q=P[j][k],a=sub5(P[j][Math.min(N2-1,k+1)],P[j][Math.max(0,k-1)]),b=sub5(P[Math.min(j+1,rows4-1)][k],P[Math.max(0,j-1)][k]),n=norm3(...cross6(b,a)),i=m.point(q,n,kind,tint*(.9+.18*j/(rows4-1)+.076*sin14(phase2+k*.35)),k/(N2-1),j/(rows4-1));j&&k&&m.cell(i-N2-1,i-N2,i,i-1)}return!0}function packEntryBankPlants(m,base,span,{path:path2,groundY:groundY2,limit:limit3,wetBank:wetBank2}){if(!(base>0||base+span<4.6))for(let[z,d,k,turn,broad]of entryBankSites){if(z<base||z>=base+span||wetBank2(d,z,.09))continue;let x=path2(z)+d,g=groundY2(x,z),S2=[x,g-.16,z],allowed4=([x2,y,z2])=>x2-path2(z2)>Math.max(1.09,limit3(z2)+.56)&&!wetBank2(x2-path2(z2),z2,.09)&&y>groundY2(x2,z2)-.09;for(let j=0;j<(broad?4:5);j++){let angle=turn+(broad?2.39:TAU8/5)*j,width=k*(.52+.19*sin14(1.72*j+z)),height=k*(.93+.32*cos14(j*.81+z)),arc=t=>{let swivel=angle+.31*sin14(t*2.49+j*.274),lift=broad?height*(1.96*t-1.09*t*t):height*(.96*sin14(t*PI10*.73)-.028*t),reach=width*(broad?t*t*.78+.22*t:t**1.19);return[x+reach*cos14(swivel),g-.11+lift,z+reach*sin14(swivel)]},stem=Array.from({length:9},(_,i)=>i===0?S2:arc(i/8));if(!stem.slice(2).some(p=>!allowed4(p))){m.tube(stem,stem.map((_,i)=>.003+.014*(1-i/9)),STEM,5,.69+.084*sin14(j*.63+z),0,j+z*.276);for(let q=2;q<8;q++){let t=(q+.03*sin14(j*5+q))/8,a=arc(t),shift6=(j+q)*2.318;for(let side2 of broad?[(q+j)%2?1:-1]:[-1,1]){let len=k*(broad?.17+.146*sin14(PI10*t):.063+.175*sin14(PI10*t**.71)),phi=angle+side2*(1.33-.54*t)+.21*sin14(shift6+.61*side2),lift=k*(broad?.115*sin14(shift6)+.073:-.044+sin14(shift6)*.042),tip2=add2(a,[len*cos14(phi),lift,len*sin14(phi)]),start=lerp3(a,tip2,broad?.14:.05),colour=(broad?.76:.73)+.15*sin14(shift6)+.056*cos14(2.9*q),w=len*(broad?.242+.031*sin14(shift6):.123+.015*cos14(shift6));bankBlade(m,start,tip2,w,len*.139,colour,broad?LEAF3:FERN,shift6,allowed4)&&m.tube([a,start],[.0045,.0028],STEM,4,.69,0,q*1.36+j)}}}}}}var{sin:sin15,cos:cos15,hypot:hypot15,PI:PI11}=Math,placements=[[.79,2.44,.73,.74],[3.12,2.97,.95,-.24],[5.42,2.19,.85,-.89],[7.01,2.91,1.09,.42],[10.76,2.33,.85,1.42],[14.62,2.92,1.05,-.21],[3.94,-10.77,1.57,1.24],[7.09,-10.54,1.38,.34],[9.63,-11.41,1.44,.63],[12.98,-12.19,1.22,.31],[17.1,-11.97,.89,-.33]],bankFerns=[[-7.42,-10.68,1.23,.72],[-4.26,-10.52,1.43,.58],[-2.15,-9.77,.93,.14],[1.82,-9.63,1.41,.99],[3.11,-9.88,.83,.35],[5.02,-10.67,1.31,.77],[6.86,-11.02,.74,.45],[8.15,-9.63,1.4,.12],[8.85,-10.51,.82,1.14],[11.38,-10.68,1.24,.8],[14.51,-9.96,.97,.65]],normal2=(x,y,z)=>{let m=hypot15(x,y,z)||1;return[x/m,y/m,z/m]};function arrivalGarden(m,base,span,{groundY:groundY2,wetBank:wetBank2,random:random2}){if(base!==0&&base!==-span)return;let R=random2(92853+(base<0?491:0)),Q=random2(60361);for(let[z0,d0,scale2,turn]of bankFerns)for(let j=0;j<3;j++){let z=z0+(Q()-.5)*.76,d=d0+(Q()-.5)*.58,x=path(z)+d;if(z<base||z>=base+span||wetBank2(d,z,.72))continue;let y=groundY2(x,z),normalY=1/hypot15(1,(groundY2(x+.19,z)-groundY2(x-.19,z))/.38,(groundY2(x,z+.19)-groundY2(x,z-.19))/.38);for(let i=0;i<=5;i++){let a=turn+i*1.047+(Q()-.5)*.49,len=scale2*(.32+.39*Q()),dx=cos15(a)*len,dz=sin15(a)*len;if(wetBank2(x+dx-path(z+dz),z+dz,.39))continue;let rise2=Math.min(.78,Math.max(.08,groundY2(x+dx,z+dz)-y+.23*scale2));m.spray([x,y-.012,z],a,len,len*(.36+.23*Q()),rise2,5,.67+.23*Q(),(.2+.15*normalY)*len)}}for(let[z,d,scale2,angle]of placements){if(z<base||z>=base+span||wetBank2(d,z,.79))continue;let x=path(z)+d,root=((xx,zz)=>[xx,groundY2(xx,zz),zz])(x,z),twig=(v,a,h)=>{let Z=z+sin15(a)*v,X2=x+cos15(a)*v;return[X2,groundY2(X2,Z)+h,Z]},shade=.69+.24*R();for(let branch=0;branch<3;branch++){let a=angle+branch*2.02+R()*.36,stem=[root[0],root[1]-.15,root[2]],knot=twig(scale2*.19,a,.28+scale2*.21),tip2=twig(scale2*(.39+.12*R()),a+.19*R(),scale2*(.52+.25*R()));if(!(wetBank2(knot[0]-path(knot[2]),knot[2],.25)||wetBank2(tip2[0]-path(tip2[2]),tip2[2],.25))){m.tube([stem,knot,tip2],[.033*scale2,.027*scale2,.006],42,6,shade,0,a);for(let j=0;j<7;j++){let t=(j+.9)/8,p=knot.map((v,i)=>v+(tip2[i]-v)*t),turn=a+(j%2===0?1:-1)*(.47+R()*.89),length=(.11+R()*.14)*scale2,head=[p[0]+cos15(turn)*length,p[1]+.085*R(),p[2]+sin15(turn)*length];if(Math.abs(head[0]-path(head[2]))<limit(head[2])+.64)continue;let w=length*(.233+.11*R()),cy=p[1]-w*.11,xx=(head[0]+p[0])*.5,zz=(head[2]+p[2])*.5,Y=(p[1]+head[1])*.5,e=normal2(-.14*cos15(turn),.94,-.18*sin15(turn)),a0=m.point([p[0],cy,p[2]],e,54,shade,.5,0),a1=m.point([xx-sin15(turn)*w,Y,zz+cos15(turn)*w],e,54,shade,0,.49),c0=m.point([xx,Y+w*.46,zz],e,54,shade,.5,.5),a2=m.point([xx+sin15(turn)*w,Y-w*.13,zz-cos15(turn)*w],e,54,shade,.99,.51),a3=m.point(head,e,54,shade,.56,1);m.tri(a0,c0,a1),m.tri(a0,a2,c0),m.tri(a1,c0,a3),m.tri(c0,a2,a3)}}}}}var min8=Math.min;function ravineTerrace(y,d,z,stream2){if(z<82||z>109||d<7.5)return y;let cutoff=stream2.x+stream2.width,e=d-cutoff;if(e<.29||e>8.6)return y;let weight=band(82,90,98,108,z)*smooth(.29,.84,e)*(1-smooth(6.55,8.55,e)),stagger=.2*Math.sin(z*.93)+.16*Math.cos(z*.517)-.082*Math.sin(d*1.2+z*1.7),q=e+stagger,lip=stream2.h+.63+1.78*smooth(.3,1.33,q)+.77*smooth(1.08,1.63,q),block=3.59*smooth(1.82,3.31,q)+2.33*smooth(3.41,4.63,q),crest=2.75*smooth(4.8,6.63,q)+1.33*smooth(6.43,7.45,q),floor2=lip+block+crest+.27*Math.sin(z*.82+d*.52)+.14*Math.sin(d*3.77-z*.63);return y+(min8(y,floor2)-y)*weight}function steepRoot(x,z,r,ground){if(z>150)return!1;let u2=Math.max(.31,r*1.21),left=ground(x-u2,z),right=ground(x+u2,z),down=ground(x,z-u2),up3=ground(x,z+u2);return Math.max(Math.abs(left-right),Math.abs(down-up3))>u2*2.16}var ravineGlazeGLSL=`
float gorgeGranite(vec3 p,float offset,vec3 N){
  float reach=smoothstep(82.,90.,p.z)*(1.-smoothstep(100.,109.,p.z));
  float lower=(1.-smoothstep(14.,22.,p.z))*smoothstep(7.2,9.4,-offset)*(1.-smoothstep(12.,16.9,-offset));
  float opposite=smoothstep(46.,53.,p.z)*(1.-smoothstep(63.,71.,p.z))*
    smoothstep(8.4,10.65,-offset)*(1.-smoothstep(15.,21.,-offset));
  return max(max(lower*.81,opposite*.94),reach*smoothstep(8.25,10.95,offset)*(1.-smoothstep(14.8,18.,offset)))
    *smoothstep(.16,.76,1.-N.y);
}
`;var{cos:cos16,sin:sin16,min:min9,max:max9,abs:abs12,hypot:hypot16,PI:PI12}=Math,rock=76,fern=5,leaf=6;var faces=[[-6.91,136.56,1.22,1.26,1.06,-.17],[-8.44,137.74,1.65,1.57,1.59,-.23],[-10.2,136.05,1.71,1.67,1.34,-.54],[-12.64,137.54,2.01,1.69,2.48,-.25],[-11.15,139.52,1.65,1.36,1.37,.33],[-14.37,139.15,1.88,1.91,2.62,-.24],[-16.78,139.47,2.21,2.25,1.28,-.44],[-12.11,141.91,1.57,1.63,1.24,.23],[5.82,127.23,.77,1.13,.51,-.14],[7.82,127.62,1.18,1.45,.77,.21],[4.76,129.39,.75,1.01,.38,.32],[6.77,129.81,1.14,1.22,.7,-.36],[5.56,131.85,1.24,1.26,.74,.57],[8.36,131.32,1.86,1.41,.83,.3],[10.9,130.31,2.15,1.84,1.25,.7],[12.7,132.14,1.36,1.36,.66,.4],[15.35,130,2.01,1.95,.97,.5]],rows=[[1.08,-.34,.01],[1.12,-.08,0],[1.049,.17,-.054],[.99,.35,-.034],[.925,.52,.074],[.792,.65,.138],[.69,.82,.196],[.444,.9,.265],[.22,.95,.282],[.0045,1,.3]],unit6=(x,y,z)=>{let l=hypot16(x,y,z)||1;return[x/l,y/l,z/l]},sub6=(a,b)=>a.map((v,i)=>v-b[i]),close=(D,Z,wet)=>abs12(D)>3.82&&Z>124&&Z<145&&!wet(D,Z,.55);function dressFordBank(m,base,span,{path:path2,groundY:groundY2,wetBank:wetBank2,random:random2}){if(base+span<127||base>143)return;let N2=18,length=rows.length;for(let[d,z,rx,rz,ry,turn]of faces){if(z<base||z>=base+span)continue;let R=random2(Math.round(z*1057+d*171)),c=cos16(turn),s=sin16(turn),side2=Math.sign(d),phase2=R()*PI12*2,radius=Array.from({length:N2},(_,i)=>1+.09*sin16(i*2*PI12/N2*3+phase2)+.13*(R()-.5)),grid=[],tubes=[];for(let j=0;j<length;j++){let[scale2,h,shear]=rows[j],row=[];for(let i=0;i<N2;i++){let theta=i/N2*PI12*2,C3=cos16(theta),S2=sin16(theta),k=radius[i]*scale2,u2=Math.sign(C3)*abs12(C3)**.7*rx*k+shear*rx*side2,v=Math.sign(S2)*abs12(S2)**.79*rz*k,Z=z+s*u2+c*v,D=d+c*u2-s*v,x=path2(Z)+D,y=groundY2(x,Z),flake=.061*ry*sin16(theta*4+phase2)+sin16(theta*2+phase2*.6)*ry*scale2*.069;row.push([x,j<=1?min9(y-.15,y+h*ry+flake):y+h*ry*.69+flake,Z])}grid.push(row)}if(!grid.every(row=>row.every(([x,,z2])=>close(x-path2(z2),z2,wetBank2))))continue;let offset=m.n;for(let j=0;j<length;j++)for(let i=0;i<N2;i++){let P=grid[j][i],dx=sub6(grid[j][(i+1)%N2],grid[j][(i+N2-1)%N2]),dy=sub6(grid[min9(j+1,length-1)][i],grid[max9(j-1,0)][i]),n=unit6(dy[1]*dx[2]-dy[2]*dx[1],dy[2]*dx[0]-dy[0]*dx[2],dy[0]*dx[1]-dy[1]*dx[0]),sh=.73+.16*R()+.072*sin16(i*1.4+j*.51+phase2),at=m.point(P,n,rock,sh,i/N2,j/(length-1)),q=offset+j*N2+(i+1)%N2;j&&m.cell(at-N2,q-N2,q,at),j>=4&&j<9&&n[1]>.38&&R()<.13&&tubes.push([P,n,.11+.12*R(),R()])}for(let[p,n,scale2,k]of tubes){let base2=[p[0]+.028*n[0],p[1]-.015,p[2]+.028*n[2]];if(m.tuft(base2,n,scale2,.59+.29*R(),Math.round(k*94711)),k>.67&&n[1]>.54)for(let j=0;j<3;j++){let a=phase2+j*2.4+k,span2=scale2*(1.41+R()*.94),x=base2[0]+span2*cos16(a),z2=base2[2]+span2*sin16(a);close(x-path2(z2),z2,wetBank2)&&m.spray(base2,a,span2,span2*.51,(.45+.3*R())*span2,j===1?leaf:fern,.65+.28*R(),span2*.25)}}}}var qs=Object.freeze([[143,152,185,209,.52],[236.8,252,309,344,.83],[341,356,394,409,.56]].map(Object.freeze));function treadAmount(z){return Math.max(...qs.map(([a,b,c,d,f4])=>f4*band(a,b,c,d,z)))}var f=n=>Number(n).toFixed(4),forestTreadGLSL=`
float treadAmount(float z){
  return max(${f(qs[0][4])}*smoothstep(${f(qs[0][0])},${f(qs[0][1])},z)*(1.-smoothstep(${f(qs[0][2])},${f(qs[0][3])},z)),
    max(${f(qs[1][4])}*smoothstep(${f(qs[1][0])},${f(qs[1][1])},z)*(1.-smoothstep(${f(qs[1][2])},${f(qs[1][3])},z)),
    ${f(qs[2][4])}*smoothstep(${f(qs[2][0])},${f(qs[2][1])},z)*(1.-smoothstep(${f(qs[2][2])},${f(qs[2][3])},z))));
}
float treadOffset(float d,float z){
  return treadAmount(z)*(.112*sin(z*.81)+.076*sin(2.72*z+d*.84));
}
`;function bend(points,t){let l=points.length-1,j=Math.min(l-1,Math.floor(l*t)),u2=l*t-j,a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(l,j+2)];return b.map((v,i)=>(2*v+(-a[i]+c[i])*u2+(2*a[i]-5*v+4*c[i]-d[i])*u2*u2+(-a[i]+3*v-3*c[i]+d[i])*u2*u2*u2)*.5)}function mossRootBands(points,radii,groundY2,phase2,compact=!1){let total=compact?points.length>=5?8:5:points.length>=5?18:10,h=compact?5:8,out=[];for(let i=0;i<=total;i++){let t=i/total,p=bend(points,t),a=bend(points,Math.max(0,t-.025)),b=bend(points,Math.min(1,t+.025)),j=Math.min(points.length-2,Math.floor(t*(points.length-1))),u2=t*(points.length-1)-j,r=radii[j]*(1-u2)+radii[j+1]*u2,run=Math.hypot(b[0]-a[0],b[2]-a[2])||1,vx=(b[2]-a[2])/run,vz=(a[0]-b[0])/run,w=r*(.99+.16*Math.sin(phase2+t*13.1))+.018,env=smooth(0,.142,t)*(1-smooth(.71,1,t)),above=Math.max(0,p[1]-groundY2(p[0],p[2])),loft=Math.min(.192,above*.48+r*(.99+.32*(1-t))+.019)*env,row=[];for(let k=0;k<=h;k++){let v=2*k/h-1,along2=v*w*(1+.12*Math.sin(v*6.1+t*17+phase2)),x=p[0]+along2*vx,z=p[2]+along2*vz,soil=groundY2(x,z),shape2=Math.pow(Math.max(0,1-Math.abs(v+.091*Math.sin(t*12+phase2)*(1-Math.abs(v)))),1.49),exposed=loft*shape2*(.93+.18*Math.cos(v*8+t*17+phase2));Math.abs(x-path(z))<limit(z)+.05&&(exposed=Math.min(exposed,.116,Math.max(0,floor(z)+.119-soil))),row.push([x,soil-.047+exposed,z])}out.push(row)}return out}function mossRoot(m,points,radii,shade,groundY2,phase2,compact=!1){let rows4=mossRootBands(points,radii,groundY2,phase2,compact),N2=rows4[0].length;for(let i=0;i<rows4.length;i++)for(let j=0;j<N2;j++){let p=rows4[i][j],l=rows4[i][Math.max(0,j-1)],r=rows4[i][Math.min(j+1,N2-1)],before=rows4[Math.max(i-1,0)][j],after=rows4[Math.min(i+1,rows4.length-1)][j],a=r.map((v2,k)=>v2-l[k]),b=after.map((v2,k)=>v2-before[k]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(Math.hypot(...n)||1)*(n[1]<0?-1:1),v=m.point(p,n.map(x=>x/d),31,shade*(.94+.083*Math.cos(j*.91+.37*i+phase2)),phase2+j/(N2-1)*.72,i*.113);j&&i&&m.cell(v-N2-1,v-N2,v,v-1)}return rows4}var compactCedarRib=(m,p,r,c,ground,phase2)=>mossRoot(m,p,r,c,ground,phase2,!0);function treadRoots(m,base,span,env,isWet){if(treadAmount(base+.01)+treadAmount(base+.5*span)+treadAmount(base+.99*span)<.01)return 0;let{groundY:groundY2,random:random2}=env,R=random2(632211+base*8803),cache=m.R,roots=0;m.R=R;let at=(d,z,lift)=>[path(z)+d,groundY2(path(z)+d,z)+lift,z];try{for(let z=base+.82+R();z<base+span-.6;z+=1.38+2.47*R()){let zone=treadAmount(z);if(zone<.21||z>156.8&&z<165.5||z>262.9&&z<274.2||R()<.26)continue;let s=R()>.48?1:-1,k=.37+.42*R(),off=.63+.65*R();if(isWet(s*off,z,.45)||isWet(s*2.14,z-.22,.46))continue;let hook=.23+.33*R(),anchor=at(s*(1.71+R()*.42),z-.36,-.16),joint=at(s*off,z+.1,-.047),tip2=z+.5*R()+.26,reach=zone>.66?.03+.38*R():.47+.32*R(),bedding2=z>275&&z<319,wood=(points,width,sides2,shade)=>{bedding2?mossRoot(m,points,width,shade,groundY2,R()*11):m.tube(points,width,31,sides2,shade)};wood([anchor,at(s*off*1.17,z-.16,-.052),joint,at(s*reach,z+.31,-.06),at(s*(reach*.61-.17),tip2,-.052)],[.15+.081*k,.12*k,.086*k,.034*k,.013],8,.72+.24*R()),R()>.33&&wood([joint,at(s*(off*.6+.25),z+hook,-.039),at(s*(off*.5+.22),z+hook+.36,-.052)],[.062*k,.035*k,.009],6,.68+.23*R());for(let j=0;j<2;j++){let d=s*(.49+.38*R()),zz=z+(.14+j*.25)*R()-.21,a=.039+R()**1.65*.093;isWet(d,zz,.21)||m.rock(at(d,zz,-a*.33),a,a*(.38+.48*R()),a*(.64+.56*R()),52,.62+.34*R(),6,0)}roots++}}finally{m.R=cache}return roots}function groundGroveRunner(points,widths,groundY2){let p=points.slice(0,2),w=widths.slice(0,2),last2=points.length-1,joins=p.slice();for(let j=1;j<last2;j++){let count=Math.max(3,Math.ceil(Math.hypot(points[j+1][0]-points[j][0],points[j+1][2]-points[j][2])/.15));for(let k=1;k<=count;k++){let u2=k/count,at=(j+u2)/last2,v=bend(points,at),radius=widths[j]*(1-u2)+widths[j+1]*u2,[x,,z]=v,soil=groundY2(x,z),d=Math.abs(x-path(z)),tuck=smooth(.79,1,at),burial=.038+.031*smooth(.78,1.18,d),run=Math.min(v[1],soil+radius*.43-burial-radius*tuck*1.84),blend2=smooth(.25,.47,at);v[1]=v[1]*(1-blend2)+run*blend2,d<Math.max(1.34,limit(z)+.11)&&(v[1]=Math.min(v[1],floor(z)+.11-radius*1.16)),p.push(v),w.push(radius)}joins.push(p.at(-1))}return{points:p,widths:w,joins}}function finishedGroveRunner(points,widths,groundY2){let r=groundGroveRunner(points,widths,groundY2);if(Math.hypot(points[0][0]-points.at(-1)[0],points[0][2]-points.at(-1)[2])<2.8)return r;let phase2=points[0][0]*.83+points[0][2]*1.19;for(let j=2;j<r.points.length-1;j++){let p=r.points[j],d=Math.abs(p[0]-path(p[2])),corridor=(1-smooth(.83,1.92,d))*smooth(1.8,4.7,j);if(corridor<.001)continue;let wav=.5+.5*Math.sin(j*.91+phase2),radius=r.widths[j]*(1-corridor*(.17+.19*wav));r.widths[j]=radius;let g=groundY2(p[0],p[2]),inset=.012+.012*wav,top=(radius*.73+.012)*(1-.21*wav),center=Math.min(p[1],g+top-radius-inset,floor(p[2])+.115-radius);p[1]=p[1]*(1-corridor)+center*corridor,d<limit(p[2])+.02&&(p[1]=Math.min(p[1],g+radius-.018,floor(p[2])+.115-radius))}return r}var{sin:sin17,cos:cos17,abs:abs13,min:min10,max:max10,hypot:hypot17}=Math,START=262.7,END=284.1,curve2=t=>t*t*(3-2*t),smooth3=(a,b,t)=>curve2(max10(0,min10(1,(t-a)/(b-a)))),pocket=(z,a,b,c,d)=>smooth3(a,b,z)*(1-smooth3(c,d,z)),firstPool=z=>pocket(z,266.1,268.4,270.05,272.5),secondPool=z=>pocket(z,273.5,275.8,277.95,280.22),seepActive=z=>z>=START&&z<=END;function seepBed(z){let q=(z-START)/(END-START),x=4.59+.55*sin17(z*.43+.84)+.23*cos17(z*.89)-.43*firstPool(z)-.2*secondPool(z)-.6*pocket(z,265.2,271.3,276.6,282.3),fade=smooth3(START,START+3,z)*(1-smooth3(END-2.6,END,z)),width=min10(x-2.58,.71+.18*sin17(z*.66+.2)+.17*cos17(z*.31)+.12*sin17(z*1.03)+.56*firstPool(z)+.48*secondPool(z))*(.34+.66*fade),level=21.12+1.49*q+.3*smooth3(270.04,271,z)+.26*smooth3(277.97,278.81,z)+.3*smooth3(279.93,280.81,z);return{x,width,fade,level}}var seepEddyStones=Object.freeze([[268.78,-.35,.29],[270.22,.37,.22],[276.38,-.46,.31],[278.06,.38,.26]].map(([z,across2,radius])=>{let{x,width,level}=seepBed(z),d=x+across2*width;return Object.freeze({x:path(z)+d,z,d,radius,level})}));function seepDepth(d,z){if(!seepActive(z))return 0;let{x,width,fade}=seepBed(z);return(1-smooth3(width*.42,width+.42,abs13(d-x)))*fade}function carveSeep(y,d,z){if(!seepActive(z))return y;let{x,width,fade,level}=seepBed(z),p=abs13(d-x);if(p>width+1.36||fade<.002)return y;let near2=(1-smooth3(width*.65,width+1.27,p))*fade,bath=.13*firstPool(z)+.16*secondPool(z),bed=min10(y,level-.186-.091*cos17(z*.31+d*1.7)-(.123+bath)*(1-smooth3(.08,width,p))),down=y+(bed-y)*near2,profile=1-.33*(d<x?firstPool(z)+secondPool(z):0),shoulder=smooth3(width*.53,width*1.03,p)*(1-smooth3(width*1.24,width+1.16,p))*fade*profile;return down+max10(0,level+.107+.092*sin17(z*.61+d*.3)-down)*shoulder}function rillPebble(m,[x,y,z],radius,stretch,height,yaw,shade,phase2,groundY2){let ends=[],ca=cos17(yaw),sa=sin17(yaw),tip2=m.point([x,y+height,z],[0,1,0],52,shade,.55,.68);for(let j=0;j<6;j++){let a=j/6*Math.PI*2,c=cos17(a),s=sin17(a),swell=1+.16*sin17(phase2+3.1*a)+.1*cos17(a*2-phase2),X2=radius*c*swell,Z=radius*stretch*s*swell,dx=ca*X2-sa*Z,dz=sa*X2+ca*Z,level=groundY2(x+dx,z+dz),edge=min10(level+.37*height,y+height*(.34+.14*sin17(phase2+a))),base=min10(edge-height*.31,level-.031),norm8=hypot17(c,1.05,s),g=m.point([x+dx,edge,z+dz],[(ca*c-sa*s)/norm8,1.05/norm8,(sa*c+ca*s)/norm8],52,shade,j/6,.35),h=m.point([x+dx*.77,base,z+dz*.77],[(ca*c-sa*s)*.86,.51,(sa*c+ca*s)*.86],52,shade*.89,j/6,.13);ends.push([g,h])}for(let j=0;j<6;j++){let[a,b]=ends[j],[c,d]=ends[(j+1)%6];m.tri(a,tip2,c),m.cell(a,c,d,b)}}function mossSeep(m,base,span,{path:path2,groundY:groundY2,random:random2}){let begin=max10(base,START),end=min10(base+span,END);if(end-begin<.01)return 0;let R=random2(578702+base*771),resolution=10,n=Math.ceil((end-begin)*9),pose=(z,s)=>{let{x,width,level}=seepBed(z),edge=abs13(s)**3,notch=.058*sin17(z*6.34+s*1.84)+.037*cos17(z*3.83-s*3.56)+.022*sin17(z*9.16+s*3.65),d=max10(2.56,x+s*width+edge*notch),pause=1-.67*(firstPool(z)+secondPool(z));return[path2(z)+d,level+pause*(.012*cos17(z*3.61+s*4.55)+.006*sin17(z*5.84+s*9.14)),z]},kept=0;for(let j=0;j<=n;j++){let z=begin+(end-begin)*j/n;for(let i=0;i<=resolution;i++){let u2=i/resolution*2-1,p=pose(z,u2),a=pose(z-.018,u2),b=pose(z+.018,u2),s=pose(z,u2-.018),t=pose(z,u2+.018),D=b.map((v2,k)=>v2-a[k]),Q=t.map((v2,k)=>v2-s[k]),N2=[D[2]*Q[1]-D[1]*Q[2],D[0]*Q[2]-D[2]*Q[0],D[1]*Q[0]-D[0]*Q[1]],length=hypot17(...N2)*(N2[1]<0?-1:1)||1;N2=N2.map(v2=>v2/length);let fade=seepBed(z).fade,g=groundY2(p[0],z);fade<.02&&(p[1]=min10(p[1],g-.07)),g<p[1]-.04&&fade>.25&&kept++;let v=m.point(p,N2,75,fade,u2,z*.57);j&&i&&m.cell(v-resolution-2,v-resolution-1,v,v-1)}}for(let z=begin+.42+R()*.7;z<end-.18;z+=.44+R()**.73*1.1){let{x,width,fade,level}=seepBed(z);if(fade<.45)continue;let side2=R()<.49?-1:1,d=x+side2*width*(.38+.66*R()),[xx,,zz]=pose(z,(d-x)/width),g=groundY2(xx,zz),w=.14+R()**.84*.51;if(g>level+.18||g<level-.75)continue;let height=(.52+R()*.48)*w,p=[xx,min10(level+.08,g+height*.51),zz];if(m.rock(p,w,height,w*(.67+R()*.59),26,.66+R()*.25,10,1.04,"rockbank"),z>268&&z<274.9&&R()>.34){let q=pose(z+.17,side2*.12),g0=groundY2(q[0],q[2]),s=.16+.22*R();q[1]=min10(g0+s*.38,level+.017),m.rock(q,s,s*(.68+.18*R()),s*(.61+R()*.43),26,.75+.17*R(),10,.94,"outcrop")}if(R()>.47)for(let j=0;j<7;j++){let t=z+(R()-.5)*.29,u2=(d-x)/width*(.23+.61*R()),a=.024+R()**1.95*.083,p2=pose(t,u2);p2[1]=min10(p2[1]-.105,groundY2(p2[0],p2[2])+a*.22),m.rock(p2,a,a*(.39+.37*R()),a*(.62+R()*.66),52,.67+R()*.34,6)}}for(let{x,z,radius,level}of seepEddyStones){if(z<begin||z>=end)continue;let g=groundY2(x,z),height=level-g+.114;height>.08&&height<.86&&m.rock([x,g-.035,z],radius,height,radius*.8,26,.79,9,0,"outcrop")}let small=random2(893471+base*2153);for(let[mid2,spread,skew]of[[268.9,1.53,-.17],[276.85,1.45,.26]])if(!(mid2<begin||mid2>=end))for(let j=0;j<94;j++){let z=mid2+(small()-.5)*2*spread,u2=skew+(small()-.5)*1.41,p=pose(z,u2),g=groundY2(p[0],p[2]),room=p[1]-g,r=(.023+small()**2*.089)*(1+.32*(1-abs13(u2)));room<r*.78+.048||room>.58||(p[1]=g-.023,rillPebble(m,p,r,.73+small()*.52,r*(.57+small()*.22),small()*Math.PI,.71+small()*.48,small()*Math.PI*2,groundY2))}return kept}var seepOpticsGLSL=`
float rillPause(float terrainZ){
  float first=smoothstep(266.1,268.4,terrainZ)*(1.-smoothstep(270.05,272.5,terrainZ));
  float second=smoothstep(273.5,275.8,terrainZ)*(1.-smoothstep(277.95,280.22,terrainZ));
  return max(first,second);
}
float rillVee(vec2 here,vec2 centre,float radius,float salt){
  vec2 q=here-centre;
  // The negative-z current leaves oblique ripple arms on both sides.
  float reach=-q.y;
  if(reach<-.2||reach>1.34)return 0.;
  float bank=abs(q.x-.15*reach);
  float path=radius*.66+.38*max(0.,reach);
  float pair=1.-smoothstep(.015,.113,abs(bank-path));
  float trim=smoothstep(.022,.16,reach)*(1.-smoothstep(.61,1.30,reach));
  vec2 trace=vec2(abs(q.x)*4.1,reach*2.97-time*.54+salt);
  float riffle=smoothstep(.49,.793,n(trace)+.19*n(trace*2.87+.05));
  return pair*trim*riffle;
}
float seepSplit(vec2 plane){
  float ribbon=0.;
  ${seepEddyStones.map(({x,z,radius},i)=>`ribbon=max(ribbon,rillVee(plane,vec2(${x.toFixed(6)},${z.toFixed(6)}),${radius.toFixed(3)},${(.15+.19*i).toFixed(3)}));`).join(`
`)}
  return ribbon;
}
float seepMovement(vec2 uv,float clear,float run){
  vec2 trace=vec2(uv.x*2.9+.17*sin(uv.y*2.3),uv.y*.88+time*.62);
  float flow=.58*n(trace)+.42*n(trace*vec2(2.12,1.12)+vec2(.052*time,.33*time));
  float lips=smoothstep(.50,.83,flow);
  return (.005+.042*lips+.34*run*lips)*clear*(1.-smoothstep(.48,.94,abs(uv.x)));
}
`;var kusugawaSegment=z=>z>=93&&z<116,soilBreak=z=>z>100.38&&z<101.76||z>107.88&&z<109.99||z>114.45&&z<115.2,stoneTreadAt=z=>kusugawaSegment(z)&&!soilBreak(z),unit7=(x,y,z)=>{let s=Math.hypot(x,y,z)||1;return[x/s,y/s,z/s]};var min11=Math.min;function generator(seed2){return()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0,seed2/2**32)}function slab(m,z,d,w,l,h,angle,R,{path:path2,floor:floor2,groundY:groundY2},edge=!1){let x0=path2(z)+d,y0=groundY2(x0,z),mx=R()-.5,mz=R()-.5,q=.66+R()*.24,phase2=(R()-.5)*.55,A2=Math.cos(angle),B=Math.sin(angle),n=8,points=Array.from({length:n},(_,i)=>{let a=phase2+i*Math.PI/4,x=w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.58*(.83+R()*.21),f4=l*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.61*(.81+R()*.26);return[x,f4,.009+.033*R()]}),lift=(x,zz,extra)=>edge?y0+h+extra:min11(floor2(zz)+.194,groundY2(x,zz)*.42+floor2(zz)*.58+h+extra),rockTint=.72+R()*.24,ind=[];for(let ring2=0;ring2<3;ring2++){let s=[.91,1,q][ring2],r=[];for(let i=0;i<n;i++){let[u2,v,k]=points[i],xx=x0+(u2*A2-v*B)*s,zz=z+(u2*B+v*A2)*s,skew=(u2*mx+v*mz)*.15+k,top=lift(xx,zz,skew),yy=ring2===0?min11(y0-.152,groundY2(xx,zz)-.133):ring2===1?min11(top-.065-.025*R(),groundY2(xx,zz)+(edge?.16:.085)):top,N2=ring2<2?unit7(u2/(w*w),ring2?.29:-.17,v/(l*l)):unit7(-.08*mx,.97,-.1*mz);r.push(m.point([xx,yy,zz],N2,edge?1:72,rockTint*(ring2===0?.66:ring2===1?.848:1),u2,v))}if(ind.push(r),ring2)for(let i=0;i<n;i++){let j=(i+1)%n,a=ind[ring2-1],b=ind[ring2];m.cell(a[i],b[i],b[j],a[j])}}let center=m.point([x0,lift(x0,z,.031),z],unit7(-.08*mx,.97,-.1*mz),edge?1:72,rockTint*1.012,0,0);for(let i=0;i<n;i++)m.tri(ind[2][(i+1)%n],ind[2][i],center)}function stoneWalk(m,base,span,terrain2){if(base+span<=92||base>=117.5)return;let{path:path2,groundY:groundY2,wetBank:wetBank2}=terrain2,R=generator(903431),stamp=(z,d,w,l,h,angle,edge=!1)=>{z<base||z>=base+span||wetBank2(d,z,.37)||wetBank2(d-w*.7,z+l*.5,.23)||wetBank2(d+w*.7,z-l*.5,.23)||edge&&(groundY2(path2(z)+d,z)>terrain2.floor(z)+.23||Math.abs(d)<1.03)||slab(m,z,d,w,l,h,angle,generator(17337003+Math.round(z*5387+d*782)),terrain2,edge)};for(let z=93.42;z<116.2;){let side2=Math.sin(.66*z+.7)>0?1:-1,bare=soilBreak(z),dz=.39+R()*.33,d0=.24*Math.sin(z*1.32)+side2*(.06+.03*R());if(!bare){let joint=side2*(.08+R()*.39)+d0,c=Math.min(.51,Math.max(-.51,joint)),stagger=side2*(.19+.29*R())+.1*Math.sin(z*2.14);for(let m2 of[-1,1]){let outside=m2*(.8+R()*.21),inner=c+m2*(.035+R()*.126),width=Math.abs(outside-inner)*(.36+R()*.092),d=(outside+inner)*.5+(R()-.5)*.15,r=R();(r>.14||m2<0&&z<99.7)&&stamp(z+m2*stagger*.5+(R()-.5)*.19,d,width,.19+R()*.24,.043+R()*.077,(R()-.5)*.68+m2*.17),r<.58&&stamp(z+m2*stagger*.39+.21,inner,.066+R()*.18,.069+R()*.121,.025+R()*.053,(R()-.5)*.96)}if(R()>.26){let d=side2*(1.09+R()*.23);stamp(z-.08,d,.31+R()*.19,.33+R()*.28,.136+R()*.125,(R()-.5)*.66,!0)}}for(let i=0;i<(bare?1:4);i++){let dz0=(R()-.5)*.48;stamp(z+dz0,side2*(.53+R()*.48),.031+R()*.066,.031+R()*.086,.016+R()*.029,R()*3.14)}z+=dz}}var STRIDE=10,namedTreesNear=z=>z>307&&z<421,namedTreesChunk=(i,span)=>i===Math.floor(356/span)||i===Math.floor(390/span),namedTreeSites=Object.freeze([[354.8,-4.11,.14,.88],[358.6,-3.52,.38,.9],[389.6,3.4,.032,.92]].map(Object.freeze));function placeNamedTree(pack,index,groundY2){let{vertices,indices}=pack[index],copy=new Float32Array(vertices),[Z,D,angle,scale2]=namedTreeSites[index],cx=path(Z)+D,origin=groundY2(cx,Z),c=Math.cos(angle),s=Math.sin(angle);for(let i=0;i<vertices.length;i+=STRIDE){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),zz=Z+(x*s+z*c)*scale2,xx=path(zz)+D+(x*c-z*s)*scale2,d=1-.89*Math.min(1,Math.max(0,y)*.47),yy=origin+(groundY2(xx,zz)-origin)*d+y*scale2-.079;copy.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:copy,indices}}function namedTreePlaque(m,z,d,label,groundY2){let x=path(z)+d,y=groundY2(x,z),S2=label===67?.71:.66;for(let q2 of[-1,1]){let xx=x+q2*S2*.36,ground=groundY2(xx,z+.059);m.box([xx,(y+.77+ground-.18)*.5,z+.059],.076,y+.77-ground+.18,.081,3,.78)}m.box([x,y+.765,z],S2,.29,.084,3,.86);let q=z-.047;m.rect([x-S2*.492,y+.626,q],[x+S2*.492,y+.628,q],[x+S2*.492,y+.903,q],[x-S2*.492,y+.907,q],label,.89)}function decodeNamedTrees(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>145e4||v.getUint32(0)!==1498108723||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("NamedTrees header");let data=[],p=8;for(let j=0;j<3;j++){if(p+8>v.byteLength)throw Error("NamedTrees mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>3e4||m<3||m>9e4||m%3||p+n*18+m*2>v.byteLength)throw Error("NamedTrees size");let vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9||xyz[1]<-1.26||xyz[1]>19.4||mag<1e4||![37,44,54,55,64,69].includes(kind))throw Error("NamedTrees vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("NamedTrees index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("NamedTrees extra bytes");return data}async function unpackNamedTrees(buffer){if(typeof DecompressionStream!="function"||buffer.byteLength<20||buffer.byteLength>74e4)throw Error("Compressed NamedTrees size");let h=new DataView(buffer),expected=h.getUint32(4,!0);if(h.getUint32(0)!==1498110515||expected<36||expected>145e4)throw Error("Compressed NamedTrees header");let raw=new Uint8Array(expected),reader=new Blob([new Uint8Array(buffer,8)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),offset=0;try{for(;;){let result=await reader.read();if(result.done)break;if(offset+result.value.length>expected)throw await reader.cancel(),Error("Compressed NamedTrees overflow");raw.set(result.value,offset),offset+=result.value.length}}finally{reader.releaseLock()}if(offset!==expected)throw Error("Compressed NamedTrees truncated");return decodeNamedTrees(raw.buffer)}async function loadNamedTrees(){try{if(typeof DecompressionStream!="function")return null;let r=await fetch(new URL("./flora/named-yakusugi.ykz?v=20261218.3",import.meta.url));return r.ok?await unpackNamedTrees(await r.arrayBuffer()):null}catch{return null}}var{sin:sin18,cos:cos18,abs:abs14,min:min12,max:max11,hypot:hypot18,PI:PI13}=Math,TAU9=Math.PI*2,layout=[[445.84,-3.5,1.28,2.3,.63,-.33],[458.4,3.8,1.42,2.38,1.22,.67],[462.4,4.33,1.56,2.71,.82,.56],[480.78,-3.09,1.19,2.36,1.22,-.36],[484.72,-3.82,1.26,2.85,.88,-.71],[498.4,3.46,1.21,2.24,1.16,.63],[501.78,4.24,1.53,2.58,1.38,.28],[511.68,-3.3,1.26,2.15,1.22,-.44],[515.7,-3.76,1.31,2.37,1.02,-.08],[525.99,3.11,1.2,2.28,.91,.45],[529.8,3.73,1.49,3.17,.79,.38],[536.79,-3.43,1.17,2.04,.54,.34]],scrambleRootSites=[[453.53,1.67,4.65,.197,-.39],[469.3,-1.59,4.31,.244,.36],[482.1,1.71,4.14,.232,.45],[493.2,-1.79,4.42,.203,.72],[508.6,1.49,3.53,.247,-.57],[523.1,-1.59,3.02,.202,.87],[531.3,1.61,3.14,.185,.41]],normalized=(a,b,c)=>{let d=hypot18(a,b,c)||1;return[a/d,b/d,c/d]},dir=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross7=(a,b)=>normalized(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);function scrambleRibs(m,base,span,{path:path2,floor:floor2,limit:limit3,groundY:groundY2,random:random2}){if(base+span<441||base>539)return;let R=random2(88973+Math.floor(base*113)),N2=23,profiles2=[[.92,-.31],[1,-.16],[1.02,-.04],[.947,.19],[.87,.32],[.63,.42],[.35,.49],[.014,.57]];for(let[z,d,rx,rz,up3,yaw]of layout){if(z<base||z>=base+span)continue;let x0=path2(z)+d,c=cos18(yaw),s=sin18(yaw),field=[],seat=groundY2(x0,z),weather=sin18(z*.327+yaw*3.1),sign=Math.sign(d);for(let j=0;j<profiles2.length;j++){let[r,y]=profiles2[j],t=j/(profiles2.length-1),row=[];for(let k=0;k<N2;k++){let a=k/N2*TAU9;if(z>535||z===515.7){let scar2=.14*sin18(a*3.3+z*.019)+.091*cos18(a*7+z*.047),x2=r*sin18(a)*rx*(1+scar2),Z2=r*cos18(a)*rz*(1+scar2),zz2=z+s*x2+c*Z2,xx2=x0+c*x2-s*Z2+.092*sin18(j*.86+a),D2=xx2-path2(zz2),pad3=limit3(zz2)+1,X2=abs14(D2)<pad3?path2(zz2)+sign*pad3:xx2,h2=groundY2(X2,zz2),Y2=h2+up3*y+(j<3?.065:.112)*cos18(a*4.6+j*.88);row.push([X2,j<2?min12(Y2,h2-.12+.028*j):Y2,zz2]);continue}let scar=.137*sin18(a*3+z*.019)+.083*cos18(a*6+z*.047),slab2=1+(sin18(a*2+z*.091+.78)*.132+cos18(a*4-weather*2)*.047)*(.44+.56*t)+scar,x=r*sin18(a)*rx*slab2,Z=r*cos18(a)*rz*(slab2+.067*sin18(a*2+1.1)),zz=z+s*x+c*Z+t*t*rz*(.12+.15*weather),xx=x0+c*x-s*Z+sign*t*t*rx*(.18+.08*weather),D=xx-path2(zz),pad2=limit3(zz)+1;abs14(D)<pad2&&(D=sign*pad2,xx=path2(zz)+D);let h=groundY2(xx,zz),lithology=up3*.184*(.7+.3*weather)*sin18(a*2+z*.218)*sin18(PI13*t),fold=up3*(.11*cos18(a*3.3+j*.7)+.04*sin18(a*8.4+j*.51))*(1-.62*t),lean=.13+.11*weather,Y=h+(seat-h)*max11(0,t-.34)*.61+up3*y*(1+lean)+lithology+fold;j<2&&(Y=min12(Y,h-.142+.029*j)),j===2&&(Y=min12(Y,h+.032+up3*.045)),row.push([xx,Y,zz])}field.push(row)}for(let j=0;j<profiles2.length;j++)for(let k=0;k<N2;k++){let p=field[j][k],a=dir(field[j][(k+1)%N2],field[j][(k+N2-1)%N2]),b=dir(field[min12(j+1,profiles2.length-1)][k],field[max11(0,j-1)][k]),n=cross7(a,b),uv=k/N2,v=m.point(p,n,35,.78+.19*sin18(k*.917+j*.43+z*.173),uv,j/(profiles2.length-1));if(j){let next=k===N2-1?v-k:v+1;m.cell(v-N2,next-N2,next,v)}if(j>=4&&j<=6&&n[1]>.36&&R()>.61){let w=.031+R()*.047,normal5=n;(field.tufts??=[]).push([[p[0]+.003*n[0],p[1]+.004*n[1],p[2]+.003*n[2]],normal5,w,.71+.18*R(),Math.round(R()*43525)])}}for(let t of field.tufts||[])m.tuft(...t)}for(let site of scrambleRootSites){let[z]=site;if(!(z<base||z>=base+span))for(let strip of buriedRoots(site,{path:path2,limit:limit3,groundY:groundY2,floor:floor2}))writeBuriedRoot(m,strip,z)}}var lanes=10,clamp3=(x,a,b)=>max11(a,min12(b,x)),envelope=(lo,hi,x)=>{let t=clamp3((x-lo)/(hi-lo),0,1);return t*t*(3-2*t)};function buriedRoots([z,d,l,root,tilt],{path:path2,limit:limit3,groundY:groundY2,floor:floor2=()=>1/0}){let sign=Math.sign(d),at=t=>{let zz=z+t*l*.74+sin18(t*2.41)*.78;return[path2(zz)+d*(1-t)-.82*sign*t+tilt*sin18(3.1*t),zz]};function layer(axis,count,radius,phase2){let rows4=[];for(let i=0;i<=count;i++){let t=i/count,p=axis(t),b=axis(min12(1,t+.019)),a=axis(max11(0,t-.019)),len=hypot18(b[0]-a[0],b[1]-a[1])||1,ux=(b[1]-a[1])/len,uz=(a[0]-b[0])/len,spread=radius*((1-t)**.82+.15)*(1+.16*sin18(phase2+t*21)),taper=envelope(0,.16,t)*(1-envelope(.78,1,t)),row=[];for(let j=0;j<=lanes;j++){let a2=j/lanes*TAU9,n=cos18(a2),h=sin18(a2),side2=n*spread*(1+.096*sin18(a2*5+t*11+phase2)),x=p[0]+ux*side2,zz=p[1]+uz*side2,y=groundY2(x,zz),top=(1+.096*cos18(t*16+a2*3+phase2)+.053*sin18(t*13-a2*7))*spread*.91*max11(0,h)*taper;abs14(x-path2(zz))<limit3(zz)+.105&&(top=min12(top,.072,max11(0,floor2(zz)+.105-y)));let lower=spread*.68*min12(0,h);row.push([x,y+top+lower-.024,zz])}rows4.push(row)}return rows4}let strips=[layer(at,22,root,z*.541)];for(let j=0;j<=1;j++){let anchor=.28+j*.306,a=at(anchor),fork=t=>[a[0]+sign*(.92+j*.165)*t+.097*sin18(t*2.8)*sign,a[1]+(j?.77:-.81)*t+sin18(t*1.5)*.157];strips.push(layer(fork,12,root*(j?.51:.62),z*.36+j))}return strips}function writeBuriedRoot(m,rows4,seed2){let width=lanes+1,last2=rows4.length-1;for(let i=0;i<rows4.length;i++)for(let k=0;k<=lanes;k++){let p=rows4[i][k],a=dir(rows4[i][(k+1)%lanes],rows4[i][(k+lanes-1)%lanes]),b=dir(rows4[min12(i+1,last2)][k],rows4[max11(0,i-1)][k]),n=cross7(a,b),u2=seed2*.07611+k/(width-1),v=m.point(p,n,31,.84+.095*cos18(seed2+.41*k+.43*i),u2,i*.16);i&&k&&m.cell(v-width-1,v-width,v,v-1)}}var{sin:sin19,cos:cos19,min:min13,max:max12,hypot:hypot19,abs:abs15}=Math,unit8=(x,y,z)=>{let d=hypot19(x,y,z)||1;return[x/d,y/d,z/d]},sub7=(a,b)=>a.map((x,i)=>x-b[i]),cross8=(a,b)=>unit8(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),GRANITE=10;function summitShoulder(m,{floor:floor2,groundY:groundY2,shelfTop,END:END3}){let H=floor2(END3),x0=4.18,z0=END3-1.46,rows4=[[1.14,-.86],[1.08,-.45],[1.04,-.2],[1.035,-.111],[1.01,-.015],[1,.063],[.92,.168],[.83,.275],[.64,.386],[.37,.441],[.1,.451],[.007,.454]],B=[];for(let j=0;j<rows4.length;j++){let[w,y]=rows4[j],out=[];for(let i=0;i<35;i++){let a=i*Math.PI*2/35,R=w*(1+.11*cos19(a*3+.8)+.045*sin19(a*7-j*.1)),X2=1.57*sin19(a)*R,Z=1.2*cos19(a)*R+.37*X2,inward=max12(0,-sin19(a)),x=x0+X2-.19*y-.245*max12(0,1-j/5)*inward,z=z0+Z,crown=H-.32+y+.095*X2-.154*Z+(w>.2?.064*sin19(a*5.2+1)*w:0)-.076*inward*max12(0,1-abs15(j-6)/5),footing2=Math.max(groundY2(x,z),shelfTop(x,z)),v=j===0?min13(crown,footing2-.22):j===1?min13(crown,footing2-.09):crown;out.push([x,v,z])}B.push(out)}let vertices=[];for(let j=0;j<rows4.length;j++)for(let i=0;i<35;i++){let a=B[j][(i+1)%35],b=B[j][(i+35-1)%35],z=B[min13(j+1,rows4.length-1)][i],lo=B[Math.max(0,j-1)][i],n=cross8(sub7(a,b),sub7(z,lo)),light2=j===3||j===4?.68:.84+.14*j/(rows4.length-1);vertices.push(m.point(B[j][i],n,GRANITE,light2,i/35,j/(rows4.length-1)))}for(let j=1;j<rows4.length;j++)for(let i=0;i<35;i++){let next=(i+1)%35,o=(j-1)*35,t=j*35,a=vertices[o+i],b=vertices[o+next],c=vertices[t+next],d=vertices[t+i];m.cell(a,b,c,d)}}var{sin:sin20,cos:cos20,hypot:hypot20,min:min14,max:max13}=Math,TAU10=2*Math.PI,LEAF4=54,TWIG=42,FIBRE=28,tip=(a,r,h,p)=>[p[0]+cos20(a)*r,p[1]+h,p[2]+sin20(a)*r],normal3=(x,y,z)=>{let d=hypot20(x,y,z)||1;return[x/d,y/d,z/d]},mix9=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);function blade(m,pos,a,length,width,tilt,cup,tone2){let dx=cos20(a),dz=sin20(a),n=normal3(-dx*tilt,1,-dz*tilt),rows4=[];for(let[t,shape2]of[[0,.006],[.24,.76],[.53,1],[.77,.72],[1,.006]]){let Y=pos[1]+length*(t*tilt+.19*sin20(Math.PI*t)-.07*t*t),q=[];for(let f4 of[-1,0,1]){let w=f4*width*shape2*(f4<0?.93:1);q.push(m.point([pos[0]+dx*length*t-dz*w,Y+cup*w-.31*Math.abs(w),pos[2]+dz*length*t+dx*w],normal3(n[0]-dz*f4*.24,n[1],n[2]+dx*f4*.24),LEAF4,tone2,.5+.5*f4,t))}rows4.push(q)}for(let i=0;i<rows4.length-1;i++)for(let j=0;j<2;j++){let a2=rows4[i][j],b=rows4[i+1][j],c=rows4[i+1][j+1],d=rows4[i][j+1];m.cell(a2,b,c,d)}}function summitHeath(m,{path:path2,groundY:groundY2,shelfTop,random:random2}){let R=random2(892361),patches=[[-3.18,543.04,.93],[-3.56,544.32,.79],[-2.92,545.88,.62],[3.58,542.75,.83],[2.93,544.61,1.03],[3.95,545.97,.81],[-3.64,547.18,1.15],[-3.76,549.13,.69],[-3.89,550.83,.73],[3.23,547.49,.76],[3.64,548.66,.62],[4.69,550.68,.76],[-4.61,552.51,.55],[-5.47,553.56,.67],[5.17,552.55,.58],[-5.87,554.71,.72],[-6.27,555.47,.52]];for(let[d,z,size]of patches){let x=path2(z)+d,g=groundY2(x,z),cap=shelfTop(x,z),y=max13(g,Math.min(g+.19,cap));if(!Number.isFinite(y)||y>groundY2(x-.48,z)+1.46&&y>groundY2(x+.48,z)+1.46)continue;let root=[x,y-.064,z],seed2=TAU10*R(),lean=.4+(R()-.5)*.72,count=4+Math.floor(R()*3);for(let j=0;j<count;j++){let a=seed2+2.399*j,spread=(.39+.33*R())*size,gap=(.25+.27*R())*size,joint=tip(a,.39*spread,.56*gap,root),end=tip(a+lean,.73*spread,.47*gap,joint),tone2=.69+.23*R(),thick=(.027+.016*R())*size;m.tube([root,joint,end],[thick,.63*thick,.11*thick],TWIG,5,tone2);for(let k=0;k<3;k++){let base=mix9(joint,end,k*.43+.12),angle=a+(k%2===0?1:-1)*(.37+R()*.44)+lean*.32,h=(.08+.2*R())*size,w=(.14+.17*R())*size,knot=tip(angle,w,h,base);m.tube([base,knot],[thick*.41,.0042],TWIG,4,tone2);for(let n=0;n<6;n++){let direc=angle+(n%2===0?1:-1)*(.72+R()*.48)*(n===5?.3:1),p=mix9(base,knot,.24+n*.147),L=(.1+.105*R())*size*(n===5?1.05:1);Math.abs(p[0]-path2(p[2]))<1.69||p[1]<groundY2(p[0],p[2])+.014||blade(m,p,direc,L,L*(.24+.071*R()),-.22+.76*R(),-.32+.64*R(),tone2*(.83+.18*R()))}}}for(let i=0;i<9;i++){let a=seed2+i*2.39,r=.12+.48*R(),xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r,yy=groundY2(xx,zz);if(Math.abs(yy-y)>.49||Math.abs(xx-path2(zz))<1.83)continue;let position=[xx,yy-.016,zz],w=(.025+R()*.032)*size,l=(.12+.21*R())*size,elbow=tip(a,.4*l,.82*l,position),end=tip(a,.67*l,.21*l,elbow),n=normal3(cos20(a),.69,sin20(a)),A2=m.point(tip(a+1.57,.51*w,0,position),n,FIBRE,.6,.18,0),B=m.point(tip(a-1.57,.48*w,0,position),n,FIBRE,.59,.82,0),C3=m.point(tip(a+1.57,.18*w,0,elbow),n,FIBRE,.69,.32,.57),D=m.point(tip(a-1.57,.16*w,0,elbow),n,FIBRE,.66,.68,.57),E=m.point(end,n,FIBRE,.75,.5,1);m.cell(A2,B,D,C3),m.tri(C3,D,E)}}}var{sin:sin21,cos:cos21,min:min15,abs:abs16}=Math;function rootedSaddle(m,{path:path2,floor:floor2,groundY:groundY2,limit:limit3,random:random2,cedar:cedar3,fern:fern3}){let x0=path2(416.08)+2.62,y0=groundY2(x0,416.08),R=random2(90331),root=[x0,y0-.13,416.08],previous=m.R;m.R=R;try{cedar3(m,root,.93,19.61,!0);let at=(x,z,dy=0)=>[x,groundY2(x,z)+dy,z];for(let[a,l,k]of[[2.51,4.54,.46],[3.25,4.68,.51],[3.92,4.79,.41],[4.86,3.02,.34],[.83,2.63,.37],[1.43,3.49,.44],[.14,2.79,.35],[5.54,3.19,.28]]){let roots=[[x0+.47*cos21(a),y0+.81,416.08+.48*sin21(a)]];for(let p=1;p<=14;p++){let t=p/14,w=a+.29*sin21(t*4.4)-.08*cos21(t*7.3),r=l*t,x=x0+r*cos21(w),z=416.08+r*sin21(w),bank=Math.abs(x-path2(z))>limit3(z)+.47,raise=(1-t)**2*(bank?.36:.006)-.057*t-.064;roots.push(at(x,z,raise))}let radii=roots.map(([x,y,z],p)=>Math.abs(x-path2(z))<limit3(z)+.21?min15(.064+.017*cos21(z),k*(1-p/roots.length)**1.18):k*(1-p/roots.length)**1.47*(.91+.11*cos21(p*.72+a)));m.tube(roots,radii,31,9,.88,0,1.27+a*1.17);for(let j=0;j<2;j++){let i=4+Math.round(R()*5),p=roots[i],angle=a+(j===0?.62:-.81)+.24*R(),size=.51+.99*R(),x1=p[0]+size*cos21(angle),z1=p[2]+size*sin21(angle),x2=p[0]+(size+.51)*cos21(angle+.24),z2=p[2]+(size+.51)*sin21(angle+.24);m.tube([p,at(x1,z1,-.041),at(x2,z2,-.11)],[.075,.044,.012],31,7,.88,0,.74+a)}}for(let j=0;j<28;j++){let a=R()*Math.PI*2,l=1.45+R()**1.8*2.2,z=416.08+l*sin21(a),x=x0+l*cos21(a),d=Math.abs(x-path2(z)),size=.06+R()**2*.28;d<limit3(z)+.41||(m.rock(at(x,z,-size*.28),size,size*.6,size*.83,1,.72+.2*R(),8,.47),j%3===2&&fern3(m,at(x+.12,z-.04,-.036),.28+.31*R()))}let sZ=416.08-1.28,sX=path2(sZ)+1.9,soil=groundY2(sX,sZ),front=sZ-.078;m.box([sX,soil+.21,sZ],.26,.49,.33,60,.88),m.tube([[sX,soil-.3,sZ],[sX-.032,soil+.56,sZ],[sX+.009,soil+1.25,sZ]],[.063,.058,.061],3,9,.87,0,3.48),m.box([sX,soil+1.055,sZ-.023],.62,.25,.101,3,.91),m.rect([sX-.3,soil+.937,front],[sX+.3,soil+.947,front],[sX+.3,soil+1.17,front],[sX-.3,soil+1.177,front],65,.95)}finally{m.R=previous}}function saddleSeatTimber(m,x,y,z,w,h,len,tint,skew,seed2){let ring2=(t,j)=>{let ix=w/2*(1-.074*abs16(t)**9),b=h/2,chamfer=.012+.004*sin21(j+seed2),center=x+skew*len*t*.49,wear=.007*(t*t-.28)+.004*sin21(j*.87+seed2);return[[-ix+chamfer,-b],[ix-chamfer,-b],[ix,-b+chamfer],[ix,b-chamfer],[ix-chamfer,b],[-ix+chamfer,b],[-ix,b-chamfer],[-ix,-b+chamfer]].map(([a,v],i)=>[center+a,y+v+wear,z+len*.5*t+(abs16(t)>.9?.013*sin21(i*.97+seed2):0)])},ribs=[-1,-.89,-.48,.05,.57,.91,1].map(ring2),facets=[.73,.77,.84,.97,1.05,.95,.81,.75];for(let j=1;j<ribs.length;j++)for(let k=0;k<8;k++){let a=ribs[j-1],b=ribs[j],n=(k+1)%8,l=tint*facets[k]*(1+.026*sin21(seed2+j*.63+k*.84));m.rect(a[k],a[n],b[n],b[k],3,l,.21,(b[k][2]-a[k][2])*.76)}for(let[side2,f4]of[[-1,ribs[0]],[1,ribs.at(-1)]])for(let[a,b,c,d]of[[0,1,2,7],[7,2,3,6],[6,3,4,5]]){let q=side2===1?[a,b,c,d]:[d,c,b,a];m.rect(...q.map(i=>f4[i]),3,tint*(.83+.02*c),.19,.12)}}function saddleRestDressing(m,{path:path2,floor:floor2,groundY:groundY2,limit:limit3,random:random2}){let R=random2(54017),at=(x2,z2,h=0)=>[x2,groundY2(x2,z2)+h,z2],slab2=414,seat=floor2(slab2)+.44;for(let side2 of[-1,1]){let d=side2*(side2<0?2.61:2.64),x2=path2(slab2)+d;for(let k=-1;k<=1;k++){let dx=x2+k*.174;saddleSeatTimber(m,dx,seat+(k===0?.008:-.012),slab2-.062*k,.161,.102,2.19-.075*abs16(k),.88+.07*R(),.013*k,side2*2.3+k*.77);for(let z2 of[slab2-.82,slab2+.79]){let y=seat+.047+(k===0?.008:-.012);m.box([dx,y,z2],.034,.023,.031,60,.7+.21*R())}}for(let zz of[slab2-.82,slab2+.79]){let contact=seat-.2;for(let a of[-.176,.176])for(let b of[-.135,.135])contact=min15(contact,groundY2(x2+a,zz+b)-.155);let cap=seat-.03;m.box([x2,(contact+cap)*.5,zz],.359,cap-contact,.244,3,.69+.056*R())}}let mids=[[.62,413.12,.51],[-.9,414.96,.59],[1.57,416.32,.73],[-1.25,417.15,.81],[1.84,418.37,.81],[-1.09,419.68,.59]],previous=m.R;m.R=R;try{for(let[d,z0,spread]of mids)for(let k=0;k<14;k++){let u2=R()*6.2831853,r=R()**.73*spread,z2=z0+r*sin21(u2),x2=path2(z2)+d+r*cos21(u2);if(abs16(x2-path2(z2))<limit3(z2)+.11)continue;let a=.021+.077*R()**1.75,p=at(x2,z2);if(k%3===0)m.rock(at(x2,z2,-a*.31),a,a*(.44+.24*R()),a*.83,52,.76+.23*R(),5);else{let yaw=R()*6.2831853,xy2=(t,w,h)=>at(x2+t*cos21(yaw)-w*sin21(yaw),z2+t*sin21(yaw)+w*cos21(yaw),h);m.rect(xy2(-a*.45,0,.004),xy2(0,a*.29,.008),xy2(a*.74,a*.02,.017+.078*a),xy2(a*.02,-a*.31,.006),57,.85+.17*R())}}}finally{m.R=previous}let z=420,x=path2(z)-1.86,top=floor2(z)+1.702,foot=floor2(z)-.13;for(let d of[-.075,.075])for(let t of[-.086,.086])foot=min15(foot,groundY2(x+d,z+t)-.145);m.box([x,(foot+top)*.5,z],.14,top-foot,.16,3,.86)}var STRIDE2=10,yakusugiNear=z=>z>112&&z<267,yakusugiChunk=(i,span)=>i===Math.floor(162/span)||i===Math.floor(244/span);function placeYakusugi(data,kind,groundY2){let{vertices,indices}=data[kind],copy=new Float32Array(vertices),z0=kind===0?162:244,d=kind===0?-.036:-3.26,theta=kind===0?0:.27,c=Math.cos(theta),s=Math.sin(theta),origin=groundY2(path(z0)+d,z0);for(let i=0;i<vertices.length;i+=STRIDE2){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),zz=z0+s*x+c*z,xx=path(zz)+d+c*x-s*z,drape=1-.96*Math.min(1,Math.max(0,y)/1.8),h=y*(kind===0?1.041:1)+(groundY2(xx,zz)-origin)*drape+origin-.044;copy.set([xx,h,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:copy,indices}}function decodeYakusugi(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>115e4||v.getUint32(0)!==1498108722||v.getUint16(4,!0)!==2||v.getUint16(6,!0)!==18)throw Error("Yakusugi header");let data=[],p=8;for(let j=0;j<2;j++){if(p+8>v.byteLength)throw Error("Yakusugi mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>3e4||m<3||m>9e4||m%3||p+n*18+m*2>v.byteLength)throw Error("Yakusugi size");let vertices=new Float32Array(n*STRIDE2),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9||xyz[1]<-1.26||xyz[1]>19.4||mag<1e4||![54,44,43,64].includes(kind))throw Error("Yakusugi vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE2)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Yakusugi index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Yakusugi extra bytes");return data}async function unpackYakusugi(buffer){if(typeof DecompressionStream!="function"||buffer.byteLength<20||buffer.byteLength>7e5)throw Error("Compressed Yakusugi size");let h=new DataView(buffer),expected=h.getUint32(4,!0);if(h.getUint32(0)!==1498110514||expected<36||expected>115e4)throw Error("Compressed Yakusugi header");let raw=new Uint8Array(expected),reader=new Blob([new Uint8Array(buffer,8)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),offset=0;try{for(;;){let result=await reader.read();if(result.done)break;if(offset+result.value.length>expected)throw await reader.cancel(),Error("Compressed Yakusugi overflow");raw.set(result.value,offset),offset+=result.value.length}}finally{reader.releaseLock()}if(offset!==expected)throw Error("Compressed Yakusugi truncated");return decodeYakusugi(raw.buffer)}async function loadYakusugi(){try{if(typeof DecompressionStream!="function")return null;let r=await fetch(new URL("./flora/yakusugi-history.ykz?v=20261220.1",import.meta.url));return r.ok?await unpackYakusugi(await r.arrayBuffer()):null}catch{return null}}function hutGeometry(m,{path:path2,floor:floor2,groundY:groundY2}){let x=path2(222.75)+6.2,base=floor2(222.75)-.055,center=(u2,h,v)=>[x+.5224*u2+.8527*v,base+h,222.75-.8527*u2+.5224*v],box=(U,H,V2,w,h,d,k,l=.9,pitch=0,soffit=k)=>{let P=(u2,y,v)=>center(U+u2,H+y+v*pitch,V2+v),l0=-w/2,r0=w/2,a=-d/2,b=d/2,t=h/2,f4=-h/2,q=[P(l0,f4,a),P(r0,f4,a),P(r0,f4,b),P(l0,f4,b)],o=[P(l0,t,a),P(r0,t,a),P(r0,t,b),P(l0,t,b)];m.rect(o[0],o[3],o[2],o[1],k,l),m.rect(q[0],q[1],q[2],q[3],soffit,l*(soffit===k?.69:.94));for(let i=0;i<4;i++){let w2=(i+1)%4;m.rect(q[w2],q[i],o[i],o[w2],k,l*(i===0?1:.92))}},slabTop=.17,lo=base-.28;for(let u2 of[-5.6*.54,0,5.6*.54])for(let v of[-4.32*.57,0,4.32*.57]){let t=center(u2,0,v);lo=Math.min(lo,groundY2(t[0],t[2])-.3)}let bottom=lo-base,thick=slabTop-bottom;box(0,bottom+thick*.5,0,5.6+.41,thick,4.32+.36,60,.83);let front=-4.32/2;box(.86,.36,front+.11,3.88,.38,.29,60,.814),box(-2.46,.36,front+.11,.64,.38,.29,60,.814),box(-5.6/2+.13,1.44,.08,.26,2.46,4.32-.15,61,.97),box(5.6/2-.13,1.44,.08,.26,2.46,4.32-.15,61,.98),box(0,1.44,4.32/2-.12,5.6,2.46,.24,61,.87);let wall=(u2,h,w,d)=>box(u2,h,front+.12,w,d,.25,61,1);wall(-2.55,1.58,.48,2.2),wall(-.65,1.58,.81,2.2),wall(2.5,1.58,.59,2.2),wall(.61,.61,3.31,.4),wall(.22,2.33,4.7,.54),box(-1.57,1.17,front+.133,1.03,2.03,.026,62,.36),box(-1.57,2.19,front+.019,1.16,.062,.267,22,.77);for(let u2 of[-2.126,-1.567,-1.037])box(u2,1.2,front+.014,.051,2.09,.185,22,.76);box(-1.3,1.13,front-.092,.034,.17,.039,22,.93);for(let[u2,w,h,y]of[[1.07,2.35,1.04,1.49]]){box(u2-w*.245,y,front+.106,w*.472,h-.051,.033,62,.55),box(u2+w*.245,y,front+.08,w*.472,h-.051,.033,62,.62);for(let t of[-.5,0,.5])box(u2+t*w,y,front-.008,.041,h+.087,.16,22,.84);for(let t of[-.5,.5])box(u2,y+t*h,front-.014,w+.047,.038,.181,22,.89);for(let t of[-.5,0,.5]){let rail=u2+t*w;box(rail,y,front-.094,t===0?.029:.037,h+.053,.015,81,.86),t&&box(rail-(t<0?-.021:.021),y,front-.086,.009,h+.035,.014,81,.7)}for(let t of[-.5,.5])box(u2,y+t*h,front-.097,w+.022,.029,.012,81,t>0?.78:.94);box(u2,y-h*.54,front-.042,w+.155,.07,.27,60,.96)}box(0,2.733,.032,5.6+.58,.147,4.32+.64,60,1.04,-.035,78),box(0,2.826,.019,5.6+.62,.047,4.32+.72,11,.78,-.035),box(-1.71,2.668,front-.432,2.43,.104,1.08,60,.96,.042,78),box(-1.71,2.732,front-.475,2.43,.028,1.14,11,.85,.042),box(2.53,1.13,-1.84,.047,2.79,.062,22,.78);let alcove=-2.68,alcoveV=front-.4;box(alcove,.315,alcoveV,.197,.39,.75,60,.86),box(alcove,2.126,alcoveV,.185,.89,.75,61,.95);for(let v of[-.318,-.106,.106,.318])box(alcove,1.075,alcoveV+v,.185,1.24,.1,61,.96);for(let h of[.599,.815,1.031,1.247,1.463,1.657])box(alcove,h,alcoveV,.182,.077,.63,61,.91);let line2=[center(.47,.292,front-.039),center(1.54,.278,front-.052),center(2.29,.272,front-.039)];m.tube(line2,[.025,.026,.026],22,7,.93,0,5.97);for(let u2 of[.59,1.37,2.19])box(u2,.29,front-.018,.047,.09,.085,22,.81);for(let[left,right,outer]of[[-2.62,-1.02,-2.9],[-1.02,.56,-2.79],[.56,2.58,-2.72]]){let inside=front+.018,mid2=(left+right)*.5,frontH=.057,backH=.081,u2=[left+.007,right-.007],frontLip=u2.map(x2=>center(x2,frontH,outer)),seam=u2.map(x2=>center(x2,backH,inside)),footing2=p=>[p[0],Math.min(p[1]-.18,groundY2(p[0],p[2])-.19),p[2]];m.rect(frontLip[0],seam[0],seam[1],frontLip[1],60,.94+.029*mid2),m.rect(frontLip[1],footing2(frontLip[1]),footing2(frontLip[0]),frontLip[0],60,.8),m.rect(frontLip[0],footing2(frontLip[0]),footing2(seam[0]),seam[0],60,.78),m.rect(seam[1],footing2(seam[1]),footing2(frontLip[1]),frontLip[1],60,.82)}box(-1.64,.116,front-.52,1.59,.19,.75,60,.96),box(-1.67,.025,front-.91,1.79,.19,.4,60,.9),box(.065,.125,front-.69,1.47,.105,.55,60,.91);for(let v of[-.172,-.058,.058,.172])box(.27,.418+v*.036,front-1.08+v,1.4,.059,.103,3,.89-v*v*.3);box(.27,.368,front-1.08,1.38,.093,.325,3,.77);for(let u2 of[-.19,.73]){let q=center(u2,0,front-1.074),low=Math.min(-.12,groundY2(q[0],q[2])-base-.13);box(u2,(.37+low)*.5,front-1.074,.083,.37-low,.232,3,.74)}box(-.49,1.92,front-.031,.49,.194,.032,63,.94);for(let j=0;j<71;j++){let u2=2.72*Math.sin(j*2.399963),v=front-.72-.66*(.5+.5*Math.cos(j*2.74)),q=center(u2,0,v),size=.019+.092*(.5+.5*Math.cos(j*239.42))**2.45;q[1]=groundY2(q[0],q[2])-size*.26,m.rock(q,size,size*.53,size*.86,20,.71+.14*Math.sin(j*8.4),5,0)}}var{sin:sin22,cos:cos22,abs:abs17,min:min16,max:max14,hypot:hypot21}=Math,STRIDE3=10,ROCK=1,RIVER=4,FALL=24,WET_STONE=26,FOAM=27,smooth4=(a,b,x)=>{let f4=min16(1,max14(0,(x-a)/(b-a)));return f4*f4*(3-2*f4)};function sheet(m,rows4,cols,kind,sample2){let points=[],w=cols+1;for(let k=0;k<=rows4;k++)for(let j=0;j<=cols;j++)points.push(sample2(k/rows4,2*j/cols-1));for(let k=0;k<=rows4;k++)for(let j=0;j<=cols;j++){let q=k*w+j,p=points[q],a=points[k?q-w:q],b=points[k<rows4?q+w:q],c=points[j?q-1:q],d=points[j<cols?q+1:q],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u2=d[0]-c[0],v=d[1]-c[1],s=d[2]-c[2],nx=y*s-z*v,ny=z*u2-x*s,nz=x*v-y*u2,length=hypot21(nx,ny,nz),id=m.point(p,length>1e-10?[nx/length,ny/length,nz/length]:[0,1,0],kind,p[3],p[4],p[5]);k&&j&&m.cell(id-w-1,id-w,id,id-1)}}function surfaceOf(m,start,end,kind){let bins=new Map,cell=.47,hash2=(x,z)=>x+4096*z,v=m.v,f4=m.f;for(let i=start;i<end;i+=3){let a=f4[i]*STRIDE3,b=f4[i+1]*STRIDE3,c=f4[i+2]*STRIDE3;if(kind!==void 0&&kind!==v[a+6])continue;let x=v[a],y=v[a+1],z=v[a+2],dx=v[b]-x,dz=v[b+2]-z,ex=v[c]-x,ez=v[c+2]-z,det=dx*ez-dz*ex;if(abs17(det)<1e-8)continue;let data=[x,y,z,ez/det,ex/det,dz/det,dx/det,v[b+1]-y,v[c+1]-y],x0=Math.floor(min16(x,v[b],v[c])/cell),x1=Math.floor(max14(x,v[b],v[c])/cell),z0=Math.floor(min16(z,v[b+2],v[c+2])/cell),z1=Math.floor(max14(z,v[b+2],v[c+2])/cell);for(let zz=z0;zz<=z1;zz++)for(let xx=x0;xx<=x1;xx++){let h=hash2(xx,zz);bins.has(h)||bins.set(h,[]),bins.get(h).push(data)}}return(x,z)=>{let bucket=bins.get(hash2(Math.floor(x/cell),Math.floor(z/cell))),height=-1/0;if(bucket)for(let[X2,Y,Z,ez,ex,dz,dx,dy,ey]of bucket){let p=x-X2,q=z-Z,a=p*ez-q*ex,b=q*dx-p*dz;a>=-1e-5&&b>=-1e-5&&a+b<=1.00001&&(height=max14(height,Y+a*dy+b*ey))}return height}}var flatJoin=(a,b,t)=>{let u2=min16(1,max14(0,(t-a)/(b-a)));return(b-a)*(u2*u2*u2*(1-.5*u2))+max14(0,t-b)},ramp=t=>10.08*(flatJoin(.119,.248,t)-flatJoin(.632,.836,t)),hiryuBend=t=>.25*sin22(8.7*t)-.18*sin22(17.2*t)+.29*smooth4(.73,1,t),hiryuWidth=t=>.76+.54*(1-smooth4(.09,.28,t))+.478*smooth4(.64,.83,t)-.63*smooth4(.89,1,t),hiryuLevel=(t,u2)=>{let a=t+.017*sin22(u2*2.5+t*8)+.017*u2*cos22(t*13),c=hiryuBend(t),s=u2-c,walls=smooth4(.4,.95,abs17(s))*smooth4(.11,.42,t)*(1-smooth4(.8,.98,t))*(s<0?.8+.37*sin22(t*12+.5):.66+.34*cos22(t*11+.58));return .36*t+ramp(a)+.24*smooth4(.777,.901,a)+walls+.019*sin22(t*62+u2*6.4)+.022*cos22(t*49-u2*9.4)};function buildHiryu(m,{path:path2,stream:stream2,groundY:groundY2,random:random2}){let riffle=random2(430126),toe=stream2(36.12).h-.36,level=(t,u2)=>toe+hiryuLevel(t,u2),position=(t,u2,y)=>[-1.52-9.32*t+.737*u2,y,36.12+10.3*t+.675*u2],bend2=hiryuBend,breadth=hiryuWidth;function lane(t,i,s){let w=breadth(t),c=bend2(t),split=1-smooth4(.17,.3,t)+.7*smooth4(.67,.82,t),middle=w*(.83-.5*min16(1,split)),small=.045+.115*split,bounds=i===0?[-w,-middle-small]:i===1?[-middle,middle]:[middle+small,w];return c+bounds[0]+(bounds[1]-bounds[0])*(.5+.5*s)}function apron(t,s){let bank=s>0?3.36+2.05*t:4.11+1.76*smooth4(.34,.83,t),u2=s*(bank+.27*sin22(17*t+s*2)+.19*cos22(29*t-s)),p=position(t,u2,0),z=p[2];p[0]=min16(p[0],path2(z)-1.48);let ground=groundY2(p[0],z)-.28,dry2=smooth4(-.14,.32,abs17(u2-bend2(t))-breadth(t)),grain=.18*sin22(4*u2+t*16)+.12*cos22(7*u2-t*31)+.09*sin22(13*u2+t*27),plunge=smooth4(.11,.24,t)*(1-smooth4(.76,.92,t)),shoulder=smooth4(.32,1.24,abs17(u2-bend2(t)))*(1-smooth4(2.8,4.3,abs17(u2))),top=level(t,u2)-.117+grain*.064+dry2*(.092+grain*.46)+shoulder*plunge*(1.13+.37*sin22(t*17+s)+.2*cos22(t*43+2*s))+(s<0?.81:.28)*smooth4(.35,.81,t)*(1-smooth4(.82,1,t))*dry2,a=s+.038*cos22(23*t)+.021*sin22(40*t+3*s),rim=s<0?.6*smooth4(.65,.993,abs17(s)):.42*smooth4(.41,.598,a)+.38*smooth4(.683,.788,a)+.13*smooth4(.83,.963,a),edge=smooth4(0,.062,t)*(1-smooth4(.917,1,t))*(abs17(s)<1?1-rim*dry2:0);return p[1]=top-(1-edge)*max14(0,top-ground),[...p,.78-dry2*.33+grain*.24,u2,t*12]}let apronStart=m.m;sheet(m,88,52,WET_STONE,apron);let apronEnd=m.m,rock2=surfaceOf(m,apronStart,apronEnd),R=m.R;for(let[k,d,r]of[[.17,-1.68,.88],[.23,1.77,.63],[.35,-1.98,.51],[.44,1.95,.66],[.51,-2.13,1.14],[.54,2.12,.47],[.71,1.85,1.07],[.76,-1.48,.82],[.86,1.66,1.3]]){let t=k+(R()-.5)*.035,u2=d+.15*(R()-.5),size=r*(.93+.15*R()),shoulder=abs17(d)>1,y=level(t,u2)-size*(.33+R()*.18);m.rock(position(t,u2,y),size*.93,size*.83,size*1.17,shoulder?ROCK:WET_STONE,.8+.24*R(),9,shoulder?.91:0,"outcrop")}for(let[k,u2,a,b,h]of[[.307,2.39,.92,.63,1.69],[.2,2.21,.6,.82,1.64],[.375,3.74,.66,.68,1.33],[.465,2.98,.72,.66,1.58],[.575,2.69,.59,.77,1.78],[.641,3.61,1.29,.91,1.71],[.8,2.8,1.33,1.14,3.06],[.91,2.13,1.41,1.15,3.72],[.269,-1.615,.46,.34,1.89],[.195,-.78,.72,.46,1.42],[.302,1.47,.64,.45,1.74],[.318,-1.65,.78,.63,2.36],[.36,3.04,.61,.32,1.42],[.739,3.4,.93,.95,2.39]]){let[x,,z]=position(k,u2,0),phase2=riffle()*6.28,wet=u2>2.5||abs17(u2)<.6;sheet(m,6,12,wet?WET_STONE:ROCK,(v,s)=>{let angle=s*Math.PI+phase2,j=sin22(angle*3)+.58*cos22(angle*5+phase2),w=(1+.093*j)*Math.pow(max14(0,cos22(v*Math.PI*.5)),.74),dx=a*w*cos22(angle),dz=b*w*sin22(angle)+dx*.31*sin22(phase2),y=h-.72*b*(1-sin22(v*Math.PI*.5))+.095*j*w+dx*.23*sin22(phase2)-.14*dz;return[x+dx,v===0?min16(y-.25,groundY2(x+dx,z+dz)-.29):y,z+dz,.31+(wet?.38:.63)*v,phase2,v]})}let streamStart=m.m,outcrops=surfaceOf(m,apronEnd,streamStart),bankWater=surfaceOf(m,0,apronStart,RIVER),curved=(q,limit3=.98)=>min16(limit3,max14(-limit3,q)),slope=(t,u2)=>(level(min16(1,t+.009),u2)-level(max14(0,t-.009),u2))/.018;function current(i,t,s){let a=lane(t,i,-1),b=lane(t,i,1),mid2=(a+b)*.5,velocity=smooth4(2.6,12.8,slope(t,mid2)),relief=.5-.5*cos22(35*t+i*1.7),main=i===1?1:0,cohesion=smooth4(.16,.27,t)*(1-smooth4(.66,.77,t)),spread=.55+.18*main+.14*cohesion*main-.079*velocity+.12*relief+.072*sin22(21*t+2*i)**2,lean=(.17-.11*cohesion)*sin22(15*t+i)+(.091-.056*cohesion)*sin22(40*t-i*3),u2=mid2+curved(lean+s*spread)*(b-a)*.5,p=position(t,u2,0),h=rock2(p[0],p[2]),wet=1-abs17(s)**1.8;return p[1]=(Number.isFinite(h)?h:level(t,u2)-.114)+.013+wet*(.021+velocity*(.04+.023*main))+wet*.004*sin22(t*119+i*6+s*5),p}sheet(m,122,10,FALL,(t,s)=>[...current(1,t,s),1,s,t*9.9+1.34]);for(let i of[0,2])for(let[a,b]of[[0,.22],[.728,.977]])sheet(m,42,6,FALL,(t,s)=>{let f4=a+(b-a)*t,d=sin22(Math.PI*t);return[...current(i,f4,s*(.22+.78*d)),.45+.45*d,s,f4*9.9+i*1.34]});let spillRows=56,spillPath=(i,v)=>[.3+.199*v+i*.169+.023*sin22(5*v+i*4)+.015*sin22(v*13+i*2),.89-.64*v+.019*sin22(12*v+i*2)],spillRoute=[0,1].map(i=>{let samples2=Array.from({length:spillRows+1},(_,k)=>{let v=k/spillRows,[t,u2]=spillPath(i,v),fade=smooth4(.12,.34,v)*(1-smooth4(.84,1,v)),goal=[0,0],best=1/0;for(let du of[-.048,0,.041,.08])for(let dt of[-.053,-.027,0,.022,.047]){let p=apron(t+fade*dt,u2+fade*du),h=rock2(p[0],p[2]),shadow=outcrops(p[0],p[2])-h,cost=1.12*smooth4(.006,.31,shadow)+4.37*abs17(dt)+2.43*abs17(du);cost<best&&(best=cost,goal=[dt*fade,du*fade])}return goal});for(let pass=0;pass<4;pass++)samples2=samples2.map((q,k)=>k&&k<spillRows?q.map((a,j)=>.46*a+.27*(samples2[k-1][j]+samples2[k+1][j])):q);return samples2});function spill(i,v,s){let k0=Math.floor(v*spillRows),frac=v*spillRows-k0,a=spillRoute[i][k0],b=spillRoute[i][min16(spillRows,k0+1)],[T,K]=spillPath(i,v),t=T+a[0]+frac*(b[0]-a[0])+s*(.038+.017*smooth4(.1,.91,v)+.009*cos22(11*v+i*3)),k=K+a[1]+frac*(b[1]-a[1]),p=apron(t,k),h=rock2(p[0],p[2]),wet=1-abs17(s)**1.55;return p[1]=(Number.isFinite(h)?h:p[1])+.012+wet*(.036+.028*cos22(v*13+i)**2),p.slice(0,3)}for(let i=0;i<2;i++)sheet(m,spillRows,7,FALL,(v,s)=>[...spill(i,v,s),1.21,s,v*4.8-i*.88]);let sheetWater=surfaceOf(m,streamStart,m.m,FALL);function film(x,z,intensity,s,v){let y=max14(sheetWater(x,z),bankWater(x,z));return Number.isFinite(y)?[x,y+.013,z,intensity,s,v]:[x,groundY2(x,z)-.015,z,0,s,v]}for(let i=0;i<2;i++){let at=.22;for(let k=4;k<=61;k++){let t=k*.009,[x2,y,z2]=spill(i,t,0),r=bankWater(x2,z2);if(Number.isFinite(r)&&y>r-.025&&outcrops(x2,z2)<y+.02){at=t;break}}let[x,,z]=spill(i,at,0),[xx,,zz]=spill(i,max14(.006,at-.062),0),speed=hypot21(xx-x,zz-z)||1,dx=(xx-x)/speed,dz=(zz-z)/speed;for(let j=0;j<7;j++){let phase2=riffle(),slip=(riffle()-.5)*.35,length=.23+.72*riffle(),curve6=(j-3)*(.04+.12*riffle()),width=.034+.064*riffle();sheet(m,10,3,FOAM,(v,s)=>{let t=.002+v*length,off=slip+curve6*v**.86+.035*sin22(7*v+phase2*9)+s*(width*(.29+.71*sin22(Math.PI*v)));return film(x+t*dx-off*dz,z+t*dz+off*dx,.74+.24*phase2,s,v)})}}for(let i=0;i<2;i++)for(let[head,travel,strength]of[[.57,.25,.89],[.73,.16,.78],[.3,.105,.95]])for(let j=0;j<3;j++){let phase2=riffle(),w=.09+.105*riffle(),side2=(j-1)*.44;sheet(m,12,3,FOAM,(v,s)=>{let q=head-travel*(.69+.31*phase2)*v,c=side2+.077*sin22(6.8*v+phase2*15),[x,,z]=spill(i,q,c+s*w*(.43+.57*sin22(Math.PI*v)));return film(x,z,strength,s,v)})}for(let[toe2,i]of[[.113,1],[.2,1],[.232,1],[.362,1],[.58,1],[.759,0],[.79,1],[.88,2]]){let u2=lane(toe2,i,0),at=toe2;for(let q=0;q<13;q++){let t=toe2+(q-5)*.007;if(slope(t,u2)>6+.6*i){at=t;break}}let n=2+(i===1);for(let j=0;j<n;j++){let w=.115+.163*riffle(),length=.028+.034*riffle(),side2=(j-(n-1)*.5)*.53,phase2=riffle(),lateral=.14+.12*riffle();sheet(m,10,3,FOAM,(v,s)=>{let t=at+.014-length*v,x=side2+.1*sin22(v*7.3+phase2*4)+lateral*side2*v+s*w*(.5+.5*sin22(Math.PI*v)),[x0,,z0]=current(i,t,x);return film(x0,z0,.71+.28*phase2,s,v)})}}}function catchment(x,d,z,terrain2,foot){if(d>-2.95||z<36.4||z>69.6)return terrain2;let X2=x+1.52,Z=z-36.12,t=(-9.32*X2+10.3*Z)/192.9524,cross13=.737*X2+.675*Z,profile=band(.47,.96,1.31,1.78,t)*(1-smooth(3.3,8.7,Math.abs(cross13+.76))),offPath=smooth(2.95,5.74,-d);if(profile===0||offPath===0)return terrain2;let lane=hiryuBend(Math.min(1,Math.max(0,t))),gutter=1-smooth(.55,1.69,Math.abs(cross13-lane)),floorRidge=foot+hiryuLevel(Math.min(1,Math.max(0,t)),cross13),cn=1/(1+((cross13+2.6)/3.74)**2),boulders=.35*Math.cos(.75*cross13+t*14.4)+.26*Math.sin(.385*x+z*.752),crest=foot+6.26+.95*cn+boulders,slip=floorRidge-.61+.62*smooth(.93,1.15,t),target=(1-gutter)*crest+gutter*Math.min(crest,slip);return terrain2+Math.max(0,target-terrain2)*profile*offPath}var{cos:cos23,sin:sin23,abs:abs18,hypot:hypot22}=Math,plus=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),vec=(a,h)=>[cos23(a),h,sin23(a)],cross9=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit9=a=>{let n=hypot22(...a)||1;return a.map(x=>x/n)};function addCedarShoot(m,origin,az,s,shade,seed2,{path:path2,floor:floor2,limit:limit3}){let handy=([x,y,z])=>y>floor2(z)+2.69||abs18(x-path2(z))>limit3(z)+.43;if(!handy(origin))return 0;let random2=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,center=t=>plus(origin,vec(az+t*t*.34,.145-.24*t),s*t*.36),first=[origin,center(.53),center(1)];if(!first.every(handy))return 0;m.tube(first,[.01*s,.007*s,.0025*s],2,4,shade*.82,0,az);let added=0;for(let i=0;i<5;i++){let p=center(.22+.159*i),a=az+(i%2?1:-1)*(.61+.32*random2())+.21*(i/4),length=s*(.104+.061*random2())*(1-.095*i),elbow=plus(p,vec(a,.13+.23*random2()),length*.52),tip2=plus(elbow,vec(a+.18,-.18),length*.48);if(![p,elbow,tip2].every(handy))continue;m.tube([p,elbow,tip2],[.0048*s,.0033*s,.0011*s],2,3,shade*.9,0,a);let phase2=random2()*6.283;for(let j=0;j<9;j++){let t=.08+j*.102,center2=t<.52?plus(p,plus(elbow,p,-1),t/.52):plus(elbow,plus(tip2,elbow,-1),(t-.52)/.48),spin=phase2+j*2.399,di=a+sin23(spin)*.96,reach=s*(.035+.041*random2())*(1-.48*t),wid=reach*(.061+.039*random2()),blade2=vec(di,cos23(spin)*.88+.09),side2=unit9(vec(di+1.570796,sin23(spin)*.48)),shoulder=plus(center2,blade2,reach*.48),point3=plus(center2,vec(di+.18,blade2[1]*.66+.16),reach),n=unit9(cross9(side2,blade2)),left=plus(shoulder,side2,-wid),right=plus(shoulder,side2,wid*.83),crest=plus(shoulder,n,wid*.47);if(![center2,left,right,crest,point3].every(handy))continue;let c=shade*(.73+.26*random2()+.13*t),v=m.n;m.point(center2,n,54,c*.79,.5,0),m.point(left,unit9(plus(n,side2,-.3)),54,c,0,.48),m.point(crest,n,54,c*1.05,.5,.48),m.point(right,unit9(plus(n,side2,.3)),54,c*.94,1,.48),m.point(point3,n,54,c*.98,.5,1),m.tri(v,v+1,v+2),m.tri(v,v+2,v+3),m.tri(v+1,v+4,v+2),m.tri(v+2,v+4,v+3),added++}}return added}var BARK=47,BUTTRESS=44,MOSS=45,NEEDLE=25,BROAD=40,ROCK2=1,{cos:cos24,sin:sin24,max:max15,min:min17,PI:PI14}=Math,TAU11=PI14*2,mix10=(a,b,t)=>a+(b-a)*t,shift2=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z],planar=(a,b,f4)=>a.map((n,i)=>mix10(n,b[i],f4)),situated=(p,angle,run,height=0)=>shift2(p,cos24(angle)*run,height,sin24(angle)*run),trees=[[265.7,-4.24,1.04,13.1,1.61,.8,[.17,1.02,3.42,5.24]],[276.5,6.11,.87,12.2,-1.41,1.3,[2.92,3.87,5.6]],[286,-5.88,1.52,16.1,2.58,-.67,[.39,1.61,2.29,5.68]],[292.1,4.69,1.29,13.8,-2.29,1.74,[3.63,2.4,5.48,1.63]],[302.9,-4.87,.95,14.4,1.62,2.05,[.07,1.43,4.89,3.16]],[315.8,5.18,1.14,14.9,-1.7,-1.94,[2.87,1.12,5.08,3.69]],[329,-6.43,1.23,16.8,2.58,2.35,[.51,5.42,1.19,3.84]]],shape=[[-1,-.05],[-.65,.25],[-.25,.72],[.05,1],[.34,.79],[.69,.31],[1,-.05]];function belowTrail(p,env){let{path:path2,floor:floor2,limit:limit3}=env,z=p[2];return Math.abs(p[0]-path2(z))<limit3(z)+.34&&(p[1]=min17(p[1],floor2(z)+.12)),p}function buttress(m,p,w,a,run,phase2,env,R){let{groundY:groundY2,path:path2,fern:fern3}=env,rows4=[],nr=8,tint=.66+.19*R();for(let j=0;j<=nr;j++){let t=j/nr,angle=a+phase2*t*.49+sin24(t*PI14)*.19,length=w*.3+run*t,center=situated(p,angle,length),cross13=angle+PI14/2,spread=w*(.54-.42*t)*(.88+.21*sin24(j*1.86+phase2)),height=w*(1.68*(1-t)**2.25+.09*sin24(t*PI14))*(.93+.09*cos24(j*1.87)),carved=sin24(t*9.5+phase2)*.065,row=shape.map(([u2,h],i)=>{let q=situated(center,cross13,spread*(u2+carved),0),fissure=.08*sin24(i*2.46+j*1.63+phase2)*w*(1-t)*sin24(i/6*PI14);return q[1]=groundY2(q[0],q[2])-.09+height*h+fissure,belowTrail(q,env)});rows4.push(row)}let ncol=shape.length;for(let j=0;j<=nr;j++){let t=j/nr;for(let i=0;i<ncol;i++){let side2=rows4[j][min17(i+1,ncol-1)],inner=rows4[j][max15(i-1,0)],along2=rows4[min17(j+1,nr)][i],before=rows4[max15(j-1,0)][i],[a2,b,c]=side2.map((v2,k2)=>v2-inner[k2]),[d,e,f4]=along2.map((v2,k2)=>v2-before[k2]),x=b*f4-c*e,y=c*d-a2*f4,z=a2*e-b*d,l=Math.hypot(x,y,z)||1,v=tint*(.88+.12*sin24(i*1.9+phase2))*(.81+.13*sin24(t*PI14)+.09*(i>1&&i<5)),k=m.point(rows4[j][i],[x/l,y/l,z/l],BUTTRESS,v,i/(ncol-1)*w,t*run);j&&i&&m.cell(k-ncol-1,k-ncol,k,k-1)}}for(let j=1;j<nr-1;j++){if(R()>.49)continue;let t=rows4[j][R()<.5?2:4];if(Math.abs(t[0]-path2(t[2]))<1.37||t[1]-groundY2(t[0],t[2])<.065)continue;let size=w*(.11+R()*.155)*(1-j/nr*.58);m.rock(shift2(t,0,-size*.11,0),size,size*.38,size*.84,MOSS,.72+.21*R(),7,0,"attached"),j===3&&R()<.5&&fern3(m,shift2(t,0,-.025,0),.29+R()*.27)}}function greenBough(m,axis,widths,start,length,a,rise2,R,env){let origin=axis[start],bend2=situated(origin,a+.35,length*.36,rise2*.37-.58),knot=situated(bend2,a-.2,length*.29,rise2*.44),tip2=situated(knot,a+.41,length*.35,rise2*.26-.67),r=widths[start]*.43;m.tube([origin,bend2,knot,tip2],[r,r*.66,r*.36,.028],BARK,11,.78+.19*R(),.34);for(let j=0;j<8;j++){let t=.25+R()*.72,c=t<.55?planar(bend2,knot,t/.55):planar(knot,tip2,(t-.55)/.45),w=(j%2?1:-1)*(.56+R()*1),ext=(.76+R()*1.86)*(1.04-t*.29),elbow=situated(c,a+w,ext*.55,.22+R()*.54),leaf2=situated(elbow,a+w*1.25,ext*.45,-.44+R()*.82);if(j%2===0&&(m.tube([c,elbow,leaf2],[r*.31,.058,.011],BARK,6,.74,0,R()*8),origin[2]>272&&origin[2]<313&&j%4===0)){let nearTip=planar(elbow,leaf2,.76),seed2=Math.trunc(4211*origin[2]+671*elbow[0]+901*j);addCedarShoot(m,nearTip,a+w*.97,.84+.29*Math.abs(sin24(seed2)),.86,seed2,env)}for(let f4=0;f4<4;f4++){let p=f4===0?elbow:f4<3?leaf2:planar(c,elbow,.67),len=.78+R()*1.34,h=(R()-.48)*len*.88,d=a+(f4-1.6)*1.28+w*.5,kind=(j+f4)%4===0?NEEDLE:BROAD;m.spray(p,d,len,len*(.54+R()*.49),h,kind,.79+.4*R(),len*.24)}}}function cedar(m,[z,d,w,height,lx,lz,angles],env){let{groundY:groundY2,path:path2,random:random2,fern:fern3}=env,x=path2(z)+d,p=[x,groundY2(x,z),z],R=random2(853143+Math.round(z*583)),axis=[shift2(p,0,-w*.68,0),shift2(p,-.12*w,.17*w,.12*w),shift2(p,lx*.14,2.1*w,lz*.17),shift2(p,lx*.32,height*.32,lz*.28),shift2(p,lx*.73,height*.57,lz*.53),shift2(p,lx*.9,height*.78,lz*.89),shift2(p,lx*1.23,height,lz*1.11)],widths=[1.09,1.06,.65,.52,.43,.23,.047].map(t=>t*w);m.tube(axis,widths,BARK,19,.81+.11*R(),.54,R()*12);let twist=R()*TAU11;for(let j=0;j<6;j++){let rad=twist+TAU11*j/6+R()*.39;buttress(m,p,w,rad,w*(1.21+R()*2.18),R()-.5,env,R)}for(let i=0;i<angles.length;i++){let a=angles[i],lightGap=z>297&&z<307&&i===0,start=i%3===2||lightGap?4:3,length=(i===0&&!lightGap?.49:.36)*height*(.8+R()*.24),rise2=(R()-.17)*3.61+(lightGap?2.48:i%3*.43);greenBough(m,axis,widths,start,length,a,rise2,R,env)}let left=angles[1],base=axis[2],middle=situated(axis[3],left,w*1.24,w*.36),upper=situated(axis[4],left,height*.26,height*.073),fork=situated(axis[5],left-.39,height*.33,height*.05);m.tube([base,middle,upper,fork],[w*.38,w*.31,w*.2,w*.033],BARK,11,.81,.52,R()*11);for(let j=0;j<12;j++){let t=.33+R()*.67,site=planar(middle,fork,t),origin=planar(upper,fork,t*.87),near2=planar(site,origin,.74),a=left+j*2.39,len=.78+R()*1.45;m.spray(near2,a,len,len*.83,(R()-.25)*1.4,j%4?BROAD:NEEDLE,.87+.33*R(),.29)}if(z>281&&z<293){let side2=z<290?1:-1,stem=shift2(p,.48*side2,.68*w,.79*w),branch=shift2(stem,.94*side2,.37+.24*R(),.46),low=shift2(branch,.69*side2,.14+.22*R(),.78);if(Math.abs(low[0]-path2(low[2]))>1.24){m.tube([stem,branch,low],[w*.08,.045,.009],BARK,6,.67,0,R()*10);for(let j=0;j<7;j++){let q=planar(branch,low,.09+j*.13);m.spray(q,.91*j+side2*.6,.39+R()*.76,.32+R()*.51,(R()-.3)*.7,BROAD,.78+.38*R(),.21)}}}for(let i=0;i<12;i++){let a=twist+i*2.3904,r=w*(.78+R()**.78*2.7),q=situated(p,a,r);if(!(Math.abs(q[0]-path2(q[2]))<1.52))if(q[1]=groundY2(q[0],q[2])-.025,i%3===0)fern3(m,q,.41+R()*.44);else{let k=.25+R()*.6,thickness=k*(.55+.38*R());m.rock(shift2(q,0,-thickness*.28,0),k,thickness,k*(.69+R()*.24),ROCK2,.69+.23*R(),8,.69);let green=k*(.31+.19*R());m.rock(shift2(q,0,thickness*.45,0),green,green*.36,green*.72,MOSS,.81,7,0,"attached")}}}var understory=[[271.2,1.91,.62],[275.9,-2.16,.76],[280.9,2.43,.85],[282.9,-2.48,.72],[284.9,2.4,.66],[288.2,-1.94,.56],[289.4,2.09,.72],[294.6,-2.49,.77],[300.9,3.05,.85],[303.7,-2.29,.61],[309.6,-2.35,.78],[314.1,2.31,.74],[322.2,-2.48,.63],[328.2,2.39,.57]];function foldedLeaf(m,p,a,len,width,rise2,bias,shade,env){let cast=(t,u2,lift)=>{let w=sin24(PI14*t)**.75*width*u2;return belowTrail(shift2(p,cos24(a)*len*t-sin24(a)*w,lift+bias*w,sin24(a)*len*t+cos24(a)*w),env)},views=[0,.3,.64,1];for(let i=0;i<views.length;i++){let t=views[i],arch=rise2*(.44*sin24(t*PI14)+t),slope=rise2*(1+.44*PI14*cos24(t*PI14))/len;for(let u2 of[-1,0,1]){let crest=arch+(1-Math.abs(u2))*.19*width*sin24(t*PI14),angle=slope+.44*(u2-bias),dir2=a+u2*.31,normal5=[-cos24(dir2)*angle,1,-sin24(dir2)*angle],n=Math.hypot(...normal5),q=m.point(cast(t,u2,crest),normal5.map(k=>k/n),49,shade*(1-.16*Math.abs(u2)),(u2+1)*.5,t);i&&u2!==-1&&m.cell(q-4,q-3,q,q-1)}}}function waxFern(m,[z,d,s],env){let{path:path2,groundY:groundY2,random:random2}=env,x=path2(z)+d,H=groundY2(x,z),root=[x,H-.062,z],R=random2(Math.round(97437+z*16245)),phase2=R()*TAU11,fronds=R()<.41?4:5;for(let j=0;j<fronds;j++){let a=phase2+j*2.399+.28*R(),len=s*(.5+R()*.88),rise2=(.26+R()*.66)*s,bend2=(R()-.23)*.74,turn=R()>.5?1:-1,axis=t=>{let q=situated(root,a+t*bend2,len*t,rise2*(.71*sin24(t*2.74)+t*.52));return belowTrail(q,env)};m.tube([root,axis(.21),axis(.47),axis(.72),axis(1)],[.024,.019,.013,.007,.002].map(t=>t*s),BARK,5,.68,0,R()*7);for(let i=0;i<6;i++){let t=.2+i*.12,stalk=axis(t);for(let side2 of[-1,1]){let w=(.075+.13*sin24(PI14*t))*(.81+.33*R())*s,at=shift2(stalk,0,.0015+(side2===turn?.003:0),0),angle=a+t*bend2+side2*(1.04-.44*t)+.16*(R()-.5);foldedLeaf(m,at,angle,w*(.87+.31*R()),w*(.115+.089*R()),w*(.35-.43*t+.32*(R()-.5)),(R()-.5)*.85,.89+.18*R(),env)}}foldedLeaf(m,axis(.87),a+bend2,len*.17,len*.023,len*.041,bend2*.42,1.02,env)}}function paintAncientGrove(m,base,env){if(base>329||base+24<265)return;let rng=m.R;try{m.R=env.random(180731+base*7027);for(let tree2 of trees)tree2[0]>=base&&tree2[0]<base+24&&cedar(m,tree2,env);if(!env.nativeFlora)for(let plant of understory)plant[0]>=base&&plant[0]<base+24&&waxFern(m,plant,env)}finally{m.R=rng}}var SHAPE_STRIDE=10,FLORA_SPAN=10,sites=[[27.17,2.34,4,.98,.48],[31.72,1.74,1,1.14,2.2],[33.96,-2.29,4,.83,-.71],[34.38,2.61,2,.92,1.16],[36.84,1.97,0,1.16,2.45],[38.27,2.09,3,.9,3.6],[40.75,-2.39,4,.82,1.21],[44.15,2.08,2,1.01,-.88],[125.92,2.34,0,1.01,2.23],[128.59,2.18,1,1.16,.75],[129.55,-1.78,2,1.1,1.88],[131.19,2.22,3,.81,-2.13],[132.77,-2.36,4,.85,-.92],[136.28,2.29,5,1.04,2.13],[138.33,1.87,1,1.19,1.48],[141.05,-2.47,4,.9,2.94],[269.81,2.18,0,.89,1.62],[272.42,-2.61,5,1.05,2.77],[275.92,-1.92,4,.91,.43],[280.65,1.59,1,1.12,3.41],[281.48,-1.53,4,1.06,.67],[282.87,-1.66,1,1.26,-.43],[283.78,-2.1,2,1.25,2.85],[284.81,1.78,2,1.4,.07],[285.08,-3.13,5,.83,-1.47,!0],[286.87,1.78,3,1.05,2.27],[288.11,-1.74,0,1.21,-.32],[289.78,1.56,1,1.03,-.45],[290.63,2.13,4,.79,-.86],[293.09,-2.09,5,1.01,1.74],[295.56,2.7,0,.9,2.08],[297.7,-1.48,2,1.14,.67],[299.27,1.91,1,1.05,1.43],[303.14,-2.34,2,.91,.93],[306.26,2.46,5,1.04,2.68],[309.54,-1.93,3,.87,1.05],[314.11,2.4,0,.9,0],[320.34,-2.4,5,.81,0],[327.23,2.14,4,.79,.72]],floraNear=z=>z>14&&z<62||z>108&&z<157||z>250&&z<341,reservesFlora=(d,z)=>sites.some(p=>!p[5]&&Math.abs(p[0]-z)<1.38&&Math.abs(p[1]-d)<1.3);function decodeFlora(buffer){if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<14e3||buffer.byteLength>62e4)throw Error("YLF1 bounds");let data=new DataView(buffer);if(data.getUint32(0)!==1498170929||data.getUint16(4,!0)!==18||data.getUint16(6,!0)!==12)throw Error("YLF1 header");let variants=[],at=8;for(let i=0;i<12;i++){if(at+8>data.byteLength||data.getUint8(at)!==Math.floor(i/2)||data.getUint8(at+1)!==i%2)throw Error("YLF1 order");let n=data.getUint16(at+2,!0),len=data.getUint32(at+4,!0);if(at+=8,n<40||n>14e3||len<90||len%3||len>3e4||at+n*18+len*2>data.byteLength)throw Error("YLF1 counts");let vertices=new Float32Array(n*SHAPE_STRIDE),indices=new Uint32Array(len),radius=0,minY=1/0,maxY=-1/0,leaves2=0;for(let j=0;j<n;j++,at+=18){let k=j*SHAPE_STRIDE,x=data.getInt16(at,!0)*.001,y=data.getInt16(at+2,!0)*.001,z=data.getInt16(at+4,!0)*.001,norm8=[data.getInt16(at+6,!0),data.getInt16(at+8,!0),data.getInt16(at+10,!0)],fine=Math.hypot(...norm8),kind=data.getUint8(at+16);if(kind!==50&&kind!==51||Math.hypot(x,z)>1.5||y<-.22||y>2.25||fine<28400||fine>37100)throw Error("YLF1 vertex limits");radius=Math.max(radius,Math.hypot(x,z)),minY=Math.min(minY,y),maxY=Math.max(maxY,y),kind===50&&leaves2++,vertices[k]=x,vertices[k+1]=y,vertices[k+2]=z,vertices[k+3]=norm8[0]/fine,vertices[k+4]=norm8[1]/fine,vertices[k+5]=norm8[2]/fine,vertices[k+6]=kind,vertices[k+7]=data.getUint8(at+17)*1.28/255,vertices[k+8]=data.getUint16(at+12,!0)/65535,vertices[k+9]=data.getUint16(at+14,!0)/65535}for(let j=0;j<len;j++,at+=2){let a=data.getUint16(at,!0);if(a>=n)throw Error("YLF1 index");indices[j]=a}if(leaves2<35||n-leaves2<8||minY>.017||maxY<.19)throw Error("YLF1 botanical profile");variants.push({vertices,indices,radius,minY,maxY})}if(at!==data.byteLength)throw Error("YLF1 trailing data");return variants}async function loadFlora(){try{let r=await fetch(new URL("./flora/understory.ylf?v=1",import.meta.url));if(r.ok)return decodeFlora(await r.arrayBuffer())}catch{}return null}function rockSurface(hero,x,z){if(!hero)return NaN;let v=hero.vertices,f4=hero.indices,highest=-1/0;for(let i=0;i<f4.length;i+=3){let a=f4[i]*10,b=f4[i+1]*10,c=f4[i+2]*10;if(v[a+6]===42)continue;let ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2],det=ux*vz-uz*vx;if(Math.abs(det)<1e-6)continue;let px=x-v[a],pz=z-v[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det;s>=0&&t>=0&&s+t<=1&&(highest=Math.max(highest,v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1])))}return highest}function placement(variants,{z,d,model,mult,phase:phase2,rock:rock2=!1,seat=null},coarse,ground,hero){let x0=path(z)+d,z0=z,g0=ground(x0,z0),g=seat??(rock2?rockSurface(hero,x0,z0):g0);if(!Number.isFinite(g)||rock2&&g<g0+.12)return null;let mesh=variants[2*model+(coarse?1:0)];if(!mesh)return null;let maxSlope=.81+.4*Math.abs(path(z+.4)-path(z-.4)),radius=Math.max(.27,mesh.radius),scale2=Math.min(mult,Math.max(.3,(Math.abs(d)-limit(z)-.26)/(radius*maxSlope))),base=g-(rock2?.038:.013);return{mesh,x0,z0,scale:scale2,phase:phase2,base,stem:base+mesh.minY*scale2,g}}function packPlants(points){let vertices=new Float32Array(points.reduce((n,p2)=>n+p2.mesh.vertices.length,0)),indices=new Uint32Array(points.reduce((n,p2)=>n+p2.mesh.indices.length,0)),anchors2=[],p=0,j=0;for(let{mesh,x0,z0,base,phase:phase2,scale:scale2,stem,g}of points){let c=Math.cos(phase2),s=Math.sin(phase2),v=mesh.vertices,node=p/10;anchors2.push({x:x0,z:z0,support:g,foot:stem});for(let i=0;i<v.length;i+=10){let xx=x0+(v[i]*c-v[i+2]*s)*scale2,zz=z0+(v[i]*s+v[i+2]*c)*scale2,yy=base+v[i+1]*scale2,side2=xx-path(zz),safe=limit(zz)+.225;vertices[p++]=Math.abs(side2)>safe?xx:path(zz)+Math.sign(x0-path(z0))*safe,vertices[p++]=yy,vertices[p++]=zz,vertices[p++]=v[i+3]*c-v[i+5]*s,vertices[p++]=v[i+4],vertices[p++]=v[i+3]*s+v[i+5]*c,vertices[p++]=v[i+6],vertices[p++]=v[i+7],vertices[p++]=v[i+8],vertices[p++]=v[i+9]}for(let t of mesh.indices)indices[j++]=node+t}return{vertices,indices,anchors:anchors2}}function packFloraTile(variants,id,coarse,ground,hero){let here=sites.filter(s=>Math.floor(s[0]/FLORA_SPAN)===id),points=[];for(let[z,d,model,mult,phase2,rock2]of here){let p=placement(variants,{z,d,model,mult,phase:phase2,rock:rock2},coarse,ground,hero);p&&points.push(p)}return packPlants(points)}var bedding=z=>z>21&&z<48||z>120&&z<148||z>264&&z<330;function packBeddedFlora(variants,[x,y,z],scale2,seed2,shrub,ground,seat=null){let d=x-path(z);if(!bedding(z)||Math.abs(d)>4.3||Math.abs(d)<1.17||Math.abs(y-(seat??ground(x,z)))>.16)return null;let dice=Math.abs(Math.sin(seed2+.171*x+z*.397)),model=shrub?2:dice<.3?4:dice<.64?0:1,p=placement(variants,{z,d,model,mult:Math.min(1.5,scale2*1.29),phase:seed2,seat},!0,ground);return p&&packPlants([p])}var{min:min18,max:max16,sin:sin25,cos:cos25,hypot:hypot23}=Math,smooth5=(a,b,v)=>{let t=min18(1,max16(0,(v-a)/(b-a)));return t*t*(3-2*t)},isRoundHiryuWetStone=(x,z)=>x>-2.52&&x<-2.23&&z>33.19&&z<33.32;function shapeHiryuCap(mesh,first,[cx,,cz],level,tall){let V2=mesh.v;for(let i=first*10;i<mesh.n*10;i+=10){let x=V2[i],y=V2[i+1],z=V2[i+2],dry2=y-level(x,z)-.063;if(dry2<=0)continue;let u2=x-cx,w=z-cz,influence=smooth5(0,tall?.22:.31,dry2),crown=.48+.52*sin25(u2*4.78+w*3.44+.74),shrink=tall?.074+.06*crown:.23+.104*crown;V2[i]=x+influence*(-u2*shrink+(tall?.083:.045)*min18(1,dry2*3.2)),V2[i+1]=y-dry2*influence*(tall?.6+.13*crown:.33+.29*crown),V2[i+2]=z+influence*(-w*shrink+.045*min18(1,dry2*3)*cos25(u2*4));let nx=V2[i+3]+.14*u2*influence,ny=V2[i+4]*(1+(tall?.43:.32)*influence),nz=V2[i+5]+.13*w*influence,l=hypot23(nx,ny,nz)||1;V2[i+3]=nx/l,V2[i+4]=ny/l,V2[i+5]=nz/l,V2[i+6]===26&&(V2[i+7]*=1-.22*influence),!tall&&V2[i+6]===1&&(V2[i+7]*=1+.08*influence)}}var{sin:sin26,cos:cos26,max:max17,min:min19,hypot:hypot24}=Math,heightCap=.158,topKind=29,endKind=80,sideKind=3,timberStations=Object.freeze([[157.51,-.13,1.35,.223,.14],[158,.1,1.46,.206,.17],[158.48,-.19,1.68,.253,.1],[158.91,.07,1.61,.182,-.14],[159.3,-.1,1.72,.23,-.11],[159.66,.15,1.54,.156,.05],[160.01,0,1.64,.212,.12],[160.35,-.12,1.74,.201,.19],[160.72,.14,1.66,.181,.07],[161.02,-.13,1.71,.217,-.12],[161.39,.039,1.39,.226,-.06],[161.76,-.09,1.61,.171,.05],[162.07,.043,1.55,.224,.1],[162.38,-.063,1.42,.187,-.15],[162.74,.01,1.34,.201,-.09],[163.12,-.15,1.31,.193,.07],[163.62,.01,1.46,.179,.06],[164.02,-.03,1.31,.165,-.08]].map(Object.freeze));function onKuguriTimber(z,x,path2){if(z<157.1||z>164.38)return!1;for(let[at,d,w,depth,a]of timberStations){let dz=z-at;if(Math.abs(dz)>.28)continue;let dx=x-path2(at)-d,c=cos26(a),s=sin26(a),u2=dx*c+dz*s,v=-dx*s+dz*c;if(Math.abs(u2)<w*.452&&Math.abs(v)<depth*.436)return!0}return!1}var protectsCedarFooting=z=>z>=158.68&&z<=163.15,subtract=(a,b)=>a.map((x,i)=>x-b[i]),norm4=(a,b)=>{let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],h=hypot24(...n)||1;return n.map(x=>x/h)};function rootedBoard(m,station,{path:path2,floor:floor2,groundY:groundY2}){let[z,d,width,depth,angle]=station,x=path2(z)+d,c=cos26(angle),s=sin26(angle),coarse=.5+.5*sin26(z*.791),ringValues=[[.81,-.139],[.97,-.105],[.99,-.038],[.85,0],[.79,.014],[-.72,.014],[-.92,-.017],[-1,-.052],[-.93,-.129]],segments=[-.5,-.422,-.217,.054,.26,.433,.5],rows4=[];for(let u2 of segments){let row=[],q=u2+.5,edge=.5+.5*sin26(u2*9.3+z*9.6),swell=.86+.24*edge;for(let k=0;k<ringValues.length;k++){let[r,v]=ringValues[k],cv=depth*.5*r*swell+.014*cos26(z*16+u2*15.7+r*6.8),Rz=z+u2*width*s+cv*c,X2=x+u2*width*c-cv*s,soil=groundY2(X2,Rz),edgeDrop=.082*(1-Math.pow(sin26(q*Math.PI),.37)),atop=min19(floor2(Rz)+heightCap,soil+.067+.024*sin26(u2*11.8+z*7.3)-edgeDrop),split=.01*sin26(u2*12.1+z*11.34+k*.58)*(1-.26*coarse),Y=atop+v+split;row.push([X2,Y,Rz])}rows4.push(row)}let N2=ringValues.length,plankShade=.79+.16*sin26(z*7.31);for(let i=1;i<rows4.length;i++)for(let j=0;j<N2;j++){let k=(j+1)%N2,a=rows4[i-1],b=rows4[i],A2=a[k],B=a[j],C3=b[j],D=b[k],n=norm4(subtract(B,A2),subtract(D,A2)),top=j>=3&&j<=5,shade=plankShade*(top?.98:.79),mark=(q,h,r)=>m.point(q,n,top?topKind:sideKind,shade,h,r);m.cell(mark(A2,segments[i-1]+.5,k/N2),mark(B,segments[i-1]+.5,j/N2),mark(C3,segments[i]+.5,j/N2),mark(D,segments[i]+.5,k/N2))}for(let i of[0,rows4.length-1]){let row=rows4[i],i0=i===0?-1:1,rev=i===0?row:[...row].reverse(),p=row.reduce((t,q)=>t.map((a,j)=>a+q[j]/N2),[0,0,0]),N0=[i0*c,0,i0*s],uv=q=>[.5+((q[2]-p[2])*c-(q[0]-p[0])*s)/depth,min19(1,max17(0,.5+(q[1]-p[1])/.16))],m0=m.point(p,N0,endKind,plankShade*.91,.5,.5);for(let k=0;k<N2;k++){let A2=rev[k],B=rev[(k+1)%N2];m.tri(m0,m.point(A2,N0,endKind,plankShade*.87,...uv(A2)),m.point(B,N0,endKind,plankShade*.87,...uv(B)))}}}function packKuguriTimbers(m,base,span,env){if(base+span<157||base>166)return;for(let s of timberStations)s[0]>=base&&s[0]<base+span&&rootedBoard(m,s,env);let{path:path2,groundY:groundY2}=env;for(let[z,d,r,a]of[[157.68,-.74,.36,-.1],[159.7,1.02,.26,.34],[161.63,-1.17,.3,-.63],[162.9,.97,.36,.68],[164.32,-.7,.29,.82]]){if(z<base||z>=base+span)continue;let x=path2(z)+d,R=t=>[x+t*cos26(a),0,z+t*sin26(a)],P=[-.55,-.2,.17,.56].map(t=>{let q=R(t*r*2.6);return q[1]=groundY2(q[0],q[2])-.087+.013*sin26(t*5.3),q});m.tube(P,[.09,.1,.074,.008],sideKind,7,.76,0,z*.41)}}var{sin:sin27,cos:cos27,min:min20,max:max18,hypot:hypot25}=Math,range=x=>min20(1,max18(0,x)),subtract2=(a,b)=>a.map((v,i)=>v-b[i]),normal4=(a,b)=>{let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],s=hypot25(...n)||1;return n.map(v=>v/s)},boardwalkAt=z=>z>=-5&&z<17||z>=55&&z<=89;function plank(m,{x,y,z,w,d,shade,bend:bend2,span}){let run=[-.5,-.33,.01,.295,.5],high=u2=>y+.004*sin27(z*28.11)+(.5+u2)*bend2+.007*cos27(u2*5.1+z*8.8),J=(u2,q)=>.005*sin27(z*17.1+u2*13.8+q*7)+.003*cos27(z*31.4+u2*8.4-q*9),rings2=run.map((u2,k)=>{let X2=x+u2*w,Z=z+.014*sin27(z*9.5)*u2,H=high(u2),edge=k===0||k===4,a=Z-d*.5+J(u2,-1),c=Z+d*.5+J(u2,1),p=(dy,q)=>[X2,H+dy,q];return[p(-.11,a+.008),p(-.11,c-.008),p(-.086,c),p(-.013,c),p(0,c-.013-(edge?.005:0)),p(0,a+.013+(edge?.006:0)),p(-.013,a),p(-.086,a)]});for(let i=1;i<rings2.length;i++)for(let j=0;j<8;j++){let k=(j+1)%8,a=rings2[i-1],b2=rings2[i],A2=a[k],B=a[j],C3=b2[j],D=b2[k],n=normal4(subtract2(B,A2),subtract2(D,A2)),ink=shade*[.62,.68,.79,.92,1,.87,.73,.65][j],v=[A2,B,C3,D].map(p=>m.point(p,n,29,ink,range(.5+(p[0]-x)/w),range(.5+(p[2]-z)/d)));m.cell(...v)}for(let i of[0,rings2.length-1]){let ring2=rings2[i],cap=i===0?ring2:[...ring2].reverse(),middle=[cap[0][0],(cap[0][1]+cap[4][1])*.5,z],h=high(run[i]),n=[i===0?-1:1,0,0],lo=min20(...cap.map(p=>p[2])),hi=max18(...cap.map(p=>p[2])),mark=p=>m.point(p,n,80,shade*.81,range((p[2]-lo)/(hi-lo)),range((p[1]-h+.11)/.11));for(let k=0;k<cap.length;k++){let a=cap[k],b2=cap[(k+1)%cap.length];m.tri(mark(middle),mark(a),mark(b2))}}if(Math.round((z+2)*4)%3===0)for(let v of[-1,1]){let u2=v*(span?.42:.4),xx=x+u2*w+.011*sin27(z*21+v),zz=z+.043*sin27(z*13.9+v*4);m.box([xx,high(u2)-.001,zz],.025,.009,.021,22,.6+.12*sin27(z*17.11))}}function approachZ(z){return z>=50&&z<55||z>89&&z<95}var{abs:abs19,pow,max:max19,min:min21,hypot:hypot26,sin:sin28,cos:cos28}=Math;var clamp4=(x,a,b)=>min21(b,max19(a,x)),unit10=(x,y,z)=>{let h=hypot26(x,y,z)||1;return[x/h,y/h,z/h]};function curve3(points,t){let u2=clamp4(t,0,1)*(points.length-1),i=Math.min(points.length-2,Math.floor(u2)),a=u2-i,A2=points[max19(0,i-1)],B=points[i],C3=points[i+1],D=points[min21(points.length-1,i+2)];return B.map((v,k)=>.5*(2*v+(-A2[k]+C3[k])*a+(2*A2[k]-5*v+4*C3[k]-D[k])*a*a+(-A2[k]+3*v-3*C3[k]+D[k])*a*a*a))}function ridgeCedarRib(points,radius,{path:path2,limit:limit3,groundY:groundY2}){let result=[],seed2=points[0][0]*6.23+points[0][2]*.71;for(let i=0;i<=24;i++){let t=i/24,p=curve3(points,t),a=curve3(points,t-.022),b=curve3(points,t+.022),T=unit10(b[0]-a[0],0,b[2]-a[2]),crownSoil=groundY2(p[0],p[2]),rise2=max19(0,p[1]-crownSoil),width0=radius*(.47*(1-t)**.86+.052)*(1+.09*sin28(t*14+seed2)),fade=clamp4((1-t)/.24,0,1),top=min21(rise2+.25*radius*(1-t),radius*(2.27*pow(1-t,2.6)+.1))*fade,line2=[];for(let k=0;k<=10;k++){let u2=2*k/10-1,v=u2*width0*(1+.09*cos28(seed2+t*7.1+u2*5.2)),z=p[2]-T[0]*v,center=path2(z),edge=limit3(z)+.246,raw=p[0]+T[2]*v,x=abs19(raw-center)<edge?center+edge*(p[0]>path2(p[2])?1:-1):raw,soil=groundY2(x,z),relief=pow(max19(0,1-abs19(u2+.084*sin28(t*7.1+seed2)*(1-abs19(u2)))),1.13+.49*t),d=abs19(x-path2(z))-limit3(z),space=clamp4((d-.246)/.22,0,1),grain=.94+.077*sin28(u2*14.9+seed2)+.033*cos28(t*46+u2*14);line2.push([x,soil-.062+top*relief*space*grain,z])}result.push(line2)}return result}function packRidgeCedarRoot(m,points,radius,env,shade){let rows4=ridgeCedarRib(points,radius,env),last2=rows4.length-1,L=rows4[0].length;for(let i=0;i<rows4.length;i++)for(let j=0;j<L;j++){let p=rows4[i][j],a=rows4[i][min21(L-1,j+1)],b=rows4[i][max19(0,j-1)],c=rows4[min21(last2,i+1)][j],d=rows4[max19(0,i-1)][j],x=c[0]-d[0],y=c[1]-d[1],z=c[2]-d[2],u2=a[0]-b[0],v=a[1]-b[1],w=a[2]-b[2],n=unit10(y*w-z*v,z*u2-x*w,x*v-y*u2);n[1]<0&&(n=n.map(q=>-q));let h=m.point(p,n,31,shade*(.84+.09*cos28(j*.59+i*.24)),-.99+.087*j,i*.129);i&&j&&m.cell(h-L-1,h-1,h,h-L)}}var{sin:sin29,cos:cos29,min:min22}=Math,TAU12=2*Math.PI,HEIGHTS=[1,.49,-.11],ENDGRAIN=80,LOG=14,IRON=22;function entryRailEnd(z,side2,{path:path2,floor:floor2,groundY:groundY2}){let x=path2(z)+side2*.86,y=floor2(z);return{postFoot:[x,min22(y-.37,groundY2(x,z)-.225),z],postTop:[x,y+1.105,z],beamCenters:HEIGHTS.map(h=>[x,y+h,z]),outersign:Math.sign(z)}}function entryRailCap(m,p,n,r,sides2,shade){let top=Math.abs(n[1])>.5,mark=(p2,u2,v)=>m.point(p2,n,ENDGRAIN,shade,u2,v),center=mark(p,.5,.5),edge=[];for(let i=0;i<sides2;i++){let angle=i*TAU12/sides2,u2=cos29(angle),v=sin29(angle),pt=top?[p[0]+r*u2,p[1],p[2]-r*v*n[1]]:[p[0]+r*u2,p[1]+r*v*n[2],p[2]];edge.push(mark(pt,.5+.5*u2,.5+.5*v))}for(let i=0;i<sides2;i++)m.tri(center,edge[i],edge[(i+1)%sides2])}function packEntryEnd(m,z,side2,env){let{postFoot,postTop,beamCenters,outersign}=entryRailEnd(z,side2,env);m.tube([postFoot,[postFoot[0],postTop[1]-.024,z],postTop],[.125,.115,.106],LOG,12,.79,0,z*.761+side2,!0),entryRailCap(m,postTop,[0,1,0],.104,12,.72);for(let i=0;i<beamCenters.length;i++){let[x,y]=beamCenters[i],cent=[x,y,z+outersign*.19],r=i===2?.12:.074,end=[x,y,z-outersign*.014];m.tube([end,cent],[r,r],3,7,.78,0,z*.761+side2),entryRailCap(m,cent,[0,0,outersign],r*.995,7,.78)}}function packEntryRailCoupling(m,p,side2){for(let h of HEIGHTS.slice(0,2)){let[x,y,z]=p;m.box([x-side2*.075,y+h-.012,z+.007],.032,.025,.025,IRON,.53)}}var norm5=v=>{let k=Math.hypot(...v)||1;return v.map(x=>x/k)},delta=(a,b)=>a.map((v,i)=>v-b[i]),cross10=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],BEAM=81;function entryBeamRing(z,h,side2,j,N2,{path:path2,floor:floor2}){let c=at2=>[path2(at2)+side2*.86+.008*sin29(1.13*at2+2.6*side2+h),floor2(at2)+h+.009*sin29(.72*at2+h*3.9),at2],p=c(z),T=norm5(delta(c(z+.065),c(z-.065))),U=norm5(cross10([0,1,0],T)),V2=norm5(cross10(T,U)),t=j*TAU12/N2,ca=cos29(t),sa=sin29(t),n=U.map((x,i)=>x*ca+V2[i]*sa),cut=z-.145*ca-.04*sa+(side2<0?0:2)+(h<.8?2:0),scarf=Math.exp(-Math.pow((cut-4*Math.round(cut/4))/.063,2)),radius=(h<0?.12:.074)*(1+.085*sin29(t*3+.29*z+h)+.055*cos29(t*5-.39*z)-.076*scarf);return[p.map((x,i)=>x+radius*n[i]),n,.79+.12*sin29(.51*z+t*.72+h*2.1)+.035*cos29(z*2.41+3*t),scarf]}function packEntryBeam(m,z,h,side2,terrain2){for(let i=0;i<=2;i++){let at=z+i*.5;for(let j=0;j<=9;j++){let[p,n,shade]=entryBeamRing(at,h,side2,j%9,9,terrain2),k=m.point(p,n,BEAM,shade,j/9,at+(side2<0?0:2)+(h<.8?2:0));i&&j&&m.cell(k-10-1,k-10,k,k-1)}}}function packEntryPost(m,p,groundY2,phase2){let[x,y,z]=p,top=[x,y+1.07,z],foot=[x,min22(y-.29,groundY2(x,z)-.22),z],sides2=10;m.tube([foot,[x,y+.11,z],[x,y+.89,z],top],[.092,.077,.073,.071],LOG,sides2,.79,0,phase2,!0);let at=m.n-sides2-1,center=m.point(top,[0,1,0],ENDGRAIN,.83,.5,.5),rim=[];for(let j=0;j<sides2;j++){let a=(at+j)*10,p2=Array.from(m.v.subarray(a,a+3));rim.push(m.point(p2,[0,1,0],ENDGRAIN,.82,.5+(p2[0]-x)*5.3,.5+(p2[2]-z)*5.3))}for(let j=0;j<sides2;j++)m.tri(center,rim[j],rim[(j+1)%sides2])}var rise=z=>1.24+2.4*((z-72)/15)**2,up=([x,y,z],by)=>[x,y+by,z],line=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);function footing(m,x,z,width,depth,top,groundY2,light2){let bottom=top-.21;for(let u2 of[-.5,0,.5])for(let v of[-.5,0,.5])bottom=Math.min(bottom,groundY2(x+u2*width,z+v*depth)-.21);m.box([x,(top+bottom)*.5,z],width,top-bottom,depth,60,light2)}function tower(m,p,side2,{path:path2,groundY:groundY2},phase2){let[x,y,z]=p,a=x+side2*.17,cap=y+3.85,base=y-1.24,rot=z*.239+side2*.38;footing(m,a,z,.502,.6,base+.15,groundY2,.8),m.tube([base+.106,base+.177,base+.26,y+.25,y+2.54,y+3.72,cap,cap+.018].map(h=>[a,h,z]),[.245,.236,.157,.143,.139,.128,.123,.026],59,18,.95,0,rot);for(let dx of[-.175,.175])for(let dz of[-.156,.156]){let q=[a+dx,base+.194,z+dz];m.box(q,.04,.038,.047,22,.93),m.tube([up(q,-.066),up(q,.031)],[.013,.012],59,6,.91,0,rot)}if(side2<0){m.box([path2(z),y+3.55,z],1.77,.187,.105,59,.81);for(let h of[3.437,3.661])m.box([path2(z),y+h,z],1.83,.045,.261,59,.95);for(let s of[-1,1]){m.box([path2(z)+s*.827,y+3.55,z],.057,.258,.267,59,.91);for(let h of[3.469,3.625])m.box([path2(z)+s*.802,y+h,z-.099],.043,.063,.065,22,.87)}}let saddle=up(p,rise(z));m.box(saddle,.213,.175,.35,59,.95),m.box(up(saddle,.089),.185,.05,.329,59,1.01),m.box([a-side2*.062,saddle[1]-.051,z],.242,.14,.188,59,.88);let close2=z===57,bank=close2?side2<0?51.63:51.77:side2<0?92.14:92.19,d=close2?side2<0?-1.212:1.67:side2<0?-1.58:1.19,xx=path2(bank)+d,top=groundY2(xx,bank)+.14;footing(m,xx,bank,.49,.65,top,groundY2,.82);let socket=[xx,top+.074,bank];m.box([xx,top+.012,bank],.307,.055,.36,59,.91),m.box(socket,.202,.174,.266,59,.89);let stay=t=>up(line(saddle,socket,t),-.12*t*(1-t));m.tube([0,.24,.53,.78,1].map(stay),[.039,.038,.039,.038,.037],7,10,.93,0,phase2),m.tube([.903,.923,.985,1.016].map(stay),[.041,.052,.054,.044],22,10,.92,0,0);for(let dx of[-.117,.117])for(let dz of[-.128,.128])m.box([xx+dx,top+.044,bank+dz],.042,.041,.041,22,1.04)}function handlineClip(m,p,side2,h){let at=(dx,dy,dz)=>[p[0]+side2*dx,p[1]+h+dy,p[2]+dz],tone2=.71+.065*Math.sin(p[2]*1.63+side2*.62+h);m.tube([at(0,0,-.062),at(0,0,-.036),at(0,0,.034),at(0,0,.062)],[.022,.038,.037,.022],59,8,tone2,0,.2),m.box(at(.02,-.015,0),.043,.05,.062,59,tone2*.87),m.tube([at(.019,-.019,0),at(.041,-.019,0),at(.048,-.019,0),at(.05,-.019,0)],[.012,.016,.015,.001],22,6,tone2*.9,0,0)}function bridgeStation(m,z,env){let{path:path2,floor:floor2}=env,phase2=()=>m.R()*11;for(let side2 of[-1,1]){let rail=at=>[path2(at)+side2*.675,floor2(at),at],p=rail(z),cableAt=at=>up(rail(at),rise(at)),foot=up(p,-.226);m.tube([foot,up(p,1.056)],[.026,.024],22,7,.94,0,phase2()),m.box(up(p,-.13),.141,.229,.112,22,.82);for(let h of[1,.49,-.11]){let seed2=phase2();if(z>=89)continue;let end=rail(z+1);if(h<0)m.tube([up(p,h),up(end,h)],[.121,.121],3,7,.98,0,seed2);else{let t=.5+.09*Math.sin(z*.69+side2*.38+h),fall=.015+.014*(.5+.5*Math.sin(z*.52+side2));m.tube([up(p,h),up(line(p,end,t),h-fall),up(end,h)],[.022,.022,.022],7,10,.98,0,side2*.275+h*.62)}}if(z>55&&z<89)for(let h of[1,.49])handlineClip(m,p,side2,h);if(z===55||z===89)for(let h of[1,.49])m.box(up(p,h),.087,.084,.114,22,.93);if(z>=57&&z<87){let crown=cableAt(z),span=[crown,cableAt(z+.5),cableAt(z+1)];phase2(),m.tube(span,[.0365,.0365,.0365],7,12,.99,0,side2*.446),m.tube([foot,crown],[.011,.01],7,6,.91,0,phase2()),z>57&&(m.tube([-.062,-.041,.041,.062].map(d=>cableAt(z+d)),[.0365,.048,.048,.0365],22,10,.87,0,0),m.box(up(crown,-.048),.048,.045,.059,22,.88))}(z===57||z===87)&&tower(m,p,side2,env,phase2())}}function approachRail(m,z,env){let{path:path2,floor:floor2,groundY:groundY2}=env,near2=z<57,edge=q=>near2?.675+.33*(55-q)/4:.675+.2*(q-89)/4;for(let s of[-1,1]){let at=q=>[path2(q)+s*edge(q),floor2(q),q],p=at(z),end=at(z+1),seed2=z*.773+s*.29;if(z!==89){let anchor=[p[0],Math.min(p[1]-.21,groundY2(p[0],p[2])-.179),p[2]];m.tube([anchor,up(p,-.08),up(p,1.07),up(p,1.092)],[.083,.073,.07,.045],3,10,.81,0,seed2)}for(let h of[.49,1])m.tube([up(p,h),up(line(p,end,.51),h-.017),up(end,h)],[.049,.048,.046],3,8,.88,0,seed2)}}var SPAN=24,DETAIL_SPAN=10,STRIDE4=10,wetFace=kind=>kind===4||kind===24||kind===27||kind===75;function packLayers(vertices,indices){let opaque=0;for(let i=0;i<indices.length;i+=3)wetFace(vertices[indices[i]*STRIDE4+6])||(opaque+=3);if(opaque===indices.length)return{ordered:indices,opaque};let ordered=new Uint32Array(indices.length),a=0,b=opaque;for(let i=0;i<indices.length;i+=3){let j=indices[i],k=indices[i+1],l=indices[i+2];wetFace(vertices[j*STRIDE4+6])?(ordered[b++]=j,ordered[b++]=k,ordered[b++]=l):(ordered[a++]=j,ordered[a++]=k,ordered[a++]=l)}return{ordered,opaque}}var{sin:sin30,cos:cos30,abs:abs20,pow:pow2,max:max20,min:min23,hypot:hypot27,PI:PI15}=Math,TAU13=2*PI15,SOIL=0,ROCK3=1,BARK2=2,WOOD4=3,WATER=4,FERN2=5,LEAF5=6,CABLE=7,STEP=8,RIDGE=9,GRANITE2=10;var BUSH=13,LOG2=14;var SIGN=16;var MOSS2=18,FROND=19,PEBBLE=20,DRY_LEAF=21,FIXING=22,TALUS=23,FALL2=24,NEEDLE2=25,WET_STONE2=26,FOAM2=27;var BED=30,ROOT=31,SPLINTER=32,CROWN=33,ANBO=34,SCREE=35,LEDGE=36,SNAG2=37,OLD_CEDAR=38,BROADLEAF=40,GRAVEL=52,up2=[0,1,0],across=[1,0,0];function random(seed2){return()=>(seed2=Math.imul(1664525,seed2)+1013904223>>>0,seed2/4294967296)}var unit11=(x,y,z)=>{let n=hypot27(x,y,z)||1;return[x/n,y/n,z/n]},cross11=(a,b)=>unit11(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),sub8=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],shift3=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz],ring=(p,a,r,h)=>shift3(p,r*cos30(a),h,r*sin30(a)),Mesh=class{constructor(seed2,capacity=48e3){this.R=random(seed2),this.v=new Float32Array(capacity*STRIDE4),this.f=new Uint32Array(capacity*5),this.n=this.m=0,this.planted=0}point([x,y,z],normal5,kind,light2,u2=0,v=0){let i=this.n*STRIDE4;if(i>=this.v.length){let a=new Float32Array(i*2);a.set(this.v),this.v=a}let data=this.v;return data[i++]=x,data[i++]=y,data[i++]=z,data[i++]=normal5[0],data[i++]=normal5[1],data[i++]=normal5[2],data[i++]=kind,data[i++]=light2,data[i++]=u2,data[i]=v,this.n++}cell(a,b,c,d){if(this.m+6>this.f.length){let f4=new Uint32Array(this.f.length*2);f4.set(this.f),this.f=f4}let t=this.f;t[this.m++]=a,t[this.m++]=b,t[this.m++]=d,t[this.m++]=b,t[this.m++]=c,t[this.m++]=d}tri(a,b,c){if(this.m+3>this.f.length){let f4=new Uint32Array(this.f.length*2);f4.set(this.f),this.f=f4}this.f[this.m++]=a,this.f[this.m++]=b,this.f[this.m++]=c}rect(a,b,c,d,kind,l=1,U=1,V2=1){let N2=cross11(sub8(b,a),sub8(d,a)),i=this.n;this.point(a,N2,kind,l,0,0),this.point(b,N2,kind,l,U,0),this.point(c,N2,kind,l,U,V2),this.point(d,N2,kind,l,0,V2),this.cell(i,i+1,i+2,i+3)}box([x,y,z],width,height,depth,kind,l=1,skew=0){let a=[x-width/2,y-height/2,z-depth/2],b=shift3(a,0,0,depth),c=shift3(b,width,skew,0),d=shift3(a,width,skew,0),[e,f4,g,h]=[a,b,c,d].map(p=>shift3(p,0,height,0));this.rect(e,f4,g,h,kind,l,depth,width),this.rect(a,d,c,b,kind,.58*l,width,depth),this.rect(a,e,h,d,kind,.78*l,height,width),this.rect(b,c,g,f4,kind,.82*l,width,height),this.rect(a,b,f4,e,kind,.83*l,depth,height),this.rect(d,h,g,c,kind,.75*l,height,depth)}tube(points,radii,kind,sides2=6,shade=1,colony=0,phase2,rooted=!1){let axis,run=0,offset=phase2??this.R()*11,wrap=kind===LOG2||kind===ROOT||kind===CABLE||kind===SNAG2,aged=kind===OLD_CEDAR||kind===SNAG2||kind===47,fluted=kind===BARK2||kind===LOG2||kind===ROOT||aged,period=max20(1,Math.round(TAU13*radii[0]*1.25)),ringSize=sides2+(wrap?1:0),samples2=[];for(let k=0;k<points.length;k++){let end=points[min23(k+1,points.length-1)],start=points[max20(k-1,0)],tangent=unit11(...sub8(end,start));axis||(axis=abs20(tangent[1])>.88?across:up2);let B=cross11(tangent,axis);axis=cross11(B,tangent),k&&(run+=hypot27(...sub8(points[k],points[k-1])));let base=this.n;for(let i=0;i<ringSize;i++){let j=i%sides2,a=j*TAU13/sides2,ca=cos30(a),sa=sin30(a),n=[0,1,2].map(j2=>axis[j2]*ca+B[j2]*sa),grad=(radii[max20(0,k-1)]-radii[min23(radii.length-1,k+1)])/Math.max(.24,hypot27(...sub8(end,start))),surfaceNormal=unit11(...n.map((v,j2)=>v+tangent[j2]*grad*.7)),groove=fluted?1+(aged?.19:.11)*sin30(j*12.2+offset)*cos30(j*5.3)+(aged?.22:.14)*cos30(j*3.14)/(k+1):1,r=radii[k]*groove,p=shift3(points[k],n[0]*r,n[1]*r,n[2]*r);if(rooted&&k===0&&(p[1]=min23(p[1],groundY(p[0],p[2])-.24)),this.point(p,surfaceNormal,kind,shade*groove*(k||!fluted||colony?1:.57),wrap?offset+period*i/sides2:offset+ca*radii[0],run),colony&&i<sides2&&n[1]>.24&&cos30(j*1.91+k*.8+offset)>-.45&&samples2.push([p,surfaceNormal]),k&&i<sides2){let a2=base+i,b=base+(wrap?i+1:(i+1)%sides2);this.cell(a2-ringSize,b-ringSize,b,a2)}}}if(colony){let r=random(Math.floor(offset*162726));for(let[p,n]of samples2){let size=(.075+.155*r()**1.4)*colony;this.tuft(shift3(p,n[0]*.009,n[1]*.009,n[2]*.009),n,size,.67+.47*r(),Math.floor(r()*92829))}}}rock([x,y,z],rx,ry,rz,kind=ROCK3,shade=1,detail=7,rim=0,seat="ground"){if(seat==="climb-outcrop")return packClimbOutcrop(this,x,z,rx,ry,rz,kind,shade,detail,rim,{groundY,path,limit});let bed=seat==="attached"||kind===FIXING||kind===CROWN?null:groundY(x,z),buried=seat==="outcrop"?max20(0,y-ry-bed+.065):0,bankFace=seat==="bankface",welded=seat==="arrival-face",fordFace=seat==="ford-face",bankRock=seat==="rockbank"||bankFace||welded||fordFace,gradeSeat=seat==="ground"&&(kind===ROCK3||kind===WET_STONE2)&&rx>.39&&ry>.29&&abs20(x-path(z))>limit(z)+rx*.56+.42&&bed-min23(groundY(x-rx*.75,z),groundY(x+rx*.75,z),groundY(x,z-rz*.72),groundY(x,z+rz*.72))>.23+ry*.29;bed!==null&&seat!=="outcrop"&&(y=min23(y,bed+ry*.72-.026));let seed2=this.R()*8,rough=kind===STEP?.14:.21,a0=this.R()*.72-.36,levels=detail>=10?7:detail>=7?5:3,softened=kind===ROCK3&&(seat==="ground"||seat==="rockbank")?mossStoneWeight(x-path(z),z,rx):0,etched=[],rockStart=this.n,rockFirst=this.m;for(let k=0;k<=levels;k++){let angle=(k/levels-.5)*PI15,f4=sin30(angle),width=pow2(max20(cos30(angle),0),.65),base=this.n;for(let i=0;i<detail;i++){let a=TAU13*i/detail+a0,dx=cos30(a),dz=sin30(a),t=width*(1+rough*(.6*sin30(3*a+seed2)+.5*cos30(5*a-seed2)+this.R()-.5)),j=t*(this.R()-.5)*rough,vertical=Math.sign(f4)*pow2(abs20(f4),.69)+j,top=kind===STEP?Math.max(0,vertical-.56)*.6:0,p=[x+rx*t*dx,y+ry*(vertical-top+.13*cos30(seed2)*t*dx)-buried*max20(0,-f4)**1.45,z+rz*t*dz+rx*t*dx*a0];if(bankRock){let facet=(.065*cos30(3*a+.49*seed2)+.11*sin30(5*a-.66*seed2))*t;p[0]+=facet*rx*dx,p[2]+=facet*rz*dz,p[1]+=.086*ry*t*sin30(a*2+seed2);let g=groundY(p[0],p[2]);if(f4<-.1?p[1]=min23(p[1],g-.088):f4<.2&&(p[1]=min23(p[1],g+.08+.48*ry*smooth(-.11,.2,f4))),bankFace&&f4>=-.1&&(p[1]=min23(p[1],g+.39+.25*ry*smooth(.01,.81,f4))),fordFace){let ledge2=smooth(-.18,.46,f4)*(.63+.37*cos30(2*a+seed2)**2);p[1]=min23(p[1],g-.125+(.2+.59*ry)*ledge2)}if(welded){let crest=smooth(-.012,.71,f4),width2=(.77+.23*cos30(3*a+.52*seed2))*crest;p[1]=min23(p[1],g-.136+(.278+.23*ry)*width2)}}if(gradeSeat){let g=groundY(p[0],p[2]);if(f4<-.092)p[1]=min23(p[1],g-.115);else if(f4<.46){let q=smooth(-.091,.46,f4);p[1]=mix(min23(p[1],g+.073+ry*.23*q),p[1],q*q)}max20(0,bed-g-.38)>.05&&(p[1]=min23(p[1],g+.32+ry*(.38+.24*max20(0,f4))))}if(softened>.001){let q=seatMossStone(p,[x,y,z],f4,ry,softened,groundY);p[0]=q[0],p[1]=q[1],p[2]=q[2]}let n=unit11((width*dx+j)/rx,(f4+j)/ry,(width*dz-j)/rz);if(this.point(p,n,kind,shade*(.7+.3*f4),seed2,f4),rim&&f4>.24&&f4<.99&&sin30(a*3.7+k/2+seed2)>-.38&&etched.push([p,n]),k){let p2=base+i,q=base+(i+1)%detail;this.cell(p2-detail,q-detail,q,p2)}}}if(seat==="ground"&&!rim&&detail<=8&&z>17&&z<425&&abs20(x-path(z))<(z<150?3.78:3.22)&&!wetBank(x-path(z),z,.3)&&(kind===ROCK3&&rx>.28&&rx<1.42||kind===STEP&&rx<.19&&ry<.15)&&refineRockRings(this,rockStart,rockFirst,levels,detail,rx,ry,rz,groundY),etched.length){let R=random(Math.floor(seed2*723131)^Math.round(x*19837)^Math.round(z*1071));for(let i=0;i<etched.length;i++){if(R()>.76)continue;let[at,n]=etched[i];if(kind===STEP&&abs20(at[0]-path(at[2]))<.61)continue;let size=(.034+R()*.105)*rim*(kind===STEP?.62:1);this.tuft(shift3(at,n[0]*.005,n[1]*.005,n[2]*.005),n,size,shade*.88,Math.floor(R()*12342117),kind===ROCK3||kind===WET_STONE2||kind===STEP||kind===GRANITE2)}}return y}tuft(p,n,scale2,shade,seed2,stony=!1){mossFibrils(this,p,n,scale2,shade,random(seed2),stony)}spray(p,angle,length,width,rise2,kind,shade,bend2=0){let x=cos30(angle),z=sin30(angle),segments=bend2?3:2,phase2=p[0]*3.5+p[1]*1.55+angle*5.7,tilt=.36*sin30(phase2),d=abs20(p[0]-path(p[2])),treeFan=(kind===LEAF5||kind===NEEDLE2)&&p[2]>7&&p[2]<431&&d<7.2&&p[1]>floor(p[2])+2.9,landmark=p[2]>151&&p[2]<169||p[2]>236&&p[2]<251,sideBroad=kind===BROADLEAF&&p[2]>343&&p[2]<374&&d>2.9&&d<5.6&&p[1]>floor(p[2])+1.6&&length>1.31,nearFern=kind===FERN2&&d<3.18&&d>1.42&&p[2]>17&&p[2]<425&&length>.64&&p[1]<floor(p[2])+1.85,rounded=nearFern||sideBroad||(treeFan||kind===BROADLEAF)&&landmark&&d<5.9&&p[1]>floor(p[2])+2.9&&length>1.47&&sin30(phase2*.71)>-.12,close2=rounded||treeFan,drape=nearFern?length*.024:close2?length*(.043+.037*cos30(phase2*.56)):0,roll=close2?.23*sin30(phase2*.89+.71):0,camber=nearFern?width*(.055+.027*cos30(phase2*1.03+.28)):rounded?width*(.044+.031*cos30(phase2*1.03+.28)):0,facing=(kind===LEAF5||kind===NEEDLE2||kind===BROADLEAF)&&p[2]>24&&p[2]<432&&d<10&&cos30(phase2*.473+p[2]*.098)>.03?-1:1,pairing=rounded?[-1,0,1]:[-1,1];for(let k=0;k<=segments;k++){let f4=k/segments,sh=sin30(f4*PI15),ch=cos30(f4*PI15),twist=tilt+roll*f4,mid2=shift3(p,x*length*f4,rise2*f4+(bend2-drape)*sh,z*length*f4),slope=rise2+(bend2-drape)*PI15*ch,i=this.n,normal5=rounded?null:close2?unit11(twist*z*length-x*slope,length,-twist*x*length-z*slope):unit11(-x*slope,length,-z*slope),widthAt=width*.5*(.24+.76*sin30(f4*2.98+.13));for(let s of pairing){let size=close2?1+.14*s*sh*sin30(phase2+.77):1,r=s*widthAt*size,lifted=s===0?camber*sh:0,n=normal5;if(rounded){let a=twist-s*2*camber*sh/Math.max(.09,widthAt*size),d2=slope+(s===0?camber*PI15*ch:0);n=unit11(a*z*length-x*d2,length,-a*x*length-z*d2)}let ink=close2?1+.15*sh*sin30(phase2*.43+s*.8):1;this.point(shift3(mid2,-z*r,twist*r+lifted,x*r),n,kind,shade*(.7+f4*.3)*ink,(s*facing+1)*.5,f4)}if(k)for(let j=0;j+1<pairing.length;j++){let d2=i+j,n=pairing.length;this.cell(d2-n,d2-n+1,d2+1,d2)}}}solidAt([x,y,z],start){let top=-1/0;for(let i=start;i<this.m;i+=3){let a=this.f[i]*STRIDE4,b=this.f[i+1]*STRIDE4,c=this.f[i+2]*STRIDE4,v=this.v,k=v[a+6];if(k!==ROCK3&&k!==WET_STONE2&&k!==MOSS2&&k!==ROOT&&k!==LOG2&&k!==45)continue;let ax=v[a],az=v[a+2],ux=v[b]-ax,uz=v[b+2]-az,vx=v[c]-ax,vz=v[c+2]-az,det=ux*vz-uz*vx;if(abs20(det)<5e-6)continue;let s=((x-ax)*vz-(z-az)*vx)/det,t=(ux*(z-az)-uz*(x-ax))/det;if(s>=0&&t>=0&&s+t<=1){let hit=v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1]);hit<y+.19&&(top=max20(top,hit))}}return Number.isFinite(top)?top:null}append({vertices,indices}){let head=this.n,vert=this.n*STRIDE4;if(vert+vertices.length>this.v.length){let v=new Float32Array(Math.max(this.v.length*2,vert+vertices.length));v.set(this.v.subarray(0,vert)),this.v=v}if(this.m+indices.length>this.f.length){let f4=new Uint32Array(Math.max(this.f.length*2,this.m+indices.length));f4.set(this.f.subarray(0,this.m)),this.f=f4}this.v.set(vertices,vert),this.n+=vertices.length/STRIDE4;for(let v of indices)this.f[this.m++]=head+v}pack(){return{vertices:this.v.slice(0,this.n*STRIDE4),indices:this.f.slice(0,this.m)}}},fordZ=134.1;function ford(d){let z=fordZ+1.34*sin30(.206*d)+.133*d+.3*sin30(d*.73),width=1.56+.38*sin30(d*.26+.41)+.1*cos30(d*1.14),h=floor(fordZ)-.605-.056*d+.022*sin30(d*.38);return{z,width,h}}function wetBank(d,z,pad2=0){if(z>262&&z<295&&seepDepth(d,z)>.42-.19*pad2)return!0;if(z>117&&z<152){let f4=ford(d);if(abs20(z-f4.z)<f4.width+pad2)return!0}if(z<123){let f4=stream(z);return f4.extent>.38&&abs20(d-f4.x)<f4.width+pad2}return!1}function bedWetness(d,z){let amount2=.82*seepDepth(d,z);if(z<129){let f4=stream(z),edge=abs20(d-f4.x);amount2=f4.extent*(1-smooth(f4.width-.46,f4.width+.71,edge))}if(z>117&&z<152){let f4=ford(d);amount2=max20(amount2,1-smooth(f4.width-.33,f4.width+.64,abs20(z-f4.z)))}return amount2}function stream(z){let crossing=smooth(48,94,z),x=mix(-4.75,5.9,crossing)+.75*sin30(z*.17-1),gap=band(47,66,78,98,z),width=3.04+gap*5.2+.32*sin30(z*.225),h=floor(z)-1.08-gap*3.5-.23*sin30(z*.36)+.07*sin30(z*1.6),extent=1-smooth(110,133,z);return{x,width,h,extent,gap}}function surface(d,z){let D=abs20(d),h=floor(z),valley=d>0?.83:.55,hill=.47*sin30(z*.31+d*.77)+.21*sin30(z*1.1-d*.63)+.14*cos30(d*2.6+z*1.4),bank=smooth(.95,3.2,D)*(hill+.35+valley*min23(1,max20(0,D-2)*.12)*D*(.5+.36*sin30(z*.147+d*.08))),flat=band(208,215,234,241,z)*smooth(0,1,d)+band(396,410,424,432,z),trail=.048*sin30(d*4.9+z*2.71)+.033*cos30(d*11-z*3.9)-.02,y=h+trail+bank*(1-clamp(flat,0,1));if(z>425&&z<548){let edge2=smooth(.39,1.79,D),climb=scramble(z),hollow=.12*sin30(d*4.4+.27*z)*sin30(z*.97-.61*d),rill=(.047*sin30(z*3.3+d*4.8)+.032*cos30(z*1.73-d*9.4))*(1-edge2),bankRise=(d>0?.47:-.29)*edge2*min23(D,4.22);y+=climb*(hollow*edge2+rill+bankRise*(.54+.46*sin30(z*.172+d*.36)))}if(z<135){let r=stream(z),gorge=1-smooth(r.width-.3,r.width+2.2,abs20(d-r.x)),chasm=max20(gorge*smooth(1,1.95,D),band(55,61,83,89,z)*.93);y=mix(y,r.h-.65+hill*.48,r.extent*chasm),z>82&&z<109&&d>7.4&&(y=ravineTerrace(y,d,z,r)),y-=.43*band(-8,-5,15,18,z)*(1-smooth(1,1.8,D))}if(z>36.4&&z<69.6&&(y=catchment(path(z)+d,d,z,y,stream(36.12).h-.36)),z>117&&z<151){let cut=ford(d),distance=abs20(z-cut.z),ledge2=band(2.15,4.15,15.2,19.6,d),shelf=.37*sin30(d*.81)+.18*cos30(d*2.12),shore=cut.width+1.32+ledge2*(.58+shelf),inWater=1-smooth(cut.width*.68,shore,distance),riverbed=cut.h-.47+.12*sin30(d*2.1+z*.92)+.1*hill;riverbed+=ledge2*(.35*smooth(cut.width*.71,cut.width+.43,distance)+.4*smooth(cut.width+.34,shore,distance)+.1*shelf),y=mix(y,min23(y,riverbed),inWater)}let clearing=band(271,288,311,325,z)*band(1.28,2.4,7.2,10.1,-d);y=mix(y,h+.17*hill-.38,clearing*.81),y=carveSeep(y,d,z);let edge=smooth(535,548,z),brink=1.05-d*d*.104+.18*cos30(d*1.5),drop=max20(0,z-552-brink);y=mix(y,h-.27-.15*D*.17+.09*hill-min23(75,drop*2.52+max20(0,D-3)*1.42),edge);let shoulder=band(544,553,566,579,z)*band(3.55,7.9,17,25,-d),top=h-3.1-(z-552)*.15-max20(0,-d-9)*.44+.49*hill;return y=mix(y,max20(y,top),shoulder*.96),roundFordHorizon(y,d,z,h)}var groundOffsets=[0,.48,.95,1.32,1.7,2.1,2.6,3.2,3.8,4.4,5.1,5.8,6.6,7.4,8.3,9.4,10.7,12.4,14.4,17,20,24,29,36,45],terrainOffsets=groundOffsets.slice(1).reverse().map(d=>-d).concat(groundOffsets),groundRows=base=>base===120?72:48;function groundY(x,z){let base=Math.floor(z/SPAN)*SPAN,step=SPAN/groundRows(base),za=base+Math.floor((z-base)/step)*step,zb=za+step,t=(z-za)/step,ca=path(za),cb=path(zb),d=x-mix(ca,cb,t),a=terrainOffsets;if(d<=a[0]||d>=a.at(-1))return surface(x-path(z),z);let l=0,h=a.length-1;for(;h-l>1;){let k=l+h>>1;d<a[k]?h=k:l=k}let q=(d-a[l])/(a[h]-a[l]),b=surface(a[h],za),e=surface(a[l],zb);return q+t<=1?surface(a[l],za)*(1-q-t)+b*q+e*t:b*(1-t)+e*(1-q)+surface(a[h],zb)*(q+t-1)}function onGround([x,y,z],offset=0){return[x,groundY(x,z)+offset,z]}function terrain(m,base){let x=terrainOffsets,rows4=groundRows(base);for(let row=0;row<=rows4;row++){let z=base+SPAN/rows4*row,center=path(z),slope=(path(z+.1)-path(z-.1))*5;for(let col=0;col<x.length;col++){let d=x[col],y=surface(d,z),nx=surface(d-.12,z)-surface(d+.12,z),nz=surface(d,z-.12)-surface(d,z+.12)-nx*slope,n=unit11(nx,.24,nz),i=m.point([center+d,y,z],n,SOIL,.92,d,bedWetness(d,z));row&&col&&m.cell(i-x.length-1,i-x.length,i,i-1)}}if(!(base>128))for(let row=0;row<=72;row++){let z=base+row/3,r=stream(z),width=r.width+.5;for(let col=0;col<=20;col++){let d=width*(col/10-1),foam2=.04*sin30(d*3.1+z*4.35)+.03*cos30(z*3-d*6),i=m.point([path(z)+r.x+d,r.h+foam2-(1-r.extent)*5,z],up2,WATER,1,d/width,z);row&&col&&m.cell(i-22,i-21,i,i-1)}}}function wake(m,point3,stone,phase2,direction,sample2){let R=random(phase2),count=7,r=stone;for(let side2 of[-1,1]){let a=.79+.24*R(),taper=1.7+.65*R();for(let i=0;i<=count;i++){let t=i/count,l=r*(.22+2.7*t),spread=side2*r*(a+.48*t-.21*sin30(t*PI15)),px=point3[0]+direction[0]*l-direction[1]*spread,pz=point3[2]+direction[1]*l+direction[0]*spread,w=(.009+r*.105)*sin30(t*PI15)**.74*(1-.45*t**taper),head=m.n;for(let u2 of[-1,1]){let x=px+direction[1]*w*u2,z=pz-direction[0]*w*u2,y=sample2(x,z)+.016+t*.009;m.point([x,y,z],up2,FOAM2,.71+t*.28,u2,t)}i&&m.cell(head-2,head-1,head+1,head)}}}function bankLedge(m,d,z,rx,rz,h,seed2){let randomShape=random(seed2),turn=.34+(randomShape()-.5)*.58,sides2=17,y=surface(d,z),p=[path(z)+d,y,z],f4=ford(d),profile=[[.91,-.75],[1.09,-.44],[1.015,-.14],[.88,.073],[.66,.255],[.33,.304],[.01,.326]],angles=Array.from({length:sides2},(_,i)=>i*TAU13/sides2+(randomShape()-.5)*.096),lobes=angles.map(a=>.88+.17*randomShape()+.12*sin30(a*3+turn)+.057*cos30(5*a)),points=[];for(let k=0;k<profile.length;k++){let[w,base]=profile[k],row=[];for(let j=0;j<sides2;j++){let a=angles[j],c=cos30(a),s=sin30(a),scale2=lobes[j]*w,x=p[0]+(rx*c-rz*s*turn)*scale2,zz=z+(rz*s+rx*c*turn*.63)*scale2,dd=x-path(zz),ground=surface(dd,zz),fracture=cos30(a*4+k*.66+turn)*.061+sin30(a*7.2-k*.42)*.056,fall=.24*s+.13*c,yy=k===0?min23(groundY(x,zz)-.35,y-.69*h):mix(y,ground,.6+max20(0,.26-.075*k))+h*(base-.13*fall+fracture);row.push([x,yy,zz])}points.push(row)}for(let k=0;k<profile.length;k++){let row=points[k],start=m.n;for(let j=0;j<sides2;j++){let next=(j+1)%sides2,before=(j+sides2-1)%sides2,axis=sub8(points[min23(profile.length-1,k+1)][j],points[max20(0,k-1)][j]),n=cross11(axis,sub8(row[next],row[before])),q=row[j],a=angles[j];m.point(q,[n[0],max20(-.37,n[1]),n[2]],LEDGE,.79+.13*sin30(a*3.81+turn)+.021*k,a/TAU13,clamp((q[1]-f4.h)*.32,0,1)),k&&m.cell(start+j-sides2,start+next-sides2,start+next,start+j)}}for(let k=3;k<profile.length-1;k++)for(let j=0;j<sides2;j++){let at=points[k][j];if(randomShape()>.37||sin30(j*.9+k*.49)<-.16||at[1]<surface(at[0]-path(at[2]),at[2])-.045)continue;let axis=sub8(points[k+1][j],points[k-1][j]),edge=sub8(points[k][(j+1)%sides2],points[k][(j+sides2-1)%sides2]),n=cross11(axis,edge);n[1]>.42&&m.tuft(shift3(at,n[0]*.013,n[1]*.013,n[2]*.013),n,.11+.14*randomShape(),.63+.36*randomShape(),Math.floor(randomShape()*98742))}}function rockTopAt(m,first,last2,x,z){let y=-1/0;for(let j=first;j<last2;j+=3){let a=m.f[j]*STRIDE4,b=m.f[j+1]*STRIDE4,c=m.f[j+2]*STRIDE4,v=m.v,ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2],det=ux*vz-uz*vx;if(abs20(det)<1e-10)continue;let px=x-v[a],pz=z-v[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det;s>=0&&t>=0&&s+t<=1&&(y=max20(y,v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1])))}return y}function bedSamples(m,from,to,allows,low=131,high=139){let buckets=new Map,V2=m.v,F=m.f,key=(x,z)=>z*128+x;for(let j=from;j<to;j+=3){let a=F[j]*STRIDE4,b=F[j+1]*STRIDE4,c=F[j+2]*STRIDE4;if(!allows(V2[a+6]))continue;let x0=Math.floor(min23(V2[a],V2[b],V2[c])),x1=Math.floor(max20(V2[a],V2[b],V2[c])),z0=Math.floor(min23(V2[a+2],V2[b+2],V2[c+2])),z1=Math.floor(max20(V2[a+2],V2[b+2],V2[c+2]));for(let z=max20(low,z0);z<=min23(z1,high);z++)for(let x=x0;x<=x1;x++){let id=key(x,z);buckets.has(id)||buckets.set(id,[]),buckets.get(id).push(j)}}return(x,z)=>{let y=-1/0,triangles=buckets.get(key(Math.floor(x),Math.floor(z)));if(!triangles)return y;for(let j of triangles){let a=F[j]*STRIDE4,b=F[j+1]*STRIDE4,c=F[j+2]*STRIDE4,ux=V2[b]-V2[a],uz=V2[b+2]-V2[a+2],vx=V2[c]-V2[a],vz=V2[c+2]-V2[a+2],det=ux*vz-uz*vx;if(abs20(det)<1e-10)continue;let px=x-V2[a],pz=z-V2[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det;s>=0&&t>=0&&s+t<=1&&(y=max20(y,V2[a+1]+s*(V2[b+1]-V2[a+1])+t*(V2[c+1]-V2[a+1])))}return y}}function shallowGravel(m,from){let cached=m.R,bed=random(792053),actualBed=kind=>kind===WET_STONE2||kind===ROCK3||kind===BED||kind===LEDGE||kind===STEP,height=(x,z)=>{let d=x-path(z),f4=ford(d),u2=(z-f4.z)/(f4.width+.27);return f4.h+.025*sin30(d*8.41+u2*4.1)+.025*cos30(d*11.4-u2*8)};try{m.R=bed;for(let[d,z,rx,rz,lift]of[[2.32,134.97,.61,.49,.19],[3.29,134.8,.71,.4,.19],[4.39,135.07,.93,.54,.2],[6.02,135.95,.67,.55,.17],[-1.91,134.1,.54,.43,.17]]){let x=path(z)+d,y=groundY(x,z),bank=height(x,z),sy=min23(bank-.146,y+lift)-y;sy<.055||m.rock([x,y-sy*.34,z],rx,sy*1.38,rz,BED,1.12+bed()*.13,13,.22,"outcrop")}let measuredBed=bedSamples(m,from,m.m,actualBed);for(let[d,z,rx,rz,span]of[[1.93,134.67,.5,.65,45],[2.8,135.17,.61,.48,40],[4.33,134.62,.76,.52,54],[6.17,135.62,.53,.68,37],[7.86,136.32,.67,.39,32],[-1.9,134.16,.48,.64,38]]){let x=path(z)+d;for(let j=0;j<span;j++){let phase2=bed()*TAU13,run=Math.sqrt(bed()),p=x+rx*cos30(phase2)*run,q=z+rz*sin30(phase2)*run,side2=p-path(q),f4=ford(side2);if(abs20(side2)<limit(q)+.55||abs20(q-f4.z)>f4.width*.88)continue;let ground=max20(groundY(p,q),measuredBed(p,q)),here=height(p,q),head=here-ground;if(head<.098||head>.535)continue;let w=.023+bed()**1.48*.124,width=w*(.75+.31*bed()),length=w*(.81+.63*bed()),waterLine=min23(here,height(p+width,q),height(p-width,q),height(p,q+length),height(p,q-length)),up3=min23(w*(.35+.33*bed()),waterLine-ground-.052);if(up3<.013)continue;let y=ground-.017;m.rock([p,y,q],width,up3,length,GRAVEL,.65+.66*bed(),j%3===0?7:5,0,"outcrop")}}}finally{m.R=cached}}var shelterSprigSites=Object.freeze([[51.93,3.27,1.26],[56.62,4.52,1.26],[60.31,6.88,1.12],[64.23,8.52,1.13],[68.1,9.36,1.47],[71.34,-9.91,1.29],[75.96,-7.75,1.35],[79.9,-5.89,1.15],[84.91,-4.04,1.33],[87.75,-3.11,1.26],[91.21,-4.05,1.32]].map(Object.freeze));function shelterSprigs(m,base){if(base+SPAN<50||base>=96)return;let dry2=(x,z,pad2=.17)=>z>49&&z<95&&abs20(x-path(z))>2.38&&!wetBank(x-path(z),z,pad2*.48);for(let[z,d,size]of shelterSprigSites){if(z<base||z>=base+SPAN)continue;let x=path(z)+d,g=groundY(x,z);if(!dry2(x,z,.72)||!dry2(x-Math.sign(d)*.26,z,.56))continue;let seat=m.solidAt([x,g+.91,z],0),y=Number.isFinite(seat)?max20(g,seat):g;if(y>g+1.69)continue;let n=y>g+.036?up2:unit11(groundY(x-.144,z)-groundY(x+.144,z),.288,groundY(x,z-.144)-groundY(x,z+.144));n[1]<.46||cliffSprig(m,[x,y,z],n,-Math.sign(d),size,random(Math.round(z*17353+d*6603)),dry2)}}function waterways(m,base){let here=z=>z>=base&&z<base+SPAN,R=m.R,waterLip=(x,z)=>{let f4=stream(z),u2=x-path(z)-f4.x;return f4.h+.04*sin30(u2*3.1+z*4.35)+.03*cos30(z*3-u2*6)};if(here(37)&&buildHiryu(m,{path,floor,stream,groundY,random}),here(32)){let mossR=random(182793);for(let[z,d,size]of[[29.8,.75,1.04],[31.83,-.86,.83],[32.9,1.33,.62],[34.42,.34,.98],[36.4,-.56,1.18]]){let r=stream(z),x=path(z)+r.x+d,p=[x,r.h-size*.28,z],first=m.m,firstVertex=m.n;m.rock(p,size,size*.65,size*.87,ROCK3,.7+.14*mossR(),11,1.25,"outcrop");let last2=first+462;for(let n=0;n<5;n++){let a=mossR()*TAU13,q=.23+.3*mossR(),w=.19+.19*mossR(),f4=[x+size*q*cos30(a),r.h+size*(.19+.04*mossR()),z+size*q*sin30(a)],contact=rockTopAt(m,first,last2,f4[0],f4[2]);f4[1]=Number.isFinite(contact)?contact-size*w*.16:p[1],m.rock(f4,size*w,size*w*.55,size*w*.9,MOSS2,.7+.24*mossR(),8,.66,"attached")}Math.abs(z-31.83)<.002&&shapeHiryuCap(m,firstVertex,p,waterLip,!1),wake(m,p,size,1379+Math.round(z*646),[.034,-.999],(u2,k)=>{let s=stream(k),e=u2-path(k)-s.x;return s.h+.034*sin30(e*3.1+k*4.35)+.03*cos30(k*3-e*6)})}}if(base<110)for(let i=0;i<9;i++){let z=base+1+21*R(),r=stream(z),d=r.x+(R()-.5)*r.width*1.64;if(abs20(d)<.92&&z>55&&z<89)continue;let a=.14+R()*.51,p=[path(z)+d,r.h-a*.47,z],height=a*(.82+R()*.3),first=m.n,y=m.rock(p,a,height,a*.81,WET_STONE2,.85+R()*.36,8,.16,a>.4?"outcrop":"ground");isRoundHiryuWetStone(p[0],z)&&shapeHiryuCap(m,first,p,waterLip,!0),y+height>r.h+.016&&wake(m,p,a,Math.round(z*3211+i),[.039,-.999],(x,z2)=>{let f4=stream(z2),u2=x-path(z2)-f4.x;return f4.h+.04*sin30(u2*3.1+z2*4.35)+.03*cos30(z2*3-u2*6)})}if(!here(fordZ))return;let fordBottomAt=m.m;for(let k=0;k<=92;k++){let d=k*.45-20.6,river=ford(d),w=river.width,n=unit11(.058,.995,.017);for(let j=0;j<=14;j++){let a=j/7-1,z=river.z+a*(w+.27),y=river.h+.025*sin30(d*8.41+a*4.1)+.025*cos30(d*11.4-a*8),q=m.point([path(z)+d,y,z],n,FALL2,.88,a,d*.78);k&&j&&m.cell(q-16,q-15,q,q-1)}}for(let i=0;i<116;i++){let d=(R()-.5)*38,p=ford(d),z=p.z+(R()-.5)*p.width*2.45,a=(i<43?.17:.061)+R()**2.3*(i<43?.72:.28);if(abs20(d)<1.24||!wetBank(d,z,.08))continue;let where=[path(z)+d,p.h-a*(i<43?.48:.64)-.04,z],height=a*(.6+R()*.82),y=m.rock(where,a,height,a*(.65+.52*R()),i<43?WET_STONE2:BED,.74+R()*.45,i<43?9:6,i<43?.32:0);i%3===0&&i<43&&y+height>p.h+.006&&wake(m,where,a,59119+i*12,[.99,.167],(x,z2)=>{let q=x-path(z2),f4=ford(q),u2=(z2-f4.z)/(f4.width+.27);return f4.h+.025*sin30(q*8.41+u2*4.1)+.025*cos30(q*11.4-u2*8)})}for(let s of[-1,1])for(let k=0;k<8;k++){let d=s*(.94+R()*2.6),river=ford(d),z=river.z+(s<0?-1:1)*(river.width+.64+R()*.84),a=.47+R()*.8;m.rock([path(z)+d,surface(d,z)-a*.33,z],a,a*(.52+R()*.49),a*1.07,WET_STONE2,.86+R()*.32,10)}let bankSeed=random(811042);for(let side2 of[-1,1])for(let j=0;j<18;j++){let d=side2*(3.11+bankSeed()**1.2*7.56),river=ford(d),out=j%2===0?1:-1,z=river.z+out*(river.width+.45+bankSeed()*.95);if(wetBank(d,z,.18))continue;let a=.26+bankSeed()**2.3*.81,top=surface(d,z),grade=hypot27(surface(d+a*.36,z)-surface(d-a*.36,z),surface(d,z+a*.36)-surface(d,z-a*.36))/(a*.72);if(grade>1.05)continue;let p=[path(z)+d,top-a*(.33+.23*grade),z];m.rock(p,a,a*(.47+.26*bankSeed()),a*(.96+bankSeed()*.37),j%4===0?WET_STONE2:ROCK3,.76+.26*bankSeed(),10,j%3===0?1.07:.39),j%5===1&&abs20(d)<6.16&&grade<.45&&fernShape(m,shift3(p,.57*a,a*.48,.36*a),.37+.22*bankSeed(),!1,.86)}for(let[d,z,rx,rz,h]of[[4.31,137.98,1.41,.97,.84],[5.84,138.53,1.87,1.08,.96],[7.52,138.18,1.64,.75,.77],[8.76,139.1,2.44,1.28,1.11],[11.41,138.91,2.01,1.31,.97],[13.02,139.61,2.62,1.51,1.23],[15.4,140.31,2.31,1.37,1.15]])bankLedge(m,d,z,rx,rz,h,3861+Math.round(d*268));for(let[d,z,rx,rz,h]of[[-4.8,130.25,1.22,.68,1.02],[-6.45,129.85,1.53,.74,1.37],[-8.63,129.36,1.59,.81,1.18],[-10.55,129.4,1.81,.73,1.01]])bankLedge(m,d,z,rx,rz,h,7616-Math.round(d*724));for(let[d,z,bend2,run]of[[-6.54,129.19,.58,1.3],[-8.83,128.57,-.57,1.46]]){let P=(a,b,y)=>{let zz=z+b,xx=path(zz)+d+a;return[xx,groundY(xx,zz)+y,zz]};m.tube([P(-bend2*.6,-.46,-.17),P(bend2*.31,-.11,.23),P(bend2,.36,.14),P(bend2*.68,run,-.15)],[.234,.164,.089,.024],ROOT,10,.85,.61,3.7+d*.19)}let eddies=random(209451);for(let[d,v,a]of[[2.5,.04,.44],[3.78,-.39,.61],[5.1,.35,.68],[6.33,-.52,.53],[8.21,.29,.8],[9.66,-.34,.67],[12.22,.38,.53]]){let r=ford(d),z=r.z+v*r.width,x=path(z)+d,p=[x,r.h-a*.28,z];m.rock(p,a,a*(.58+eddies()*.4),a*(.72+.31*eddies()),WET_STONE2,.73+.23*eddies(),12,1.11,"outcrop"),wake(m,p,a*.81,1979+Math.floor(d*915),[.995,.101],(x2,z2)=>{let q=x2-path(z2),f4=ford(q),u2=(z2-f4.z)/(f4.width+.27);return f4.h+.025*sin30(q*8.41+u2*4.1)+.025*cos30(q*11.4-u2*8)})}for(let k=0;k<10;k++){let z=130.5+k*.71+(R()-.5)*.17,d=(R()-.5)*.53,height=.34+R()*.18,w=.48+R()*.39,b=.37+R()*.2,p=[path(z)+d,floor(z)-height*.82,z];m.rock(p,w,height,b,STEP,.91+R()*.25,11,k%3===0?.46:.13,"outcrop"),k%2===1&&wetBank(d,z)&&wake(m,p,.48+R()*.14,13805+k*713,[.992,.128],(x,z2)=>{let q=x-path(z2),f4=ford(q),u2=(z2-f4.z)/(f4.width+.27);return f4.h+.025*sin30(q*8.41+u2*4.1)+.025*cos30(q*11.4-u2*8)})}shallowGravel(m,fordBottomAt)}function fern2(m,p,size,kind=FERN2,seat=null){let r=m.R,start=r()*TAU13,shade=.77+.45*r(),count=kind===FERN2?7:5,x=p[0],z=p[2],d=x-path(z),close2=m.nativeFlora&&(kind===FERN2||kind===BUSH)&&bedding(z)&&abs20(d)<4.3,overlap=close2&&reservesFlora(d,z)&&p[1]<groundY(x,z)+.32,graft=close2&&m.planted<16&&(size>.375||overlap)&&packBeddedFlora(m.nativeFlora,p,size,start,kind===BUSH,groundY,seat);for(let i=0;i<count;i++){let a=start+i*2.4,k=size*(.58+.55*r()),pose=k*(.07+.87*r()),tone2=shade*(.78+.4*r()),bend2=k*(.2+r()*.19);!graft&&!overlap&&m.spray(p,a,k,k*(kind===FERN2?.64:.96),pose,kind,tone2,bend2)}graft&&(m.append(graft),m.planted++)}function branchCrossesClimb(a,b,r){if(max20(a[2],b[2])<425||min23(a[2],b[2])>548)return!1;let n=max20(2,Math.ceil(hypot27(...sub8(b,a))/.21));for(let j=0;j<=n;j++){let t=j/n,z=mix(a[2],b[2],t);if(z<425||z>548)continue;let d=abs20(mix(a[0],b[0],t)-path(z)),h=mix(a[1],b[1],t)-floor(z);if(d<limit(z)+r+.18&&h>.76-r&&h<2.1+r)return!0}return!1}function cedar2(m,p,radius,height,near2){let R=m.R,twist=TAU13*R(),contrasting=near2&&p[2]>273&&p[2]<342&&sin30(p[0]*2.19+p[2]*.61)>.39,lean=(R()-.5)*height*(contrasting?.245:.15),extra=(R()-.5)*height*(contrasting?.192:.1),axis=[-.1,.026,.09,.33,.64,.86,1].map((k,i)=>shift3(p,lean*k+sin30(k*8+twist)*k,i===0?-1:k*height,extra*k+.4*k*cos30(k*8))),w=[1.76,1.37,1,.85,.59,.33,.08].map(t=>t*radius),bright=.74+.46*R();if(m.tube(axis,w,BARK2,near2?16:7,bright,0,void 0,!0),near2)for(let i=0;i<7;i++){let a=twist+TAU13*i/7,k=radius*(1.8+R()*1.85),nearGrove=p[2]>271&&p[2]<317,root=[ring(p,a,radius*.54,radius*(nearGrove?1.05:1.86)),ring(p,a+.09,radius*1.13,radius*(nearGrove?.44:.63)),ring(p,a-.19,k*.7,nearGrove?.135:.23),ring(p,a,k,-.11),ring(p,a+.13,k*1.38,-.45)];if(root=root.map((q,j)=>{if(j===0)return q;let d=q[0]-path(q[2]),edge=abs20(d);return q[1]=mix(q[1],groundY(q[0],q[2])+[0,.5,.12,.02,-.21][j],min23(1,j*.4)),edge<1.55&&(q[1]=min23(q[1],floor(q[2])-.12+(j>=3?.08:0))),q}),p[2]>501&&p[2]<520&&radius>.47&&abs20(p[0]-path(p[2]))<6)R(),packRidgeCedarRoot(m,root,radius,{path,limit,groundY},bright);else{let radii=(nearGrove?[.38,.27,.185,.086,.022]:[.44,.35,.25,.12,.029]).map(k2=>k2*radius);if(p[2]>276&&p[2]<316&&radius>=.44&&root[0][2]>274&&root.slice(2).some(q=>abs20(q[0]-path(q[2]))<2.48)){let runner=finishedGroveRunner(root,radii,groundY);m.tube(runner.points,runner.widths,ROOT,8,bright),root[2]=runner.joins[2]}else m.tube(root,radii,ROOT,near2?8:6,bright)}if(i%3===0&&k>.85){let fork=root[2],q=ring(fork,a+.78,k*.43,-.038),r=ring(q,a+.53,k*.36,-.087);for(let t of[q,r])t[1]=min23(t[1],groundY(t[0],t[2])+.013);m.tube([fork,q,r],[radius*.16,radius*.078,.014],ROOT,6,bright*.92)}}let b=near2?8:4;for(let i=0;i<b;i++){let a=twist+2.4*i,mid2=i<2?3:4,primary=axis[mid2],len=(.125+.15*R())*height,start=shift3(primary,0,(R()-.5)*.245*height,0),elbow=ring(start,a+.2,len*.39,len*(R()-.25)*.65),tip2=ring(elbow,a,len*.61,len*(R()-.46)*.56),thick=radius*(.16+.26*R()),routeClear=()=>!branchCrossesClimb(start,elbow,thick)&&!branchCrossesClimb(elbow,tip2,thick*.64);if(!(!routeClear()&&(elbow[1]+=1.26,tip2[1]+=1.63,!routeClear()))){(near2||i<2)&&m.tube([start,elbow,tip2],[thick,thick*.6,.027],LOG2,5,bright*.88),i<3&&near2&&closeTreeTips(p[0]-path(p[2]),p[2],radius)&&sin30(p[2]*.87+p[0]*1.7+i)>.05&&packBranchTips(m,elbow,a+.23,.85+radius*.22,.09,bright*.95,Math.trunc(8393*p[2]+727*p[0]+1157*i),{path,floor,limit});for(let j=0;j<(near2?6:4);j++){let v=a+(j%2?1:-1)*(.6+R()*.9),from=j<2?elbow:tip2,k=.91+R()*2.18,rise2=(R()-.43)*k*1.24,tint=(.76+.72*R())*(i<2?.9:1);if(!branchCrossesClimb(from,ring(from,v,k,rise2),k*.19)&&(m.spray(from,v,k,k*1.12,rise2,j%3===0?NEEDLE2:LEAF5,tint),near2&&j<4)){let q=ring(from,v,k*.65,-.15);branchCrossesClimb(q,ring(q,v-.88,k*.56,.3*k),k*.16)||m.spray(q,v-.88,k*.56,k*.63,.3*k,NEEDLE2,1.18)}}}}if(near2&&radius>.39&&sin30(p[0]*9.1+p[2]*.73)>.51){let a=twist+.83+R()*.74,total=height*(.24+R()*.24),start=axis[3],elbow=ring(start,a,total*.22,total*.26),fork=ring(elbow,a+.24,total*.23,total*.42),tip2=ring(fork,a-.37,total*.16,total*.24);m.tube([start,elbow,fork,tip2],[radius*.48,radius*.31,radius*.15,.017],BARK2,near2?9:6,bright*.92);for(let j=0;j<8;j++){let q=ring(fork,a+j*1.13,.26+R()*1.53,j%3*1.23);m.spray(q,a+j*2.42,1.18+R()*2.22,1.62+R()*.48,.32+R()*.91,j%3===0?NEEDLE2:LEAF5,bright)}}for(let j=0;j<7;j++)m.spray(axis[5],twist+2.4*j,2.6+R(),3.1,(R()-.44)*5,LEAF5,.9+R()*.32);if(mainCedarSite(p[2],p[0]-path(p[2]),radius)){let used=m.ravineBoughTriangles||0,boughs=mainCedarRavineBoughs({p,axis,r:radius,h:height,light:bright},{Mesh,path,limit,floor,groundY,random});boughs.indices.length&&used+boughs.indices.length/3<=5100&&(m.append(boughs),m.ravineBoughTriangles=used+boughs.indices.length/3)}if(ravineDepthSite(p[2],p[0]-path(p[2]),radius)){let used=m.ravineDepthTriangles||0,packet=ravineDepthCanopy({p,axis,r:radius,h:height,light:bright},{Mesh,path,floor,limit,groundY,random,wetBank});packet.indices.length&&used+packet.indices.length/3<=2200&&(m.append(packet),m.ravineDepthTriangles=used+packet.indices.length/3)}if(ravineLeaderSite(p[2],p[0]-path(p[2]),radius)){let used=m.ravineLeaderTriangles||0,crown=ravineCedarLeader({p,lower:axis[5],tip:axis[6],r:radius,h:height,light:bright},{Mesh,path,floor,limit,groundY,random});crown.indices.length&&used+crown.indices.length/3<=2900&&(m.append(crown),m.ravineLeaderTriangles=used+crown.indices.length/3)}}function forest(m,base){let R=m.R,room=(d,z,r)=>{if(z>543||abs20(d)<1.56+r*1.4||z>262&&z<295&&seepDepth(d,z)>.52||z>213&&z<235&&d>0&&d<10||z>101.9&&z<105.4&&d<0&&d>-4.47&&r>.17||z>352&&z<361.4&&d<0&&d>-5.41&&r>.16||z>386.5&&z<392.65&&d>0&&d<4.42&&r>.16||z>405&&z<424&&abs20(d)<5)return!1;if(z>122&&z<144){let w=ford(d);if(abs20(z-w.z)<w.width+1.1+r)return!1}if(z>239&&z<247&&d<-1.6&&d>-6)return!1;if(z<132){let creek=stream(z);if(abs20(d-creek.x)<creek.width+1.1||z>56&&z<88&&abs20(d)<11)return!1}return!0};for(let i=0;i<264;i++){let z=base+SPAN*R(),sign=R()>.5?1:-1,D=1.28+R()**2*16,d=D*sign,point3=[path(z)+d,surface(d,z),z],size=min23(.13+pow2(R(),2.55)*1.65,(D-1.05)*.65);if(z<543&&(z<214||z>234||d<0)&&(z<403||z>425||D>4.2)){let poolNotch=z>274.97&&z<278.1&&d>1.99&&d<3.8&&size>.48,above=z>266&&z<274.9&&d>1.75&&d<4.05&&size>.34||poolNotch?m.n:-1,baseFace=m.m,h=size*(.65+.58*R()),rim=D<5.1&&size>.38&&i%3===1&&z>21?.63:0,reach=size*(.65+.4*R()),pivot=point3[1]-h*.24,fordFace=!1,dryFord=z>123&&z<144&&D>3.35&&size>.2&&!wetBank(d,z,.58);if(size>.37||dryFord){let[x,,zz]=point3,baseHeight=groundY(x,zz),foot=min23(groundY(x-size*.8,zz),groundY(x+size*.8,zz),groundY(x,zz-reach*.76),groundY(x,zz+reach*.76));baseHeight-foot>max20(.59,size*.81)&&(pivot=min23(pivot,foot+h*.48)),dryFord&&baseHeight-foot>max20(.105,size*.39)&&(fordFace=!0,pivot=min23(pivot,baseHeight-h*.25))}let dry2=size>.54&&D>2.2&&!wetBank(d,z,.48),fixed=dry2&&(z>266&&z<315||z>426&&z<532),climbRock=fixed&&D<9.2&&z>426&&z<532&&(D<6.55||i%3!==1)&&(size>.71||D<4.75)&&clearOfClimbTrunks(point3[0],z),exposedBank2=dry2&&z>25&&z<48&&d<-7,joined=z>=51.7&&z<=56.1&&d<-8.1&&d>-11.1&&size>.67,arrival=d<-8.05&&d>-12.65&&size>.4&&z>-9.5&&z<17.2&&!wetBank(d,z,.52),footing2=arrival?min23(pivot,groundY(point3[0],z)-h*.42):joined?min23(pivot,groundY(point3[0]+.43,z+.31)-h*.28):pivot,first=m.m,y=m.rock([point3[0],footing2,z],arrival?size*1.13:joined?size*.84:fordFace?size*1.12:size,arrival?h*.77:joined?h*.48:h,arrival?reach*1.32:joined?reach*1.26:reach,ROCK3,.76+.38*R(),D<6&&size>.3?8:5,rim,arrival?"arrival-face":fordFace?"ford-face":exposedBank2||joined?"bankface":climbRock?"climb-outcrop":fixed?"rockbank":"ground");if(i%8===0&&D<8&&!wetBank(d,z,.27)){let p=[point3[0],y+h*.89,z],scale2=.25+.38*R();climbRock&&(p[1]=groundY(p[0],z)+h*1.2);let seat=climbRock||fordFace||m.nativeFlora&&D<4.3&&bedding(z)?m.solidAt(p,first):null;(climbRock||fordFace)&&(p[1]=max20(groundY(p[0],z),seat??-1/0)-.028),fern2(m,p,scale2,FERN2,seat)}above>=0&&(m.n=above,m.m=baseFace)}if(i<106&&room(d,z,-.36)&&fern2(m,onGround(point3,-.035),(.29+R()*.68)*(z>280&&z<384?1.3:1),R()>.68?BUSH:FERN2),i<62&&z<540&&!wetBank(d,z,.06)){let q=sign*(.75+.55*R());z>18&&(z<56||z>89)&&m.rock([path(z)+q,surface(q,z)-.02,z],.08+.1*R(),.055+.09*R(),.16,z<425?STEP:SCREE,.83+R()*.25,5)}}for(let i=0;i<97;i++){let z=base+SPAN*R(),D=1.8+pow2(R(),1.5)*34,d=(i%2?1:-1)*D,width=.18+pow2(R(),2.4)*(D>15?.65:.86);if(!room(d,z,width)||abs20(d)<7.6&&(z>280.5&&z<295.7||z>298.25&&z<308.3||z>320.3&&z<332.2)&&(sin30(z*.91+d*.56)>.11||d>1.61&&z>289&&z<304))continue;let pos=onGround([path(z)+d,0,z]),first=m.n,last2=m.m;cedar2(m,pos,width,10+6*width+8*R(),D<9);let rillWindow=width<.51&&d>1.99&&d<3.49&&(z>267.4&&z<269.9||z>276&&z<278.3),rockyRim=width>.34&&d>13.4&&d<19.8&&z>80.3&&z<87.1;rillWindow||rockyRim||z<150&&D>4&&steepRoot(pos[0],z,width,groundY)?(m.n=first,m.m=last2):m.stems.push([pos[0],pos[2],width])}for(let j=0;j<4;j++){let z=base+SPAN*R(),d=(j%2?1:-1)*(3+R()*7),run=3.1+R()*5;if(!room(d,z,.3)||z+run>544)continue;let a=onGround([path(z)+d,0,z],.14),b=onGround([path(z+run)+d,0,z+run],.08),c=onGround(shift3(a,.28,0,1.25),.17),elbow=onGround(shift3(c,(b[0]-c[0])*.53,0,(b[2]-c[2])*.53),.15);m.tube([a,c,elbow,b],[.32,.29,.235,.18],LOG2,8),m.tube([c,shift3(c,d>0?-.82:.85,1,.5)],[.13,.04],LOG2,5)}if(base<137)for(let j=0;j<57;j++){let z=base+SPAN*R(),r=stream(z),d=r.x+(R()-.5)*r.width*2.4;if(z>129||abs20(d)<1.6&&!(z>58&&z<86))continue;let a=.15+1.25*pow2(R(),2);m.rock([path(z)+d,r.h-a*.41,z],a,a*(.71+.73*R()),a*.86,ROCK3,.75+R()*.33,8)}}function litter(m,base){let R=random(base*47+194);for(let i=0;i<260;i++){let z=base+R()*SPAN;if(z>542||z<17||z>54&&z<90)continue;let d=(R()<.5?1:-1)*(R()*.84+.5);if(wetBank(d,z,.14))continue;let p=[path(z)+d,surface(d,z)+.046,z],a=R()*TAU13,l=.042+.105*R(),shade=R();z>273&&z<319?i%3===0&&abs20(d)>limit(z)*.83&&l>.062&&packTreadLeaf(m,p[0],z,a,l*.94,shade,groundY):i%2===0&&l>.051&&packTreadLeaf(m,p[0],z,a,l*1.18,shade,groundY,(x,z2)=>z2>17&&!boardwalkAt(z2)&&!wetBank(x-path(z2),z2,.12))}let nativeFloor=0;for(let j=0;j<80;j++){let z=base+R()*SPAN;if(z>541||z>54&&z<89||z>215&&z<230)continue;let d=(R()<.5?1:-1)*(1.21+R()**2*2.8);if(wetBank(d,z,.14))continue;let p=[path(z)+d,surface(d,z)-.03,z],k=.13+R()*.51,foreground=m.nativeFlora&&bedding(z)&&abs20(d)<3.69,overlap=foreground&&reservesFlora(d,z),rillView=foreground&&d>1.38&&d<3.01&&z>266&&z<280.2,graft=(rillView||foreground&&z>264&&z<311&&abs20(d)<2.46)&&!overlap&&k>.36&&nativeFloor<4&&packBeddedFlora(m.nativeFlora,p,k*.93,TAU13*abs20(sin30(z*3.853+d*.72)),j%3===2,groundY);for(let q=0;q<5;q++){let a=TAU13*R(),rise2=k*(.38+R()*.8),shade=.94+.5*R();!graft&&!overlap&&(!rillView||q===0||q===2)&&m.spray(p,a,k*.87,k*.57,rise2,q%2?FERN2:BUSH,shade,k*.22)}graft&&(m.append(graft),nativeFloor++)}}function footway(m,base){let R=m.R;for(let s=0;s<SPAN*4;s++){let z=base+s*.25,centre=path(z),height=floor(z);if(s%4===0&&(z>=51&&z<55||z>=89&&z<93)&&approachRail(m,z,{path,floor,groundY}),boardwalkAt(z)){let suspension=z>=55,width=suspension?1.46:1.83,wobble=.008*sin30(z*19.4)+.004*cos30(z*27.6),grade=(floor(z+.13)-floor(z-.13))*.07+.006*sin30(z*8.2);if(plank(m,{x:centre,y:height+wobble,z,w:width+R()*.055,d:.218+.011*R(),shade:.77+.25*R(),bend:grade,span:suspension}),s%4===0)if(suspension)bridgeStation(m,z,{path,floor,groundY});else for(let sign of[-1,1]){let p=[centre+sign*(width/2-.055),height,z];(z===-5||z===16)&&packEntryEnd(m,z===-5?-5:17,sign,{path,floor,groundY}),s%8===0&&(packEntryRailCoupling(m,p,sign),packEntryPost(m,p,groundY,11*R()));for(let h of[1,.49,-.11])R(),packEntryBeam(m,z,h,sign,{path,floor})}}else if(s%2===0&&z>17&&z<425){let discard=kusugawaSegment(z),n=m.n,f4=m.m;if(z>260&&z<329){let Q=random(824733+Math.round(z*132)),exposure=.53+.32*sin30(z*.762)+.15*sin30(z*1.81),side2=Q()<.5?-1:1,d=side2*(.51+Q()*.63);if(Q()>.29-exposure*.22){let r=.15+Q()**1.62*.42,h=r*(.44+.23*Q()),sink=h*(.51+Q()*.31),stretch=r*(.66+.65*Q()),shade=.66+.22*Q(),q=treadStonePose(d,z,r,h,stretch);m.rock(onGround([path(q.z)+q.d,0,q.z],-sink-q.sink),q.rx,q.ry,q.rz,ROCK3,shade,8,.27)}if(Q()>.73&&exposure>.43){let trace=(q,t,lift)=>onGround([path(z+t)+q,0,z+t],lift);m.tube([trace(d*2.03,-.36,-.185),trace(d*1.06,-.13,-.071),trace(d*.65,.18,-.036),trace(d*.22,.38,-.096)],[.163,.093,.049,.012],ROOT,8,.83,0,Q()*11)}continue}let rise2=floor(z+.3)-floor(z-.3);if((z<130||z>137.2)&&(rise2>.082||R()<.23)){let d=R()*.84-.42,k=.26+R()*.15;if(z>143&&z<409&&R()<.13){let s2=R()<.5?1:-1,fork=(d2,lift,dz)=>[path(z+dz)+d2,surface(d2,z+dz)+lift,z+dz],start=fork(s2*1.59,-.113,-.46),curve6=fork(s2*.73,-.065,-.09),tip2=fork(-s2*1.37,-.094,-.31),wood=(points,radii,sides2,shade)=>{z>237.5&&z<263?compactCedarRib(m,points,radii,shade,groundY,11*R()):m.tube(points,radii,ROOT,sides2,shade)};wood([start,curve6,fork(0,-.048,.22),fork(-s2*.54,-.013,.076),tip2],[.226,.145,.076,.059,.026],9,.83+R()*.23),R()<.65&&wood([curve6,fork(s2*.92,-.031,.38),fork(s2*1.61,-.081,.98)],[.081,.047,.016],6,.83+R()*.25)}else{let giant=R()<.46,px=giant?.65+R()*.39:.31+R()*.36,pin=protectsCedarFooting(z)?giant?.156:.102:0,base2=approachZ(z)?groundY(centre+d,z)-k*.97:height-(giant?.208:.234)-pin;if(m.rock([centre+d,base2,z],px,k,.25+R()*.24,STEP,.77+.29*R(),giant?9:7),!giant||R()<.65){let x=centre-Math.sign(d)*(.45+R()*.35);m.rock([x,approachZ(z)?groundY(x,z+.19)-k*.72:height-.159-(pin>0?.088:0),z+.19],.23+R()*.42,k*.76,.26+R()*.16,STEP,.62+.39*R(),8)}}}discard&&(m.n=n,m.m=f4)}}}function roughClimb(m,base){if(base+SPAN<=425||base>=548)return;let R=random(249013+base*5561),z0=max20(base,425),zn=min23(base+SPAN,548),at=(d,z,y=0)=>onGround([path(z)+d,0,z],y);for(let z=z0+.32+R()*.43;z<zn;z+=.29+R()**.78*.91){let fade=scramble(z),s=R()>.5?1:-1,eroded=.56+.28*sin30(z*.625+s*.7)+.16*cos30(z*1.848),d=s*(.21+.95*R()**.83);if(R()>.16||eroded>.59){let cluster=1+Math.floor(R()*4*(.53+eroded));for(let j=0;j<cluster;j++){let zz=z+(R()-.5)*.42,dd=d+(R()-.5)*.69,size=.059+.32*R()**1.78,h=size*(.29+.47*R());m.rock(at(dd,zz,-h*(.56+.13*R())),size,h,size*(.48+.82*R()),SCREE,.62+.34*R(),size>.18?9:6)}}if(fade>.2&&eroded>.57&&R()<.34&&abs20(d)>.54){let slab2=.3+R()*.38,h=slab2*(.43+.57*R()),dz=z+(R()-.5)*.44,side2=s*(.72+R()*.7);m.rock(at(side2,dz,-h*.72),slab2,h,slab2*(.76+R()*.72),SCREE,.82+.18*R(),11,R()*.49)}if(fade>.08&&R()<.28){let lead=at(s*(1.21+R()*.52),z+.29,-.16),curve6=at(s*(.5+R()*.25),z,-.075),elbow=at((R()-.5)*.37,z-.23,-.058),tail=at(-s*(.61+R()*.54),z-(.46+R()*.41),-.12);m.tube([lead,curve6,elbow,tail],[.147,.112,.064,.021],ROOT,8,.71+.29*R()),R()<.7&&m.tube([curve6,at(s*.29,z+.19,-.039),at(s*.52,z+.66,-.083)],[.06,.044,.013],ROOT,6,.79+.23*R())}if(R()<.24&&fade>.2){let d0=s*(.56+R()*.23);litterPile(m,at(d0,z),.15+.16*R(),5+Math.round(R()*4))}}for(let[z,d,size]of[[454.5,-.54,.49],[474.1,.62,.47],[491.7,-.46,.57],[501.3,.62,.58],[506.8,-.43,.44],[514.27,-.63,.52],[523.13,.66,.63],[533.6,-.55,.4]]){if(z<z0||z>=zn)continue;let h=size*(.52+.11*R()),point3=at(d,z,-h*.58);m.rock(point3,size,h,size*(.95+R()*.37),SCREE,.76+.17*R(),12,.85),m.rock(at(d*1.47,z-.24,-h*.68),size*.65,h*.89,size*.54,ROCK3,.73,10,.74);let root=at(d*1.89,z+.71,-.08),bridge=at(d*.79,z+.22,-.079),tip2=at(-d*.36,z-.18,-.074);m.tube([root,bridge,tip2],[size*.24,size*.105,.022],ROOT,9,.78+.06*R())}}function oldGrowth(m,d,z,height,lean){let R=m.R,p=onGround([path(z)+d,0,z],-.28),w=.87+height*.025,s=Math.sign(d),axis=[p,shift3(p,s*.14,height*.065,-.04),shift3(p,s*.36,height*.163,-.03),shift3(p,s*.4+lean*.11,height*.34,.15),shift3(p,lean*.57,height*.53,.29),shift3(p,lean*.71,height*.73,.52),shift3(p,lean,height*.9,.81),shift3(p,lean*1.1,height,1)];m.tube(axis,[1.37,1.06,.87,.68,.56,.41,.27,.06].map(t=>w*t),OLD_CEDAR,16,.71+.12*R(),1.09);let start=axis[2],b=shift3(start,-s*1.09,height*.084,.64),fork=shift3(b,-s*.58,height*.16,1.03),u2=shift3(fork,s*.36,height*.15,.57),v=shift3(fork,-s*.52,height*.11,1.13);m.tube([start,b,fork,u2],[w*.48,.43,.2,.086],OLD_CEDAR,12,.81),m.tube([b,fork,v],[w*.32,.26,.07],OLD_CEDAR,10,.83);for(let i=0;i<8;i++){let a=i*2.4+.24*R(),r=(1.15+R())*w,from=ring(axis[1],a,w*.56,-.14),hinge=ring(p,a,r*.77,.09);hinge[1]=groundY(hinge[0],hinge[2])+.2;let tail=ring(p,a+.11,r*1.4,0);tail[1]=groundY(tail[0],tail[2])-.2,abs20(tail[0]-path(tail[2]))>1.53&&m.tube([from,hinge,tail],[w*.25,w*.14,.023],ROOT,8,.73+.18*R(),.91)}for(let j=0;j<26;j++){let a=j*2.393+R()*.74,point3=j%6<2?shift3(fork,0,.3+1.24*R(),0):axis[4+j%3],l=1.17+R()*2.74;m.spray(ring(point3,a,.39+R()*1.38,.56*R()),a,l,l*(.84+.22*R()),(R()-.42)*1.77,j%3===1?BROADLEAF:j%3===2?LEAF5:NEEDLE2,.77+.326*R(),.17+.32*R())}}function summitCrown(m,p,size,stem){let R=m.R,base=shift3(p,(R()-.5)*size*.71,size*(.58+R()*.27),(R()-.5)*size),foot=onGround(p,-.14),joint=shift3(p,.06,.44*size,0);stem?m.tube([foot,joint,base],[.13*size,.081*size,.032*size],ROOT,7,.7):m.tube([foot,joint,base],[.077*size,.048*size,.024*size],ROOT,5,.68,0,p[0]*.09);let t=TAU13*R(),n=stem?8:6,phase2=.72+R()*.37;for(let i=0;i<n;i++){let a=t+i*2.41+R()*.55,w=size*(.28+.34*R()**1.25),q=ring(base,a,i===0?0:size*(.17+.51*R()),i===0?size*.28:(R()-.52)*size*.64);if(m.rock(q,w*.62,w*(.22+.28*R()),w*(.41+.37*R()),CROWN,phase2*(.72+R()*.21),8),p[2]<566&&i>0){let fork=shift3(base,0,-size*.12,0);m.tube([fork,q],[size*.043,size*.017],ROOT,5,.69,0,i*.3)}let close2=stem||p[2]<563;for(let k=0;k<(close2?10:5);k++){let t2=a+k*2.39+.84*R(),l=w*(.49+.64*R()),h=ring(q,t2,w*(.16+R()*.56),w*(.16+.62*R()));if(m.spray(h,t2-.32,l,l*(.88+R()*.55),(R()-.56)*l*.76,BROADLEAF,phase2*(.74+.48*R()),l*(.1+R()*.29)),close2&&k%3===0){let point3=ring(h,t2,l*.37,l*.12),blade2=l*(.18+.18*R());leafBlade(m,point3,t2+.72,blade2,blade2*.31,blade2*.14,FROND,phase2*(.88+.3*R()))}}}}function graniteShelf(m,h){let shelf=[];for(let j=0;j<=27;j++){let row=[],r=j/27;for(let i=0;i<104;i++){let a=i*TAU13/104,lobe=(1+.077*cos30(a*3+.18)+.031*cos30(5*a-1.7))*r,x=5.31*sin30(a)*lobe,front=cos30(a),rear=1-smooth(-.92,-.38,front),z=(front>0?2.2:3.64)*front*lobe+.018-rear*lobe*lobe*(.64+.108*sin30(a*6)+.08*cos30(a*9)),seam=smooth(.74,.98,sin30(x*1.45+z*.64+.37*sin30(z*1.7)))*.049,fracture=abs20(z-(x*.391-.86+.16*sin30(x*1.57+.11*(z+552)))),fissure=(1-smooth(.02,.127,fracture))*smooth(-4.62,-3.87,x)*(1-smooth(1.94,2.59,x)),rough=.062*sin30(x*1.113+z*2.1)*sin30(z*1.53-.6*x)-seam-.081*fissure,contact=smooth(.48,.94,r)*rear,rounded=(.66+.25*sin30(a-.4)+.11*sin30(a*7))*mix(smooth(.76,1,r),smooth(.5,.99,r),rear)+contact*(.09*x+.06*sin30(a*11)),veins=z+x*.329+.13*sin30(x*1.13+z*.67),surfacePlate=smooth(-.61,-.49,veins)*(1-smooth(.06,.27,veins)),tipPlate=smooth(.7,.83,veins)*(1-smooth(1.18,1.35,veins)),overlap=smooth(-4.93,-4.18,x)*(1-smooth(-2.77,-2.47,x)),split=abs20(x+3.15+.18*z+.18*cos30(z*1.4)),hardEdge=overlap*smooth(-2.79,-1.37,z)*(1-smooth(.12,.99,z)),face2=(.068*surfacePlate-.051*tipPlate+.269*hardEdge-.125*(1-smooth(.054,.22,split))*hardEdge)*(1-smooth(.79,1,r)),roll=.041*sin30(x*1.63+z*.81)*(1-smooth(.76,1,r)),y=h+.16-.26*r*r-rounded+rough+face2+roll;row.push([x,y,552+z])}shelf.push(row)}for(let j=0;j<=27;j++)for(let i=0;i<104;i++){let a=(i+1)%104,b=(i+104-1)%104,along2=sub8(shelf[j][a],shelf[j][b]),out=sub8(shelf[min23(27,j+1)][i],shelf[max20(0,j-1)][i]),q=m.point(shelf[j][i],j?cross11(out,along2):up2,GRANITE2,1,0,0);if(j){let next=i===103?q-i:q+1;m.cell(q-104,next-104,next,q)}}let rim=shelf[27],footing2=rim.map(([x,y,z],i)=>{let a=i*TAU13/104,ledge2=.19+.13*cos30(7*a),q=[x+ledge2*sin30(a),y,z+ledge2*cos30(a)];return q[1]=min23(y-.18,groundY(q[0],q[2])-.31),q}),broken=rim.map((p,i)=>{let b=footing2[i],w=.38+.12*sin30(i*.38)+.067*cos30(i*1.3);return[mix(p[0],b[0],.82),mix(p[1],b[1],w),mix(p[2],b[2],.82)]});for(let i=0;i<104;i++){let k=(i+1)%104;rim[i][1]-footing2[i][1]<.31&&rim[k][1]-footing2[k][1]<.31||(m.rect(rim[i],rim[k],broken[k],broken[i],GRANITE2,.86+.096*cos30(i*.89)),m.rect(broken[i],broken[k],footing2[k],footing2[i],GRANITE2,.71+.081*cos30(i*.95)))}}function perch(axis,radii,x,side2){for(let i=1;i<axis.length;i++){let a=axis[i-1],b=axis[i];if(x<min23(a[0],b[0])||x>max20(a[0],b[0]))continue;let t=(x-a[0])/(b[0]-a[0]),r=mix(radii[i-1],radii[i],t);return[x,mix(a[1],b[1],t)+r*.68,mix(a[2],b[2],t)+clamp(side2,-r*.32,r*.32)]}return axis[0]}function sights(m,base,yakusugi,named){let here=z=>z>=base&&z<base+SPAN;if(here(8)&&cedar2(m,[path(8)+3.1,surface(3.1,8),8],1.17,19,!0),here(162)&&yakusugi)m.append(placeYakusugi(yakusugi,0,groundY));else if(here(162)){let p=[path(162),floor(162),162],left=shift3(p,-2,0,0),right=shift3(p,2.2,0,0);cedar2(m,onGround(left),1.05,21,!0);let arch=[onGround(left,-.48),shift3(left,.2,2.3,0),shift3(p,-.56,3.32,0),shift3(p,.58,3.22,0),shift3(right,-.58,2,0),onGround(right,-.43)],widths=[1.04,.64,.69,.52,.57,.95];m.tube(arch,widths,LOG2,11);for(let j=0;j<11;j++){let x=p[0]+m.R()*2.2-1,side2=-.35+m.R()*.67;fern2(m,perch(arch,widths,x,side2),.32+m.R()*.43)}}if(here(222)&&hutGeometry(m,{path,floor,groundY}),here(243)&&yakusugi)m.append(placeYakusugi(yakusugi,1,groundY));else if(here(243)){let p=[path(244)+-2.98,surface(-2.98,244),244];cedar2(m,p,1.42,22,!0);let R=m.R,hub=shift3(p,.2,12.4,.4);for(let j=0;j<7;j++){let a=TAU13*j/7,k=1.23+R()*1.22,top=10.6+R()*4.8,q=ring(hub,a,k*.42,.77+R()),r=ring(q,a,k*.78,top*.52),tip2=ring(r,a,k*.37,top*.52);m.tube([hub,q,r,tip2],[.46,.36,.23,.045],BARK2,9,.86+R()*.25);for(let i=0;i<6;i++)m.spray(ring(r,a,.8+i*.21,1.13*i),a+i*2.4,2.2+R()*1.35,2.04+R()*.67,.32+R()*1.34,i%2?LEAF5:NEEDLE2,1.06)}for(let j=0;j<9;j++){let a=TAU13*R(),q=ring(p,a,1.9+R()*1.45,.1),d2=q[0]-path(q[2]);abs20(d2)>1.1&&fern2(m,[q[0],surface(d2,q[2]),q[2]],.54+R()*.64)}}if(here(285)){let R=m.R;for(let i=0;i<24;i++){let z=286+R()*13,d=-2.58-R()**1.5*5.36,point3=[path(z)+d,surface(d,z),z],k=.31+R()*.88;i%2===0&&(m.rock(shift3(point3,0,-.26*k,0),k,k*(.55+R()*.75),k*.92,ROCK3,.86+R()*.32,11,.81,"rockbank"),mossMat(m,shift3(point3,0,-.02,0),k*.91,k*.7,1.13,i%4===0)),fern2(m,point3,.3+R()*.69)}let a0=(d,z,y)=>[path(z)+d,surface(d,z)+y,z],axis=[a0(-3.05,286.93,.46),a0(-3.7,287.84,.62),a0(-4.15,289.26,.51),a0(-3.64,290.72,.52),a0(-3.28,292.71,.44),a0(-2.54,294.87,.22)],sizes=[.68,.72,.62,.55,.49,.29],logIndex=m.n;m.tube(axis,sizes,LOG2,16,.92,1);let loft=17;packNurseShelves(m,logIndex,loft,STRIDE4,groundY);let photos=[[.03,.16],[.49,.72],[.81,.46]];for(let i=0;i<axis.length-1;i++)for(let j=0;j<loft-1;j++){let pa=(logIndex+i*loft+j)*STRIDE4,qa=pa+STRIDE4*loft,ra=qa+STRIDE4;if(!(m.v[pa+4]<.04||sin30(i*1.7+j*.94)>.79))for(let[f4,g]of photos){let at=[0,1,2].map(k=>(1-f4)*m.v[pa+k]+f4*mix(m.v[qa+k],m.v[ra+k],g)),N2=unit11(...[3,4,5].map(k=>(1-f4)*m.v[pa+k]+f4*mix(m.v[qa+k],m.v[ra+k],g))),size=(.057+R()**1.58*.18)*(1+.21*sin30(i+j));m.tuft(shift3(at,N2[0]*.012,N2[1]*.012,N2[2]*.012),N2,size,.65+.33*R(),Math.round(R()*823641))}}let p=axis[0],forward=unit11(...sub8(axis[1],p)),side2=cross11(up2,forward),crown=cross11(forward,side2),around=(a,r,slide)=>p.map((v,j)=>v+r*(cos30(a)*side2[j]+sin30(a)*crown[j])+forward[j]*slide),center=around(0,0,.041),cut=sizes[0]*.96;for(let i=0;i<21;i++){let a=TAU13*i/21,b=TAU13*(i+1)/21,ra=cut*(.88+.105*cos30(5*a)),rb=cut*(.88+.105*cos30(5*b)),split=.042*sin30(a*11+2)+.14*R()**2,l=around(a,ra,-split),r=around(b,rb,.04*sin30(b*11)),curl=around(a+.08,ra*(.88+.2*R()),-split-.1-R()*.27),mid2=around(a+.07,ra*(.4+.17*R()),.04*sin30(a*4));m.rect(center,l,mid2,r,SPLINTER,.57+.29*R()),i%4!==0&&m.rect(l,r,curl,mid2,SPLINTER,.7+.2*R()),sin30(a)>.19&&i%2===0&&m.tuft(l,unit11(...sub8(l,center)),.115,.83+i/70,435+i*743)}for(let j=0;j<12;j++){let a=.27+j*2.39,pos=around(a,cut*(.27+.22*R()),-.023-R()*.032),t=.033+.09*R();leafBlade(m,pos,a*.67,t,t*(.23+.17*R()),t*.33,FROND,.65+.43*R(),-.3)}let stump=axis[2],branch=shift3(stump,-.73,.35,.2);m.tube([stump,branch,shift3(branch,-.63,.25,-.28)],[.24,.17,.072],ROOT,9,.83,.68),m.rock(shift3(axis[1],.52,-.26,.02),.68,.49,.79,ROCK3,.81,11,1.18),m.rock(shift3(axis[4],-.31,-.18,-.16),.82,.51,.69,ROCK3,.78,10,.94);for(let k=1;k<axis.length;k++){let at=shift3(axis[k],k%2?.12:-.24,sizes[k]*.82,-.065);if(fernShape(m,at,.58+R()*.43,k<=2,.81+.18*R()),k%2){let p2=shift3(at,-.37,-.17,.17),size=.32+R()*.31,seat=m.nativeFlora?m.solidAt(p2,max20(0,m.m-24e3)-max20(0,m.m-24e3)%3):null;fern2(m,p2,size,FERN2,seat)}}for(let i=0;i<4;i++){let z=287.23+i*1.07,d=-2.15-i*.23;litterPile(m,a0(d,z,0),.23+.08*R(),11)}}if(here(296.6)&&(oldGrowth(m,-5.77,296.6,15.7,-.9),oldGrowth(m,6.44,304.1,18.9,.43)),here(295)){let p=[path(295)+3.6,surface(3.6,295),295];cedar2(m,p,1.43,23,!0);let branch=[shift3(p,0,5,.3),shift3(p,-3,4.4,-.7),shift3(p,-6.1,4.51,-.1),shift3(p,-9.8,5.8,-1.1)],widths=[.52,.31,.22,.09];m.tube(branch,widths,LOG2,8);for(let j=0;j<17;j++){let x=p[0]-m.R()*6,side2=m.R()-.95;fern2(m,perch(branch,widths,x,side2),.45)}}if(here(356)&&named){for(let i of[0,1])m.append(placeNamedTree(named,i,groundY));namedTreePlaque(m,353.98,-2.04,67,groundY)}else if(here(356)){let a=[path(357)+-2.53,surface(-2.53,357),357],b=[path(361)+2.86,surface(2.86,361),361];cedar2(m,a,.98,23.4,!0),cedar2(m,b,1.17,20.4,!0);for(let j=0;j<22;j++){let t=m.R(),q=m.R()*2+.16,s=j%2?-1:1,e=s*(1.48+.41*q),pz=355+t*9,at=[path(pz)+e,surface(e,pz)-.03,pz];j%6===0?fernShape(m,at,.35+q*.17,!1,.85):fern2(m,at,.21+q*.16)}}if(here(390)&&named&&(m.append(placeNamedTree(named,2,groundY)),namedTreePlaque(m,387.83,2.07,68,groundY)),here(414)){rootedSaddle(m,{path,floor,groundY,limit,random,cedar:cedar2,fern:fern2}),saddleRestDressing(m,{path,floor,groundY,limit,random});let p=[path(420)-1.86,floor(420),420];m.box(shift3(p,.24,1.46,0),1.18,.3,.12,WOOD4),m.box(shift3(p,-.14,1.12,0),1,.23,.12,WOOD4);let face2=(dx,y,w,h,s)=>m.rect(shift3(p,dx-w,y+h,-.064),shift3(p,dx+w,y+h,-.064),shift3(p,dx+w,y-h,-.064),shift3(p,dx-w,y-h,-.064),SIGN,s);face2(.24,1.46,.54,.125,1),face2(-.14,1.12,.43,.096,.6)}if(here(552)){let h=floor(552),R=m.R,before=m.m;graniteShelf(m,h);let last2=m.m,shelfTop=bedSamples(m,before,last2,k=>k===GRANITE2,547,557);summitShoulder(m,{floor,groundY,END:552,shelfTop});for(let[x,d,rx,rz]of[[-4.8,-.61,1.32,1.38],[-3.46,1.06,.85,.72],[4.93,1.18,.64,.57],[4.65,-2.35,.94,1.54],[1.9,-2.6,1.12,.62]])m.rock([x,h-.94-R()*.45,552+d],rx,.41+.29*R(),rz,TALUS,.8+.11*R(),13);for(let s of[-1,1])for(let i=0;i<60;i++){let z=541+14*R(),d=s*(2.7+R()*2.5);if(z>552-2.9&&abs20(d)<4.8)continue;let size=.59+R()*.51;if(i%4===0)fern2(m,[path(z)+d,groundY(path(z)+d,z),z],size*.64,BUSH);else for(let q=0;q<22;q++)R()}summitHeath(m,{path,groundY,shelfTop,END:552,random}),summitChips(m,{path,limit,groundY,shelfTop,random});for(let i=0;i<81;i++){let z=552+1.42+R()**1.22*26.9,d=-5.53-.31*(z-552)-R()**1.41*12.2;if(z<552+3.1&&d>-5.6)continue;let root=[path(z)+d,surface(d,z)-.08,z],size=(.53+R()**1.3*1.32)*(1+.037*max20(0,z-552));summitCrown(m,root,size,i%4===0||z<560&&i%2===0)}summitRemnants(m,{path,groundY});for(let i=0;i<9;i++)R();for(let k=0;k<43;k++){let z=553+R()**1.41*20.4,d=-4.4-R()**1.2*13.2,p=[path(z)+d,surface(d,z)-.08,z];if(fern2(m,p,.61+R()*.77,BUSH),k===12&&z>556&&d<-11){let q=shift3(p,-.39,2.68,.16),tip2=shift3(q,.34,2.68+R()*.7,-.19);m.tube([p,q,tip2],[.31,.175,.038],SNAG2,8,.72+R()*.27);for(let j=0;j<3;j++){let a=R()*TAU13,start=shift3(q,0,.48+j*.59,0);m.tube([start,ring(start,a,.61+j*.17,.19),ring(start,a+.11,1.06+j*.2,.49)],[.091,.048,.009],SNAG2,6,.9)}}}}}function chunk(i,nativeFlora=null,yakusugi=null,named=null){let m=new Mesh(121031+i*11593),base=SPAN*i;m.stems=[];let useNative=Array.isArray(nativeFlora)&&(bedding(base+.001)||bedding(base+SPAN-.001)||bedding(base+SPAN*.5));return m.nativeFlora=useNative?nativeFlora:null,terrain(m,base),base<552&&(footway(m,base),stoneWalk(m,base,SPAN,{path,floor,groundY,wetBank}),packKuguriTimbers(m,base,SPAN,{path,floor,groundY}),treadRoots(m,base,SPAN,{groundY,random},wetBank),roughClimb(m,base),scrambleRibs(m,base,SPAN,{path,floor,limit,groundY,random}),forest(m,base),litter(m,base),waterways(m,base),shelterSprigs(m,base),dressFordBank(m,base,SPAN,{path,groundY,wetBank,random}),mossSeep(m,base,SPAN,{path,groundY,random})),sights(m,base,yakusugi,named),arrivalGarden(m,base,SPAN,{groundY,wetBank,random}),paintAncientGrove(m,base,{path,floor,limit,groundY,random,fern:fern2,nativeFlora:useNative}),packEntryBluffs(m,base,SPAN,{path,groundY,wetBank,random}),packEntryRaincourse(m,base,SPAN,{path,groundY,stream}),packCreekGarden(m,base,SPAN,{path,limit,groundY,wetBank,random}),packEntryBankPlants(m,base,SPAN,{path,limit,groundY,wetBank}),{...m.pack(),stems:m.stems}}function hash(x,y){let h=Math.imul(79847,x)^Math.imul(234791,y);return h=Math.imul(h^h>>>15,73244475),((h^h>>>13)>>>0)/4294967296}function noise(x,y){let u2=Math.floor(x),v=Math.floor(y),a=smooth(0,1,x-u2),b=smooth(0,1,y-v);return mix(mix(hash(u2,v),hash(u2+1,v),a),mix(hash(u2,v+1),hash(u2+1,v+1),a),b)}var anboCenter=z=>13.6+21*sin30(z*.017+1.6)+8.5*sin30(z*.055+.13)+.097*(z-201),anboElevation=z=>-36-.065*(z-115)+2.7*sin30(.025*(z-70));function landscape(){let m=new Mesh(529,153e3),slices=600,rows4=39,layers2=[[43,-31,17,.62],[116,-34,35,.98],[291,-14,66,1],[635,36,99,1.38],[1020,89,107,1.24],[1750,94,148,1.37]];for(let k=0;k<layers2.length;k++){let[radius,h,depth,size]=layers2[k],offset=k*4.81,points=[];for(let j=0;j<=rows4;j++){let list2=[];for(let i=0;i<slices;i++){let a=i*TAU13/slices,dx=sin30(a),dz=cos30(a),peak=a2=>Math.exp(-a2*a2),front=Math.atan2(dx,dz),t=j/rows4,fold=.32*sin30(5*a+offset)+.25*sin30(13*a-offset*.48)+.07*sin30(22*a+offset),rise2=k===3?1.13*peak((front-.145)/.245)+.3*peak((front+.51)/.35):k===2?.22+abs20(dx)*.8:k<2?abs20(dx)*1.3-.25:.44,r=radius*(.35+t*.96+fold*.23),x=r*dx,z=r*dz,channel2=sin30(4*a-offset)*.12,tt=t-.69-.08*sin30(3*a+offset)-.039*sin30(9*a-offset),detail=0;for(let b=1;b<=32;b*=2){let stream2=.4-abs20(noise((x/radius*6+offset+tt*.7)*b,z/radius*7*b)-.5),ridge=.32-abs20(noise((a*6.1-tt*1.9+channel2+offset)*b,t*2.6*b)-.5);detail+=(stream2*.36+ridge*.29)/pow2(b,.79)}let shape2=h+depth*(rise2+fold*.48+detail-size*2.27*abs20(tt)),low=-(.48*radius+38),y=mix(low,shape2,smooth(0,.55,t)*(1-smooth(.78,1,t)));if(k<4&&z>49&&z<406){let d=abs20(x-anboCenter(z)),channel3=band(49,71,343,406,z)*(1-smooth(6.3,65+z*.091,d)),riverbed=anboElevation(z)-.51+max20(0,d-3.9)*(.61+.4*fold);y=mix(y,mix(riverbed,min23(y+6,riverbed),smooth(12,60,d)),channel3)}list2.push([x,y,z+552])}points.push(list2)}for(let j=0;j<=rows4;j++)for(let i=0;i<slices;i++){let q=(i+1)%slices,r=(i+slices-1)%slices,tangent=sub8(points[j][q],points[j][r]),radial=sub8(points[min23(rows4,j+1)][i],points[max20(0,j-1)][i]),n=cross11(radial,tangent),a=m.point(points[j][i],n,RIDGE,1,k,i/slices);if(j){let b=i===slices-1?a-i:a+1;m.cell(a-slices,b-slices,b,a)}}}for(let i=0;i<=174;i++){let a=i/174,z=68+a*280,x=anboCenter(z),bend2=(anboCenter(z+.29)-anboCenter(z-.29))/.58,y=anboElevation(z)+.13+min23(a,1-a)*.23,width=(.43+.13*sin30(z*.135)+.14*cos30(z*.061))*band(.23,.36,.88,1,a)*(.2+.8*(1-band(.46,.51,.57,.63,a))),r=m.n;for(let j of[-1,1])m.point([x+j*width,y,552+z-j*bend2*width],up2,ANBO,1,j,a);i&&m.cell(r-2,r-1,r+1,r)}return m.pack()}function detailWindow(z,low=!1){let i=Math.floor(z/DETAIL_SPAN),radius=low?1:2;return Array.from({length:radius*2+1},(_,n)=>i+n-radius).filter(k=>k>=-2&&k<=Math.floor(552/DETAIL_SPAN))}function leafBlade(m,p,a,length,width,rise2,kind,l,roll=0){let tip2=ring(p,a,length,rise2),mid2=ring(p,a,length*.56,rise2*.56+.066*length),b=ring(mid2,a+PI15/2,width,width*roll),c=ring(mid2,a-PI15/2,width*.86,-width*roll);m.rect(p,b,tip2,mid2,kind,l),m.rect(p,mid2,tip2,c,kind,l*.84)}function fernShape(m,p,size,density,shade){let R=m.R,base=TAU13*R(),selector=R(),type=selector<.28?1:selector>.83?2:0,count=density?7:5;for(let j=0;j<count;j++){let a=base+2.38*j+R()*.3,l=size*(.5+R()*.6),r=(type===1?.2:.42)+R()*.47,f4=u2=>ring(p,a,u2*l,l*(sin30(u2*PI15*(type===2?.69:.91))*r+u2*(type===2?.48:.14))),stems=[f4(0),f4(.28),f4(.66),f4(1)];m.tube(stems,[.012,.009,.006,.002].map(k=>k*size),FROND,3,shade*1.13);let slots2=type===1?density?7:5:density?10:7;for(let k=1;k<=slots2;k++){let t=k/(slots2+1),at=f4(t),span=l*max20(.02,((type===1?.23:.14)+.08*sin30(t*PI15))*(1-t*.61));for(let s of[-1,1]){let dir2=a+s*(.88+(1-t)*.43),w=span*(.67+.45*R()),h=w*(.52-.56*t),wide=type===1?.26+.16*R():.105+.1*R();if(leafBlade(m,at,dir2,w,w*wide,h,FROND,shade*(.79+.34*R())*(type===1?1.01:.94),.58*Math.sin(t*TAU13+s)),density&&type!==1&&k<7&&R()<.52){let q=ring(at,dir2,w*.39,h*.82);leafBlade(m,q,dir2-s*.8,w*.37,w*.075,w*.06,FROND,shade*.82)}}}leafBlade(m,f4(.84),a,l*.19,l*.04,.035,FROND,shade*1.15)}}function mossMat(m,p,rx,rz,strength,rich){let R=m.R,n=rich?12:7;for(let j=0;j<n;j++){let a=TAU13*R(),r=R()**.74,q=shift3(p,rx*cos30(a)*r,0,rz*sin30(a)*r),d=q[0]-path(q[2]),s=(.045+R()**1.46*.16)*strength;if(q[1]=surface(d,q[2])+s*.04,m.rock(q,s,s*(.31+R()*.54),s*(.7+R()*.52),MOSS2,.74+.54*R(),5),rich&&j%3===0&&m.tuft(shift3(q,0,s*.57,0),up2,s*.44,.76+.58*R(),Math.floor(R()*11243731)),rich&&j%3===0){let plant=shift3(q,0,s*.51,0);leafBlade(m,plant,a+.7,s*1.15,s*.17,s*.62,MOSS2,1.14)}}}function litterPile(m,p,radius,count){let R=m.R;for(let j=0;j<count;j++){let a=R()*TAU13,r=R()**1.04*radius,q=ring(p,a,r,.023),d=q[0]-path(q[2]);q[1]=surface(d,q[2])+.023+R()*.016;let l=.04+.129*R()**1.6,w=l*(.14+.2*R()),heading2=a+3*R(),lift=.009+R()*.016,tint=R(),curl=R()-.5;q[2]>273&&q[2]<319?j%3!==1&&packTreadLeaf(m,q[0],q[2],heading2,l*.94,tint,groundY):!boardwalkAt(q[2])&&j%4!==1&&packTreadLeaf(m,q[0],q[2],heading2,l*1.1,tint,groundY,(x,z)=>z>17&&!boardwalkAt(z)&&!wetBank(x-path(z),z,.09))}}function wetWood(m,z,low){let R=m.R,suspension=z>52,width=suspension?1.46:1.83,height=floor(z),center=path(z),material=suspension?FIXING:PEBBLE;for(let s of[-1,1]){let d=s*(width*.33+R()*.033);if(m.rock([center+d,height-.004,z],.025+.008*R(),.012,.021,FIXING,1.1,6),z%(suspension?1:2)===0){let p=[center+s*(width*.5-.037),height,z];if(suspension){let n=m.n,face2=m.m;for(let h of[.49,1.002])m.box(shift3(p,0,h,0),.087,.099,.098,material,1.08),m.rock(shift3(p,-s*.048,h,0),.017,.026,.024,FIXING,.78,5);z>55&&z<89&&(m.n=n,m.m=face2)}else{for(let j=0;j<(low?3:5);j++){let u2=.34+j*.115+R()*.09,q=shift3(p,-s*.048,u2,(R()-.5)*.047);m.rock(q,.019+R()*.027,.032+R()*.039,.028,MOSS2,.82+.3*R(),6,0,"attached")}m.box(shift3(p,-s*.015,1.016,0),.151,.046,.147,22,.72,R()*.06)}}}if(R()<.42&&!suspension){let p=[center+(R()-.5)*1.4,height+.008,z+.09];leafBlade(m,p,R()*TAU13,.11+R()*.1,.028,.021,DRY_LEAF,.83+.3*R())}}function closeDetail(tile,low=!1,nativeFlora=null){let useNative=Array.isArray(nativeFlora),m=new Mesh(928316+tile*10861,low?4500:12e3),R=m.R,base=tile*DETAIL_SPAN,rich=!low,byTrail=(d,z,y=0)=>onGround([path(z)+d,0,z],y);for(let i=0;i<(rich?85:49);i++){let z=base+(i+R())*DETAIL_SPAN/(rich?85:49),garden=band(241,275,382,403,z),bridge=band(49,55,89,97,z),edge=smooth(531,548,z),s=R()>.5?1:-1,d=s*(1.1+R()**1.9*(rich?7:5.35)),habitat=.53+.27*sin30(z*.73+s*4.16)+.16*cos30(d*1.8+z*.27);if(edge>.78){if(i%4===0&&abs20(d)>2.6){let h=floor(z),top=min23(h+.01,surface(d,z)),size=.19+R()**1.55*.55;m.rock([path(z)+d,top-.135,z],size,.17+R()*.16,size*1.44,TALUS,.78+R()*.28,11),z<=552&&abs20(d)>3.25&&R()<.65&&fernShape(m,byTrail(d,z,-.025),.37+R()*.44,!1,.86)}else if(i%3===1&&z<552&&abs20(d)<2.8){let a=.075+R()*.2;m.rock(byTrail(d,z,-.038),a,.045+R()*.035,a*1.2,TALUS,1+R()*.3,7)}continue}if(z>55&&z<89&&abs20(d)<2.7||z>212&&z<231&&d>0&&abs20(d)<10||z>400&&z<424&&abs20(d)>3.1&&R()<.68)continue;let nearRiver=wetBank(d,z,.25);if((i%5===1||nearRiver)&&(!nearRiver||bridge<.78)){let a=.038+R()**2*.27,p=byTrail(d,z,a*.08);m.rock(p,a,a*(.42+R()*.66),a*(.64+R()*.72),PEBBLE,.78+R()*.39,rich?7:6)}if(!nearRiver){if(habitat+.245*garden>.605&&abs20(d)>1.43&&i%2===0){let p=byTrail(d,z);mossMat(m,p,.34+R()*.57,.19+R()*.49,.79+R()*.59,rich&&abs20(d)<3.37)}if(z>17&&bridge<.4&&i%4===0&&habitat>.51){let d0=s*(limit(z)+.13+R()*.63);litterPile(m,byTrail(d0,z),.17+R()*.3,rich?11:5)}if(abs20(d)>1.54&&i%(rich?7:11)===2&&habitat+.36*garden>.47){let p=byTrail(d,z,-.04),size=(.39+R()**1.3*.72)*(1+.21*garden),hidden=useNative&&reservesFlora(d,z),verts=m.n,faces2=m.m,graft=!hidden&&useNative&&m.planted<(low?3:5)&&size>.49&&packBeddedFlora(nativeFlora,p,size,TAU13*Math.abs(sin30(z*2.3+d)),!1,groundY);fernShape(m,p,size,rich&&abs20(d)<3.8,.76+.42*R()),rich&&abs20(d)<2.9&&R()<.46&&fernShape(m,byTrail(d+s*.38,z+.34),size*.66,!1,1.09),(hidden||graft)&&(m.n=verts,m.m=faces2),graft&&(m.append(graft),m.planted++)}if(z>92&&z<527&&i%12===3&&abs20(d)>1.42&&abs20(d)<4.5){let a=TAU13*R(),p=byTrail(d,z,.078),k=.46+.97*R(),q=ring(p,a,k,.05),r=ring(p,a+.32,k*.43,.066),conform=x=>{let w=x[0]-path(x[2]);return x[1]=surface(w,x[2])+.04,abs20(w)<limit(x[2])&&(x[1]=min23(x[1],floor(x[2])+.02)),x};m.tube([p,conform(r),conform(q)],[.065,.042,.01],PEBBLE,5,.75)}}}for(let i=0;i<DETAIL_SPAN*(rich?4:2);i++){let z=base+i*(rich?.25:.5);(z>=-5&&z<17||z>=55&&z<=89)&&wetWood(m,z,low)}return m.pack()}var{sin:sin31,cos:cos31,PI:PI16,abs:abs21,hypot:hypot28}=Math,allowed=z=>z>=170&&z<190||z>=250&&z<320||z>=340&&z<390,empty=()=>({vertices:new Float32Array(0),indices:new Uint32Array(0)});function pathLeafDrift(tile,lite){let start=tile*DETAIL_SPAN,end=start+DETAIL_SPAN;if(!allowed(start+DETAIL_SPAN*.5))return empty();let R=random(274229^tile*1810032173),v=[],ix=[],valid2=(x,z)=>{let d=x-path(z),w=limit(z);return allowed(z)&&z>start+.015&&z<end-.015&&abs21(d)>w*.5&&abs21(d)<1.24&&!wetBank(d,z,.1)};for(let i=0;i<(lite?8:19);i++){let z=start+.45+(i+R()*.83)*9.1/(lite?8:19),side2=R()<.5?-1:1,center=path(z)+side2*(.69+.27*R()),tilt=(R()-.5)*1.94+side2*.35,abundance=3+Math.floor(R()*5);for(let j=0;j<abundance;j++){let f4=R(),xx=center+side2*(.17*f4-.07)+(R()-.5)*.095,zz=z+(R()-.5)*.44,angle=tilt+(R()-.5)*3.1,dx=sin31(angle),dz=cos31(angle),len=.047+.113*R()**1.1,wide=len*(.18+.19*R()),curl=.005+.02*R()**1.9,twist=(R()-.5)*.47,shade=.48+.36*R(),type=R()<.64?56:57,pts=[];for(let row=0;row<5;row++){let s=row*.25,taper=.061+.939*sin31(PI16*s)**1.15;for(let k=-1;k<=1;k++){let a=len*(s-.5),b=wide*taper*(k+twist*sin31(s*PI16)),X2=xx+a*dx+b*dz,Z=zz+a*dz-b*dx;if(!valid2(X2,Z))continue;let Y=groundY(X2,Z)+.006+curl*(.14+.6*s*s+.17*abs21(k))+.007*taper*(k===0?1:0);pts.push([X2,Y,Z])}}if(pts.length!==15)continue;let base=v.length/STRIDE4;for(let row=0;row<5;row++)for(let k=0;k<3;k++){let p=pts[row*3+k],a=pts[row*3+Math.max(0,k-1)],b=pts[row*3+Math.min(2,k+1)],low=pts[Math.max(0,row-1)*3+k],high=pts[Math.min(4,row+1)*3+k],u2=b.map((x,i2)=>x-a[i2]),w=high.map((x,i2)=>x-low[i2]),n=[u2[1]*w[2]-u2[2]*w[1],u2[2]*w[0]-u2[0]*w[2],u2[0]*w[1]-u2[1]*w[0]],h=(hypot28(...n)||1)*(n[1]<0?-1:1);if(v.push(...p,...n.map(x=>x/h),type,shade,k*.5,row*.25),row&&k){let q=base+row*3+k;ix.push(q-4,q-3,q,q-4,q,q-1)}}}}return{vertices:new Float32Array(v),indices:new Uint32Array(ix)}}function addPathLeafDrift(old,tile,lite){let leaves2=pathLeafDrift(tile,lite);if(!leaves2.indices.length)return old;let vertices=new Float32Array(old.vertices.length+leaves2.vertices.length);vertices.set(old.vertices),vertices.set(leaves2.vertices,old.vertices.length);let indices=new Uint32Array(old.indices.length+leaves2.indices.length);indices.set(old.indices);let off=old.vertices.length/STRIDE4;for(let j=0;j<leaves2.indices.length;j++)indices[old.indices.length+j]=leaves2.indices[j]+off;return{vertices,indices}}var clamp5=x=>Math.min(.984,Math.max(.016,x)),point=(x,y)=>[clamp5(x),clamp5(y)];function broadleafCrown(seed2,fullness=0){let r=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,center=t=>point(.5+.033*Math.sin(t*6.1)-.021*Math.sin(t*12),.017+.955*t),stem=Array.from({length:19},(_,i)=>center(i/18)),axes2=[];for(let i=0;i<22;i++){let t=.052+.039*i+(r()-.5)*.039,a=center(t),s=i%7===1||i%7===2||i%7===4?-1:1,ext=(.1+.34*r())*(.64+.36*Math.sin(t*Math.PI)**.58)+.036,reach=(.073+.116*r())*(1-.61*t),b=point(a[0]+s*ext*.37,a[1]+reach*.13+(r()-.5)*.056),c=point(a[0]+s*ext,a[1]+reach),leaves2=[],count=4+Math.floor(5*r());for(let j=0;j<count;j++){let u2=.1+.84*(j+.36+.32*r())/count,v=1-u2,root=[v*v*a[0]+2*u2*v*b[0]+u2*u2*c[0],v*v*a[1]+2*u2*v*b[1]+u2*u2*c[1]],sin41=j%2?-1:1,cluster=.5+.5*Math.sin(i*.83+j*.69+.85),length=(.087+.077*r())*(.94-.4*u2)*(1+fullness*(.088+.195*cluster)),dx=s*length*(.39+.77*r()),tip2=point(root[0]+dx,root[1]+sin41*length*(.39+.51*r())),width=(.174+.156*r())*(1+fullness*(.055+.16*cluster)),kink=(r()-.5)*.54;leaves2.push({root,tip:tip2,width,kink,u:u2})}axes2.push({a,b,c,leaves:leaves2,width:.0087-.0041*t})}return{stem,axes:axes2}}function paintBroadleafCrown(g,seed2,fullness=0){let cv=([x,y])=>[256*x,256*y],{stem,axes:axes2}=broadleafCrown(seed2,fullness);g.beginPath(),g.moveTo(...cv(stem[0]));for(let at of stem.slice(1))g.lineTo(...cv(at));g.lineWidth=2.9,g.stroke();for(let{a,b,c,leaves:leaves2,width}of axes2){g.beginPath(),g.moveTo(...cv(a)),g.quadraticCurveTo(...cv(b),...cv(c)),g.lineWidth=256*width,g.stroke();for(let{root,tip:tip2,width:width2,kink}of leaves2){let[x,y]=cv(root),[ex,ey]=cv(tip2),dx=ex-x,dy=ey-y,baseX=x+.17*dx,baseY=y+.17*dy;g.beginPath(),g.moveTo(x,y),g.lineTo(baseX,baseY),g.lineWidth=.91,g.stroke(),g.beginPath(),g.moveTo(baseX,baseY);let right=width2*(1+kink),left=width2*(1-kink);g.bezierCurveTo(x+dx*.29-dy*right,y+dy*.29+dx*right,x+dx*.74-dy*right*.81,y+dy*.74+dx*right*.81,ex,ey),g.bezierCurveTo(x+dx*.85+dy*left*.52,y+dy*.85-dx*left*.52,x+dx*.34+dy*left,y+dy*.34-dx*left,baseX,baseY),g.fill()}}}var point2=(x,y)=>[Math.max(.013,Math.min(.987,x)),Math.max(.013,Math.min(.987,y))],curve4=(a,b,c,t)=>point2((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]);function cedarNeedleWhorls(seed2){let random2=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,at=t=>point2(.495+.044*Math.sin(t*5.3)+.014*Math.sin(t*11.1),.017+.951*t),spine=Array.from({length:19},(_,i)=>at(i/18)),sprays=[];for(let j=0;j<25;j++){let t=.049+j*.0361+(random2()-.5)*.02,s=j%5===2||j%5===3||j%5===4&&random2()<.55?-1:1,root=at(t),breadth=(.13+.34*random2())*(.49+.51*Math.sin(Math.PI*t)**.48),tip2=point2(root[0]+s*breadth,root[1]+(.089+.154*random2())*(1-.66*t)),bent=point2(root[0]+s*breadth*.31,root[1]+(.043+.039*random2())*(.23+random2())),twigs=[],whorl=3+j%3;for(let k=0;k<whorl;k++){let u2=.12+(k+.39+.29*random2())*.85/whorl,a=curve4(root,bent,tip2,u2),sgn=k%2?-1:1,l=(.044+.085*random2())*(.96-.47*u2),c=point2(a[0]+s*l*(.75+.37*random2()),a[1]+sgn*l*(.41+.39*random2())),b=point2(a[0]+s*l*.35,a[1]+sgn*l*.18),pins=[],n=7+Math.floor(5*random2());for(let m=0;m<n;m++){let f4=(m+.58)/n,p=curve4(a,b,c,f4),r=(.015+.027*random2())*(1-.44*f4),rotate=m%2?-1:1,finish=point2(p[0]+s*r*(.56+.48*random2()),p[1]+rotate*r*(.83+.65*random2())),elbow=point2(p[0]+s*r*.31,p[1]+rotate*r*.62);pins.push({a:p,b:elbow,c:finish,w:.0107+.0067*random2()})}twigs.push({root:a,bent:b,tip:c,pins,width:.0035+.0018*random2()})}sprays.push({root,bent,tip:tip2,twigs,width:.0045+.0022*(1-t)})}return{spine,sprays}}function paintCedarNeedles(g,seed2){let to=([x,y])=>[2+507*x,2+507*y],stem=(a,b,c,w)=>{g.beginPath(),g.moveTo(...to(a)),g.quadraticCurveTo(...to(b),...to(c)),g.lineWidth=w*507,g.stroke()},{spine,sprays}=cedarNeedleWhorls(seed2);g.beginPath(),g.moveTo(...to(spine[0]));for(let p of spine.slice(1))g.lineTo(...to(p));g.lineWidth=4.9,g.stroke();for(let{root,bent,tip:tip2,width,twigs}of sprays){stem(root,bent,tip2,width);for(let t of twigs){stem(t.root,t.bent,t.tip,t.width);for(let{a,b,c,w}of t.pins){let dir2=c[1]>=a[1]?1:-1,shoulder=point2(b[0]+dir2*w,b[1]+w*.29);g.beginPath(),g.moveTo(...to(a)),g.quadraticCurveTo(...to(shoulder),...to(c)),g.quadraticCurveTo(...to(b),...to(a)),g.fill()}}}}var clamp6=(v,a,b)=>Math.max(a,Math.min(b,v)),mix11=(a,b,t)=>a+(b-a)*t,mainSpine=t=>[.49+.032*Math.sin(t*4.3)-.022*t,.018+.953*t];function treeSpray(seed2){let R=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,p=(x,y)=>[clamp6(x,.023,.977),clamp6(y,.014,.985)],along2=(a,k,b,t)=>p((1-t)**2*a[0]+2*(1-t)*t*k[0]+t*t*b[0],(1-t)**2*a[1]+2*(1-t)*t*k[1]+t*t*b[1]),out=[],spine=t=>p(...mainSpine(t));for(let j=0;j<12;j++){let t=.07+j*.071+(R()-.5)*.04,side2=j%4===1||j%4===2?-1:1,a=spine(t),dx=side2*(.18+.252*R())*(.62+.38*Math.sin(Math.PI*t)),b=p(a[0]+dx,a[1]+.118+.13*R()),k=p(a[0]+dx*.67,a[1]+.013+.055*R()),blades=[],broad=j===1||j===5||j===8||j===11;out.push({a,k,b,blades,width:.0043-.0016*t});for(let n=0;n<12;n++){let u2=(n+.55)/12+(R()-.5)*.043,root=along2(a,k,b,u2),sign=n%2===0?-1:1,len=(.053+(broad?.056:.039)*R())*(1-.42*u2);blades.push({a:root,b:p(root[0]+side2*(.3+.53*R())*len,root[1]+sign*len*(.57+.34*R())),width:broad?.267+.13*R():.107+.073*R(),roll:(R()-.5)*.31})}for(let h=0;h<3;h++){let a2=along2(a,k,b,.22+.245*h+R()*.13),s=h===1?-1:1,e=p(a2[0]+dx*(.18+.15*R()),a2[1]+s*(.043+.077*R())),k2=p(mix11(a2[0],e[0],.42),mix11(a2[1],e[1],.65)+.014),f4=[];for(let i=0;i<8;i++){let u2=(i+.75)/8.4,q=along2(a2,k2,e,u2),len=(.04+.048*R())*(1-.43*u2);f4.push({a:q,b:p(q[0]+side2*len*(.48+.42*R()),q[1]+len*(i%2?-.66:.7)),width:broad?.271+.153*R():.131+.07*R(),roll:(R()-.5)*.38})}out.push({a:a2,k:k2,b:e,blades:f4,width:.0024})}}return out}function paintTreeSpray(ctx,seed2){let point3=([x,y])=>[11+490*x,10+490*y],optical=v=>"rgb(255,255,"+Math.round(v)+")";ctx.strokeStyle=optical(51),ctx.beginPath(),ctx.moveTo(...point3(mainSpine(0)));for(let j=1;j<=36;j++)ctx.lineTo(...point3(mainSpine(j/36)));ctx.lineWidth=2.7,ctx.stroke();for(let{a,k,b,width,blades}of treeSpray(seed2)){ctx.beginPath(),ctx.moveTo(...point3(a)),ctx.quadraticCurveTo(...point3(k),...point3(b)),ctx.lineWidth=490*width,ctx.stroke();for(let leaf2 of blades){let[x,y]=point3(leaf2.a),[a2,b2]=point3(leaf2.b),dx=a2-x,dy=b2-y,u2=leaf2.width*(1+leaf2.roll),v=leaf2.width*(1-leaf2.roll);ctx.beginPath(),ctx.moveTo(x,y),ctx.bezierCurveTo(x+dx*.32-dy*u2,y+dy*.32+dx*u2,x+dx*.83-dy*u2*.51,y+dy*.83+dx*u2*.51,a2,b2),ctx.bezierCurveTo(x+dx*.76+dy*v*.66,y+dy*.76-dx*v*.66,x+dx*.25+dy*v,y+dy*.25-dx*v,x,y),ctx.fillStyle=optical(192+28*Math.sin(x*.11+y*.29)),ctx.fill(),ctx.save(),ctx.clip(),ctx.strokeStyle=optical(68),ctx.lineWidth=Math.max(.54,Math.min(1.67,Math.hypot(dx,dy)*.04)),ctx.beginPath(),ctx.moveTo(x,y),ctx.quadraticCurveTo(x+.52*dx-dy*leaf2.roll*.14,y+.52*dy+dx*leaf2.roll*.14,x+.87*dx,y+.87*dy),ctx.stroke(),ctx.restore()}}}var windTreeSites=Object.freeze([Object.freeze({z:524.08,d:2.45,scale:.87,yaw:.13})]),windTreeNear=z=>z>496&&z<549,kinds=new Set([31,32,37,38,49,51]),stride=10;function decodeWindTree(buffer){let d=new DataView(buffer);if(d.byteLength<64||d.byteLength>244e3||d.getUint32(0)!==1498108978||d.getUint16(4,!0)!==1||d.getUint16(6,!0)!==18)throw Error("Ridge tree header");let n=d.getUint32(8,!0),faces2=d.getUint32(12,!0);if(n<20||n>12500||faces2<3||faces2>31500||faces2%3||16+n*18+faces2*2!==d.byteLength)throw Error("Ridge tree counts");let vertices=new Float32Array(n*stride),indices=new Uint32Array(faces2),p=16;for(let a=0;a<vertices.length;a+=stride,p+=18){let x=d.getInt16(p,!0)/2048,y=d.getInt16(p+2,!0)/2048,z=d.getInt16(p+4,!0)/2048,A2=d.getInt16(p+6,!0),B=d.getInt16(p+8,!0),C3=d.getInt16(p+10,!0),n2=Math.hypot(A2,B,C3),k=d.getUint8(p+12);if(Math.abs(x)>4.5||Math.abs(z)>3.5||y<-.92||y>8.1||n2<1e4||!kinds.has(k))throw Error("Ridge tree vertex");vertices.set([x,y,z,A2/n2,B/n2,C3/n2,k,d.getUint8(p+13)/255,d.getUint16(p+14,!0)/65535,d.getUint16(p+16,!0)/65535],a)}for(let i=0;i<faces2;i++,p+=2){let index=d.getUint16(p,!0);if(index>=n)throw Error("Ridge tree index");indices[i]=index}return{vertices,indices}}function placeWindTree({vertices:src,indices},site,groundY2){let vertices=new Float32Array(src),origin=path(site.z)+site.d,level=groundY2(origin,site.z),s=Math.sin(site.yaw),c=Math.cos(site.yaw);for(let a=0;a<src.length;a+=stride){let x=origin+site.scale*(c*src[a]-s*src[a+2]),z=site.z+site.scale*(s*src[a]+c*src[a+2]),y=src[a+1],bedding2=1-smooth(.17,1.14,y),settle=groundY2(x,z)-level;vertices.set([x,level+settle*bedding2+y*site.scale-.052,z,c*src[a+3]-s*src[a+5],src[a+4],s*src[a+3]+c*src[a+5]],a)}return{vertices,indices}}async function loadWindTree(){try{let r=await fetch(new URL("./flora/wind-tree.ykd?v=20261219.2",import.meta.url));return r.ok?decodeWindTree(await r.arrayBuffer()):null}catch{return null}}var snagSites=Object.freeze([Object.freeze({z:561.7,d:-8.66,scale:1,yaw:.112})]),snagNear=z=>z>531,decodeSnag=decodeWindTree,placeSnag=placeWindTree;async function loadSnag(){try{let r=await fetch(new URL("./flora/taikoiwa-snag.ykd?v=20261219.3",import.meta.url));return r.ok?decodeSnag(await r.arrayBuffer()):null}catch{return null}}var ravineBoughSites=Object.freeze([Object.freeze({z:83.97,d:-6.57,a:-.2,s:1.14})]),ravineBoughNear=z=>z>59&&z<99,STRIDE5=10,kinds2=new Set([40,42,43]);function decodeRavineBough(buffer){let v=new DataView(buffer);if(v.byteLength<30||v.byteLength>243e3||v.getUint32(0)!==1498563121)throw Error("Ravine bough header");let n=v.getUint32(4,!0),m=v.getUint32(8,!0);if(n<1400||n>9300||m<3800||m>34890||m%3||12+18*n+2*m!==v.byteLength)throw Error("Ravine bough counts");let vertices=new Float32Array(n*STRIDE5),indices=new Uint32Array(m);for(let i=0;i<n;i++){let at=12+18*i,x=v.getInt16(at,!0),y=v.getInt16(at+2,!0),z=v.getInt16(at+4,!0),u2=v.getInt16(at+6,!0),w=v.getInt16(at+8,!0),p=v.getInt16(at+10,!0),len=Math.hypot(u2,w,p),kind=v.getUint8(at+12);if(Math.abs(x)>3250||Math.abs(z)>3250||y<-1170||y>7e3||len<22e3||!kinds2.has(kind))throw Error("Ravine bough vertex");vertices.set([.001*x,.001*y,.001*z,u2/len,w/len,p/len,kind,v.getUint8(at+13)/255,v.getUint16(at+14,!0)/65535,v.getUint16(at+16,!0)/65535],i*STRIDE5)}for(let i=0;i<m;i++){let q=v.getUint16(12+18*n+2*i,!0);if(q>=n)throw Error("Ravine bough index");indices[i]=q}return{vertices,indices}}function placeRavineBough({vertices,indices},site,ground){let{z,d,a,s}=site,c=Math.cos(a),q=Math.sin(a),X2=path(z)+d,y0=ground(X2,z)-.14,out=new Float32Array(vertices);for(let i=0;i<vertices.length;i+=STRIDE5){let[u2,y,v,nx,ny,nz]=vertices.subarray(i,i+6),Z=z+(q*u2+c*v)*s,x=X2+(c*u2-q*v)*s,adjust=(1-smooth(.008,.67,y))*(ground(x,Z)-y0-.14);out.set([x,y0+y*s+adjust,Z,nx*c-nz*q,ny,nx*q+nz*c],i)}return{vertices:out,indices}}async function loadRavineBough(){try{let r=await fetch(new URL("./flora/ravine-bough.ykd?v=20261219.3",import.meta.url));return r.ok?decodeRavineBough(await r.arrayBuffer()):null}catch{return null}}var columns=768,rows2=160,stride2=10,sectorWidth=48,nearEnd=20;function partitionRelief({vertices,indices}){if(indices.length!==columns*(rows2-1)*6||vertices.length!==columns*rows2*stride2)return{vertices,indices};let ordered=new Uint32Array(indices.length),sections=[],terminal=0;function direction(col){let q=(24*columns+col%columns)*stride2,x=vertices[q],z=vertices[q+2]-552,H=Math.hypot(x,z);return[x/H,z/H]}function radius(row){let q=row*columns*stride2;return Math.hypot(vertices[q],vertices[q+2]-552)}for(let[low,high]of[[0,nearEnd],[nearEnd,rows2-1]]){let r0=radius(low)-.15,r1=radius(high)+.15;for(let i=0;i<columns;i+=sectorWidth){let first=terminal,[x0,z0]=direction(i),[x1,z1]=direction(i+sectorWidth),H=Math.hypot(x0+x1,z0+z1),mx=(x0+x1)/H,mz=(z0+z1)/H,cosArc=mx*x0+mz*z0-11e-5;for(let j=low;j<high;j++){let offset=(j*columns+i)*6;ordered.set(indices.subarray(offset,offset+sectorWidth*6),terminal),terminal+=sectorWidth*6}let y0=1/0,y1=-1/0;for(let row=low;row<=high;row++)for(let col=i;col<=i+sectorWidth;col++){let y=vertices[(row*columns+col%columns)*stride2+1];y0=Math.min(y0,y),y1=Math.max(y1,y)}sections.push({first,count:terminal-first,r0,r1,y0,y1,x0,z0,x1,z1,mx,mz,cosArc})}}return{vertices,indices:ordered,sections}}function reliefSupport(s,x,y,z){let h=Math.sqrt(x*x+z*z),edge=Math.max(x*s.x0+z*s.z0,x*s.x1+z*s.z1),forward=x*s.mx+z*s.mz>=h*s.cosArc?h:edge;return(forward>=0?s.r1:s.r0)*forward+y*(y>=0?s.y1:s.y0)}function visibleRelief(section,eye,F,R,U,lx,ly){let ez=eye[2]-552,inside=(x,y,z)=>reliefSupport(section,x,y,z)-x*eye[0]-y*eye[1]-z*ez>=-.43;if(!inside(F[0],F[1],F[2]))return!1;for(let q of[-1,1]){let a=q*lx,b=q*ly;if(!inside(F[0]+R[0]*a,F[1]+R[1]*a,F[2]+R[2]*a)||!inside(F[0]+U[0]*b,F[1]+U[1]*b,F[2]+U[2]*b))return!1}return!0}var readyRidge=z=>z>514,fallbackRidge=z=>z>523,ridgePrep=z=>z>500&&!fallbackRidge(z);var stride3=10,allowed2=new Set([41,43,51,58]),placements2=[[271.58,-1.96,.89,-.47],[277.42,2.45,.78,1.09]],wetFernSites=Object.freeze(placements2.map(([z,d,scale2,yaw])=>Object.freeze({z,d,scale:scale2,yaw}))),wetFernNear=z=>wetFernSites.some(site=>Math.abs(z-site.z)<25);function decodeWetFern(array){let d=new DataView(array);if(d.byteLength<60||d.byteLength>248e3||d.getUint32(0)!==1498105393||d.getUint16(4,!0)!==1||d.getUint16(6,!0)!==18)throw Error("Wet fern header");let n=d.getUint32(8,!0),count=d.getUint32(12,!0);if(!n||n>12e3||count<3||count%3||count>36900||16+n*18+count*2!==d.byteLength)throw Error("Wet fern counts");let vertices=new Float32Array(n*stride3),indices=new Uint32Array(count),p=16;for(let a=0;a<vertices.length;a+=stride3,p+=18){for(let j=0;j<3;j++){let x2=d.getInt16(p+j*2,!0)/1e3;if(Math.abs(x2)>1.8)throw Error("Wet fern bounds");vertices[a+j]=x2}let x=d.getInt16(p+6,!0),y=d.getInt16(p+8,!0),z=d.getInt16(p+10,!0),length=Math.hypot(x,y,z),kind=d.getUint8(p+12);if(length<2e4||!allowed2.has(kind))throw Error("Wet fern attributes");vertices.set([x/length,y/length,z/length,kind,d.getUint8(p+13)/255,d.getUint16(p+14,!0)/65535,d.getUint16(p+16,!0)/65535],a+3)}for(let j=0;j<count;j++,p+=2){let value=d.getUint16(p,!0);if(value>=n)throw Error("Wet fern index");indices[j]=value}return{vertices,indices}}function placeWetFern(geometry,site,groundY2){let{vertices:mesh,indices}=geometry,vertices=new Float32Array(mesh),centre=path(site.z)+site.d,level=groundY2(centre,site.z),s=Math.sin(site.yaw),c=Math.cos(site.yaw),stretch=site.scale;for(let i=0;i<mesh.length;i+=stride3){let[x,y,z,nx,ny,nz,kind]=mesh.subarray(i,i+7),a=centre+stretch*(c*x-s*z),b=site.z+stretch*(s*x+c*z),bedding2=kind===41||kind===43?.82:clamp((.34-y)/.48,0,1),land=groundY2(a,b);vertices.set([a,level+(land-level)*bedding2+y*stretch-.032,b,c*nx-s*nz,ny,s*nx+c*nz],i)}return{vertices,indices}}async function loadWetFern(){try{let r=await fetch(new URL("./flora/wet-fern.ykd?v=20261219.2",import.meta.url));return r.ok?decodeWetFern(await r.arrayBuffer()):null}catch{return null}}var sevenTile=(i,span)=>i*span>=216&&(i+1)*span<=288,mossTile=(i,span)=>i*span>=288&&(i+1)*span<=336,columns2=5,rows3=3,slots=columns2*rows3,centerBin=x=>x<-12?0:x<-5?1:x<5?2:x<12?3:4;function partitionSevenRoute(tile,i,span,stride4){if(!sevenTile(i,span)&&!mossTile(i,span))return tile;let{vertices,indices}=tile,{ordered,opaque}=packLayers(vertices,indices),firstZ=i*span,center=path(firstZ+.5*span),tag=new Uint8Array(opaque/3),counts=new Uint32Array(slots);for(let k=0;k<opaque;k+=3){let a=ordered[k]*stride4,b=ordered[k+1]*stride4,c=ordered[k+2]*stride4,x=(vertices[a]+vertices[b]+vertices[c])/3-center,z=(vertices[a+2]+vertices[b+2]+vertices[c+2])/3,row=Math.max(0,Math.min(rows3-1,Math.floor((z-firstZ)*rows3/span))),spot=columns2*row+centerBin(x);counts[spot]+=3,tag[k/3]=spot}let write=new Uint32Array(slots),starts=new Uint32Array(slots),lo=new Float32Array(slots*3).fill(1/0),hi=new Float32Array(slots*3).fill(-1/0);for(let k=1;k<slots;k++)write[k]=starts[k]=starts[k-1]+counts[k-1];let result=new Uint32Array(indices.length);for(let k=0;k<opaque;k+=3){let spot=tag[k/3],first=write[spot],q=spot*3;for(let j=0;j<3;j++){let id=ordered[k+j],a=id*stride4;result[first+j]=id;for(let s=0;s<3;s++){let v=vertices[a+s],b=q+s;v<lo[b]&&(lo[b]=v),v>hi[b]&&(hi[b]=v)}}write[spot]+=3}result.set(ordered.subarray(opaque),opaque);let opaqueCuts=[];for(let k=0;k<slots;k++)if(counts[k]){let at=3*k,l=Array.from(lo.subarray(at,at+3)),h=hi.subarray(at,at+3),bounds=l.map((v,j)=>(v+h[j])*.5).concat(l.map((v,j)=>(h[j]-v)*.5+.66));opaqueCuts.push({bounds,first:starts[k],count:counts[k]})}return{...tile,indices:result,cutOpaque:opaque,opaqueCuts}}var cuts=[[1.51,-11.96,1.44,1.13,1.03,.13],[4.66,-12.13,2.69,2.14,1.71,-.27],[8.01,-11.94,2.28,2.26,1.67,.19],[12.11,-12.53,1.93,1.88,1.05,.08],[16.08,-11.88,1.53,1.63,1.18,-.32],[20.41,-12.43,2.06,2.13,1.23,.33],[50.24,-11.88,1.3,1.53,.92,.33],[54.24,-11.64,2.64,2.83,1.14,.12],[57.76,-11.91,2.01,1.64,1.39,-.26],[61.45,-11.42,2.16,1.92,1.08,.41],[54.02,7.31,2.38,1.73,.93,.33],[58.2,10.87,3.1,3.3,1.72,-.26],[60.51,12.85,3.21,3.9,2.55,.41],[63.29,13.71,3.4,4.85,2.39,-.24],[65.45,13.4,2.37,2.92,1.96,.31],[68.1,15.63,3.44,3.91,2.33,.5],[70.33,16.39,3.98,2.49,2.74,.28],[75.17,16.34,3.15,3.17,1.81,-.19],[80.16,15.8,2.83,2.95,1.65,-.3],[85.77,15.01,2.64,2.96,1.93,-.21],[58.85,-13.66,3.38,2.98,2.5,.5],[61.24,-15.39,2.86,3.25,2.55,.49],[64.6,-16.14,3.32,3.75,2.14,-.08],[67.9,-12.55,2.32,2.2,1.52,.29],[71.38,-12.81,2.91,3.62,1.84,-.5],[74.44,-13.85,4.62,4.14,2.99,.12],[78.77,-10.77,3.37,2.03,1.98,-.11],[81.73,-9.68,2.2,1.61,1.47,.38],[83.55,-10.79,3.51,3.22,1.96,.5],[88.48,-9.59,3.47,3.95,2.43,-.09],[89.74,-11.21,4.15,4.61,2.85,-.26],[90.34,14.59,2.37,2.02,1.41,-.17],[93.39,14.16,2.17,2.74,1.66,.34],[96.37,12.91,2.63,2.44,1.95,-.22],[98.71,12.87,2.22,2.03,1.33,.26],[102.68,11.41,2.84,1.51,1.57,-.38],[105.41,12.52,2,1.78,1.39,.15]],sides=16,layers=[[1.09,-.57,.02],[1.23,-.23,-.01],[1.18,.04,-.04],[1,.23,-.02],[.99,.42,.032],[.88,.46,.1],[.84,.66,.141],[.66,.77,.18],[.55,.8,.24],[.36,.94,.26],[.012,1,.28]],A=Math.abs,S=Math.sin,C2=Math.cos,norm6=(x,y,z)=>{let d=Math.hypot(x,y,z)||1;return[x/d,y/d,z/d]},allowed3=(x,z,ex=.51)=>A(x-path(z))>6.9&&(z>49&&z<109.6||z>0&&z<24)&&!wetBank(x-path(z),z,ex);function satsukiCliff(tile,span){let m=new Mesh(40797+tile*77,2750);if(tile<0||tile===1||tile>4)return m.pack();for(let[zz,d,len,height,wide,lean]of cuts){if(Math.floor(zz/span)!==tile)continue;let R=random(Math.round(zz*9157+d*1043)),widths=[],shift6=R()*6.28,side2=Math.sign(d);for(let i=0;i<sides;i++)widths.push(.86+.25*R()+.155*S(i*.91+shift6));let P=[];for(let j=0;j<layers.length;j++){let[scale2,h,f4]=layers[j],row=[];for(let i=0;i<sides;i++){let a=i*2*Math.PI/sides,r=widths[i]*scale2,u2=Math.sign(C2(a))*A(C2(a))**.66,v=Math.sign(S(a))*A(S(a))**.72,z=zz+v*len*r+lean*u2*.93,xx=d+u2*wide*r+v*lean*len+side2*f4*wide,x=path(z)+xx,g=groundY(x,z),scar=(.094*S(a*2+shift6)+.056*C2(a*4.8+j*.17))*scale2,y=g+(h+scar)*height;row.push([x,j<2?Math.min(y,g-.23):y,z])}P.push(row)}if(!P.every(row=>row.every(p=>allowed3(p[0],p[2]))))continue;let foliage=[],at=m.n;for(let j=0;j<layers.length;j++)for(let i=0;i<sides;i++){let p=P[j][i],a=P[j][(i+1)%sides],b=P[j][(i+sides-1)%sides],low=P[Math.max(0,j-1)][i],high=P[Math.min(j+1,layers.length-1)][i],u2=a.map((x,k2)=>x-b[k2]),v=high.map((x,k2)=>x-low[k2]),n=norm6(v[1]*u2[2]-v[2]*u2[1],v[2]*u2[0]-v[0]*u2[2],v[0]*u2[1]-v[1]*u2[0]),next=at+j*sides+(i+1)%sides,shade=.64+.19*S(shift6+i*.59+zz)+.16*R()+.15*j/layers.length,k=m.point(p,n,73,shade,i/sides,j/10);j&&m.cell(k-sides,next-sides,next,k),j>2&&j<10&&n[1]>.37&&R()<.29&&foliage.push([p,n,R(),R()])}for(let[p,n,k,q]of foliage){let span2=.124+.16*k;if(!(!allowed3(p[0]-span2,p[2]+span2)||!allowed3(p[0]+span2,p[2]-span2))&&(m.tuft(p,n,span2,.66+.24*R(),Math.round(1e5*q)),n[1]>.59&&q>.48)){let b=[p[0]-.016*n[0],p[1]-.023,p[2]-.012*n[2]];for(let i=0;i<6;i++){let a=i*1.047+9*k,l=(.34+.36*q)*(.68+.44*R());m.spray(b,a,l,.49*l,.37*l,i%4===0?6:5,.79+.21*R(),l*.22)}}}}return m.pack()}var{sin:sin32,cos:cos32,hypot:hypot29,PI:PI17}=Math,TAU14=PI17*2,families=[[27.6,-8.85,1.07,2.22,.82,1.14],[30,-9.72,1.22,2.42,1.05,.16],[31.7,-11.25,1.29,2.87,.83,-.21],[34.4,-9.5,1.66,2.91,1.06,.27],[37.1,-10.82,1.28,2.49,.92,.69],[39.6,-11.69,1.35,2.12,.81,-.36],[41.1,-13.55,2.27,2.96,1.12,.52],[43.9,-11.7,1.65,1.65,.67,-.08],[45.5,-14.28,1.34,1.82,1.25,.52]],clean=(x,z)=>z>24.3&&z<49.7&&x-path(z)<-limit(z)-2.6&&!wetBank(x-path(z),z,.53),u=(a,b,c)=>{let s=hypot29(a,b,c)||1;return[a/s,b/s,c/s]},vec2=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];function hiryuBanks(){return sculptBanks(families,clean,88891937)}var ravine=[[54.66,7.52,1.25,2.02,.85,.53],[58.57,9.85,2.12,2.35,1.19,.65],[58.88,-13.12,1.45,1.92,1.21,-.32],[61.24,-13.39,1.48,2.14,1.29,.41],[63.77,-13.82,1.11,2.63,1.15,.21],[65.42,-14.75,1.72,2.4,.91,.64],[67.1,13.38,1.41,2.4,1.24,-.44],[70.37,16.52,1.87,3.4,1.19,.72],[72.9,-15.2,2.03,2.66,1.21,.36],[76.7,-16.38,1.68,2.84,1.37,-.36],[80.19,-12.25,1.48,1.48,.89,.68],[82.62,-12.21,1.2,2.42,1.2,.62],[84.73,14.1,1.08,1.72,.78,.58],[86.22,15.9,1.53,2.01,1.12,.22],[89.14,-8.14,1.76,1.94,.94,.47],[91.3,-9.71,1.83,2.12,1.13,-.58]],bridgeDry=(x,z)=>z>50&&z<95&&Math.abs(x-path(z))>5.4&&!wetBank(x-path(z),z,.66);function satsukiBanks(chunk2,span){let sites3=ravine.filter(([z])=>Math.floor(z/span)===chunk2);return sites3.length?sculptBanks(sites3,bridgeDry,811301+chunk2*991):null}function sculptBanks(list2,allowed4,seed2){let m=new Mesh(990872,5600),R=random(seed2),profiles2=[[.93,-.61],[1.04,-.2],[1.11,.045],[.96,.29],[.86,.48],[.66,.48],[.37,.52],[.01,.568]],N2=15;for(let[z,d,rx,rz,h,rotation]of list2){let x=path(z)+d,P=[],soil=groundY(x,z),c=Math.cos(rotation),s=Math.sin(rotation),freq=R()*3+.51,shift6=R()*TAU14,edges=Array.from({length:N2},(_,k)=>1+.185*cos32(k/N2*TAU14*3+shift6)+.094*sin32(k/N2*TAU14*5-freq)+.068*(R()-.5));for(let[width,height]of profiles2){let row=[];for(let i=0;i<N2;i++){let a=i*TAU14/N2,xx=Math.sign(cos32(a))*Math.abs(cos32(a))**.81*rx,zz=sin32(a)*rz,X2=x+(c*xx-s*zz)*width*edges[i],Z=z+(s*xx+c*zz)*width*edges[i],g=groundY(X2,Z),skew=.089*sin32(a*4.7+shift6)+.055*cos32(a*8.5+freq)-.077*xx,y=g+(soil-g)*.13+height*h+skew*width;row.push([X2,height<0?Math.min(y,g-.24):y,Z])}P.push(row)}if(!P.every(row=>row.every(([x2,y,z2])=>allowed4(x2,z2))))continue;let tint=.84+.14*R(),tufts=[];for(let j=0;j<profiles2.length;j++)for(let i=0;i<N2;i++){let p=P[j][i],a=vec2(P[j][(i+1)%N2],P[j][(i+N2-1)%N2]),b=vec2(P[Math.min(j+1,profiles2.length-1)][i],P[Math.max(0,j-1)][i]),no=u(b[1]*a[2]-b[2]*a[1],b[2]*a[0]-b[0]*a[2],b[0]*a[1]-b[1]*a[0]),k=m.point(p,no,36,tint*(.86+.25*j/6),i/N2,j/6);if(j){let next=i===N2-1?k-i:k+1;m.cell(k-N2,next-N2,next,k)}if(j>3&&j<7&&no[1]>.29&&R()>.44&&allowed4(p[0]-.115,p[2]-.12)&&allowed4(p[0]+.115,p[2]+.12)){let size=.048+.063*R();tufts.push([[p[0]+no[0]*.004,p[1]+no[1]*.007,p[2]+no[2]*.004],no,size,.7+.24*R(),Math.round(R()*43943)])}}for(let cluster of tufts)m.tuft(...cluster)}return m.pack()}function mergeBanks(a,b){if(!b?.indices.length)return a;let vertices=new Float32Array(a.vertices.length+b.vertices.length),indices=new Uint32Array(a.indices.length+b.indices.length);vertices.set(a.vertices),vertices.set(b.vertices,a.vertices.length),indices.set(a.indices);for(let j=0;j<b.indices.length;j++)indices[a.indices.length+j]=b.indices[j]+a.vertices.length/10;return{...a,vertices,indices}}var{sin:sin33,cos:cos33,abs:abs22,PI:PI18}=Math,shift4=([x,y,z],a,l,r)=>[x+cos33(a)*l,y+r,z+sin33(a)*l],lerp4=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t),ravineSkirtSite2=(z,d,layer)=>z>27&&z<109&&abs22(d)>4.3&&abs22(d)<20.5&&layer<2;function ravineCrownSkirts2({p,bend:bend2,fork,r,h,light:light2,leafy,layer},{path:path2,limit:limit3,floor:floor2,groundY:groundY2,random:random2,Mesh:Mesh2}){let seed2=Math.trunc(3241*p[0]+9073*p[2]+913*layer),R=random2(seed2),m=new Mesh2(seed2,380),sh=new Mesh2(seed2+17,100),d=p[0]-path2(p[2]);if(!ravineSkirtSite2(p[2],d,layer))return{mesh:m.pack(),shadow:sh.pack()};let T=d>0?PI18:0,clear=([x,y,z])=>y>groundY2(x,z)+.22&&(abs22(x-path2(z))>limit3(z)+.87||y>floor2(z)+2.95),clean2=packet=>{for(let i=0;i<packet.vertices.length;i+=10)if(!clear(packet.vertices.subarray(i,i+3)))return!1;return!0};for(let j=0;j<2;j++){let t=.13+.64*R(),from=j===0?lerp4(bend2,fork,t*.57):lerp4(bend2,fork,.54+.45*t),a=T+(j===0?-1:1)*(.41+.65*R())+(R()-.5)*.62,reach=h*(.18+.1*R())*(j===1?.92:1),elbow=shift4(from,a+.21,reach*.44,reach*(.055+.145*R())),tip2=shift4(elbow,a-.19,reach*.56,reach*(-.21+.18*R()));if(![from,elbow,tip2].every(clear))continue;let twig=new Mesh2(seed2+j*131,230),shadow=new Mesh2(seed2+j*347,70);twig.tube([from,elbow,tip2],[r*.22,r*.127,.012],14,5,light2*.91,0,a);for(let k=0;k<3;k++){let root=k===0?lerp4(from,elbow,.81):lerp4(elbow,tip2,k*.38),direction=a+(k%2?1:-1)*(.43+.78*R()),length=reach*(.42+.32*R()),width=length*(leafy?.82:.61),rise2=length*(-.24+.34*R()),kind=leafy?40:25,tint=light2*(.82+.29*R()),camber=length*(.1+.1*R()),sprig=new Mesh2(seed2+k*419,45);sprig.spray(root,direction,length,width,rise2,kind,tint,camber);let blade2=sprig.pack();clean2(blade2)&&(twig.append(blade2),k===1&&shadow.append(blade2))}let built=twig.pack();built.indices.length&&shadow.m>0&&clean2(built)&&(m.append(built),sh.append(shadow.pack()))}return{mesh:m.pack(),shadow:sh.pack()}}var{abs:abs23,cos:cos34,sin:sin34,PI:PI19,hypot:hypot30}=Math,sum=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),vec3=(a,r=0)=>[cos34(a),r,sin34(a)],sub9=(a,b)=>sum(a,b,-1),mid=(a,b,t)=>sum(a,sub9(b,a),t),cross12=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm7=a=>{let n=hypot30(...a)||1;return a.map(v=>v/n)},tipSpan=z=>z>95&&z<121||z>179&&z<203||z>269&&z<318||z>348&&z<382;function evergreenDetailSite(z,d,a){return tipSpan(z)&&abs23(d)<6.83&&cos34(a)*Math.sign(d)<-.3}function addEvergreenSprig(m,from,az,size,tint,seed2,{path:path2,floor:floor2,limit:limit3}){let clear=([x,y,z])=>y>floor2(z)+2.61||abs23(x-path2(z))>limit3(z)+.43;if(!clear(from))return 0;let R=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,elbow=sum(from,vec3(az-.17,.27),.34*size),tip2=sum(elbow,vec3(az+.18,-.32),.46*size);if(![elbow,tip2].every(clear))return 0;m.tube([from,elbow,tip2],[.013,.0095,.0029].map(n=>n*size),2,5,tint*.77,0,az);let position=t=>t<.44?mid(from,elbow,t/.44):mid(elbow,tip2,(t-.44)/.56),count=0;for(let group=0;group<3;group++){let a=az+(group%2===0?1:-1)*(.65+R()*.88),start=position(.24+group*.237),bend2=sum(start,vec3(a,.25*(R()-.51)),.14*size),end=sum(bend2,vec3(a+.31,-.38),.18*size);if(![bend2,end].every(clear))continue;m.tube([start,bend2,end],[.0062,.0045,.0014].map(n=>n*size),2,3,tint*.81,0,a);let color2=(.73+.22*R()+.03*group)*tint;for(let j=0;j<5;j++){let stem=j<2?mid(start,bend2,.31+j*.43):mid(bend2,end,.24+(j-2)*.27),b=a+(j===4?.38:(j%2===0?1:-1)*(.72+.58*R())),length=size*(.12+.175*R())*(1-.19*j/4),skew=(R()-.48)*.55,angle=R()*.68-.35,axis=norm7(vec3(b,angle)),side2=norm7(vec3(b+PI19*.5,skew)),up3=norm7(cross12(side2,axis)),base=sum(stem,axis,length*.105),apex=sum(sum(base,axis,length),up3,-length*(.045+.12*R())),width=length*(.15+.11*R()),waist=sum(sum(base,axis,length*.35),up3,length*(.04+.071*R())),shoulder=sum(sum(base,axis,length*.68),up3,length*.097),pts=[stem,base,sum(waist,side2,-width*.92),waist,sum(waist,side2,width),sum(shoulder,side2,-width*.75),shoulder,sum(shoulder,side2,width*.8),apex],sides2=[0,0,-1,0,1,-1,0,1,0],u2=[.5,.5,0,.5,1,.07,.5,.94,.5],v=[0,.06,.35,.35,.35,.68,.68,.68,1];if(!pts.every(clear))continue;let startV=m.n,tone2=color2*(.81+.25*R());for(let h=0;h<9;h++){let face2=norm7(sum(up3,side2,sides2[h]*.58));m.point(pts[h],face2,58,tone2*(.83+.17*v[h]+.061*sides2[h]),u2[h],v[h])}for(let[a2,b2,c]of[[0,1,2],[0,4,1],[1,3,2],[1,4,3],[2,3,5],[3,6,5],[3,4,7],[3,7,6],[5,6,8],[6,7,8]])m.tri(startV+a2,startV+b2,startV+c);count++}}return count}var sun=[.433,.797,.421],BEAM_AXIS=Object.freeze(sun.map(k=>k/Math.hypot(...sun))),beamAnchors=Object.freeze([[37.4,-2.4,1.1,10.8,.26],[75.5,3.06,1.25,13.2,.13],[137.9,-1.72,.93,10.4,.24],[237.5,1.46,.78,11.2,.18],[274.72,2.51,.76,13.9,.41],[276.1,-2.29,.93,15.9,.24],[281.5,1.3,1.27,16.6,.3],[285.41,-.29,.63,15.1,.2],[289.82,-3.17,1.25,16.1,.16],[292.41,1.82,.76,14.25,.35],[308.5,2.64,1.02,14.4,.32],[356.9,-1.6,1.28,13.1,.2],[512.4,2.15,.93,10.2,.26]].map(([z,d,r,len,h])=>Object.freeze([path(z)+d,floor(z)+h,z,r,len])));function amount(p,a){let q=p.map((v,i)=>v-a[i]),len=a[4],r=a[3],t=q[0]*BEAM_AXIS[0]+q[1]*BEAM_AXIS[1]+q[2]*BEAM_AXIS[2];if(t<0||t>len)return 0;let radial=Math.hypot(...q.map((v,i)=>v-t*BEAM_AXIS[i]))/(r*(.78+.39*t/len));return(1-smooth(.17,.98,radial))*smooth(.1,2.9,t)*(1-smooth(len*.75,len,t))}var beamAt=p=>Math.max(...beamAnchors.map(a=>amount(p,a)));function isHighCanopyGap(a,b){if(a[2]<266||a[2]>312||a[1]<floor(a[2])+6.9)return!1;let samples2=[a,a.map((v,i)=>(v+b[i])*.5),b],count=0;for(let p of samples2)beamAt(p)>.39&&count++;return count>1}var f2=x=>Number(x.toFixed(5)).toFixed(5),beamPathGLSL=`
float canopyColumn(vec3 p,vec3 centre,float radius,float len){
  vec3 axis=normalize(vec3(.433,.797,.421));
  vec3 q=p-centre;
  float t=dot(q,axis);
  if(t<0.||t>len)return 0.;
  float rad=length(q-t*axis)/(radius*(.78+.39*t/len));
  return (1.-smoothstep(.17,.98,rad))*smoothstep(.10,2.9,t)*(1.-smoothstep(len*.75,len,t));
}
float beamAt(vec3 p){
  float s=0.;
  ${beamAnchors.map(([x,y,z,r,l])=>`if(abs(p.z-${f2(z)})<${f2(l*.52+r)})s=max(s,canopyColumn(p,vec3(${f2(x)},${f2(y)},${f2(z)}),${f2(r)},${f2(l)}));`).join(`
  `)}
  return s;
}
`;var beamIntegrationGLSL=`
vec2 finiteCanopySpan(vec3 O,vec3 R,vec3 origin,float r,float lengthOfBeam,float maxDepth){
  vec3 axis=normalize(sun),q=O-origin;
  float h=dot(q,axis),v=dot(R,axis);
  vec2 span=vec2(0.,maxDepth);
  if(abs(v)<.00001){
    if(h<0.||h>lengthOfBeam)return vec2(0.);
  }else{
    vec2 axial=vec2(-h,lengthOfBeam-h)/v;
    span.x=max(span.x,min(axial.x,axial.y));
    span.y=min(span.y,max(axial.x,axial.y));
  }
  vec3 side=q-axis*h,p=R-axis*v;
  float A=dot(p,p),B=dot(side,p),C=dot(side,side)-r*r*1.364224;
  if(A<.0000001){
    if(C>0.)return vec2(0.);
  }else{
    float D=B*B-A*C;
    if(D<0.)return vec2(0.);
    vec2 rim=(-B+vec2(-1.,1.)*sqrt(D))/A;
    span.x=max(span.x,rim.x);span.y=min(span.y,rim.y);
  }
  return span;
}
float sampleCanopyLight(vec3 p){
  vec3 at=lightSpace(p)*.5+.5;
  float cover=1.-smoothstep(.410,.496,max(abs(at.x-.5),abs(at.y-.5)));
  float light=texture(shade,at-vec3(0.,0.,.00043));
  return cover*light;
}
float integrateColumn(vec3 ray,float dist,vec3 origin,float r,float len,float low){
  if(abs(eye.z-origin.z)>25.7||dist<.08)return 0.;
  vec2 reach=finiteCanopySpan(eye,ray,origin,r,len,dist);
  if(reach.y-reach.x<.028)return 0.;
  float d=reach.y-reach.x;
  float light=0.;
  int count=low>.5?2:5;
  for(int i=0;i<5;i++){
    if(i>=count)break;
    float s=reach.x+(float(i)+.5)*d/float(count);
    vec3 point=eye+s*ray;
    float density=canopyColumn(point,origin,r,len);
    float clear=sampleCanopyLight(point);
    float variation=.70+.30*sin(dot(point,vec3(.40,.79,.46))+sin(time*.25)*.22);
    // Thin scatter remains around the edges of a narrow illuminated
    // lobe even if one foliage sample fully covers its center.
    float lightPatch=clamp(clear+.17*sampleCanopyLight(point+vec3(.24,.19,-.21)),0.,1.);
    light+=density*(.079+.921*lightPatch)*variation;
  }
  return light*d/float(count);
}
float integratedShafts(vec3 ray,float dist,float low){
  float amount=0.;
  ${beamAnchors.map(([x,y,z,r,l])=>`amount+=integrateColumn(ray,dist,vec3(${f2(x)},${f2(y)},${f2(z)}),${f2(r)},${f2(l)},low);`).join(`
  `)}
  return amount;
}
`;var BARK3=2,LOG3=14,ROOT2=31,LEAF6=6,NEEDLE3=25,BROAD2=40,{abs:abs24,cos:cos35,sin:sin35,hypot:hypot31,max:max21,min:min24,PI:PI20}=Math,TAU15=2*PI20,shift5=([x,y,z],a,d,h=0)=>[x+cos35(a)*d,y+h,z+sin35(a)*d],interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);function forestAllowed(d,z){let s=abs24(d),ravine2=z>=50&&z<92;return!(z<24||z>=540||s<2.95||s>(ravine2?25:19)||wetBank(d,z,2.3)||ravine2&&s<9.14||d>13.4&&d<19.8&&z>80.3&&z<87.1||z<49&&s<4.16||z>116&&z<145||z>147&&z<169&&s<8.7||z>201&&z<232&&(d>0||s<7.5)||z>234&&z<250&&s<8.5||z>398&&z<420&&s<6.8||z>268&&z<317&&s<4.15)}function isOpen([x,y,z],r){return abs24(x-path(z))<limit(z)+r+.48&&y>floor(z)-r+.08&&y<floor(z)+r+2.38}function clearBranch(a,b,r){let n=max21(2,Math.ceil(hypot31(...b.map((x,i)=>x-a[i]))/.43));for(let i=0;i<=n;i++)if(isOpen(interpolate(a,b,i/n),r))return!1;return!0}function tree(m,p,r,h,layer,casters,nearShoots){let R=m.R,az=R()*TAU15,lean=(R()-.22)*h*.117,leafy=R()<.54,light2=.64+.34*R(),sides2=layer===0?7:5,bend2=shift5(p,az,lean*.23,h*(layer===0?.23:.29)),fork=shift5(p,az+.32,lean*.54,h*.56),crown=shift5(p,az,lean*.89,h*.83),tip2=shift5(p,az-.24,lean,h),heel=shift5(p,az+PI20,r*.14);if(m.tube([heel,bend2,fork,crown,tip2],[r*1.49,r*.93,r*.71,r*.39,r*.065],BARK3,sides2,light2,r*1.5,void 0,!0),layer===0)for(let k=0;k<3;k++){let a=az+k*2.39,stem=shift5(p,a,r*.49,r*2.2),middle=shift5(p,a+.2,r*(1.42+R()*.4)),end=shift5(p,a-.25,r*(2.3+R()*1.2));middle[1]=groundY(middle[0],middle[2])+.026,end[1]=groundY(end[0],end[2])-.13,clearBranch(stem,middle,r*.36)&&clearBranch(middle,end,r*.22)&&m.tube([stem,middle,end],[r*.37,r*.19,r*.045],ROOT2,4,light2*.95)}for(let k=0;k<(layer===2?4:5);k++){let a=az+2.39996*k+.43*R(),reach=h*(.13+.135*R())*(1-k*.063);k<2&&layer===0&&hangingSpray(m,p,bend2,a,r,h,light2,leafy,k===0,nearShoots);let from=k<3?interpolate(bend2,fork,.29+k*.24):interpolate(fork,crown,.28+(k-3)*.48),turn=shift5(from,a+.31,reach*.48,reach*(.02+.15*R())),to=shift5(turn,a,reach*.52,reach*(-.09+.19*R()));if(!clearBranch(from,turn,r*.55)||!clearBranch(turn,to,.31))continue;(layer<2||k<2)&&m.tube([from,turn,to],[r*.32,r*.18,.014],LOG3,4,light2);let sprays=layer===0?5:layer===1?4:3;for(let i=0;i<sprays;i++){let s=interpolate(turn,to,i%3*.5),angle=a+(i%2?1:-1)*(.54+.85*R()),run=h*(.115+.092*R()),rise2=run*(-.3+.6*R()),tip3=shift5(s,angle,run,rise2);if(!clearBranch(s,tip3,run*.38))continue;let kind=leafy?i%3===0?LEAF6:BROAD2:NEEDLE3,branchTint=light2*(.89+.44*R()),curve6=layer===0?run*.12:0;isHighCanopyGap(s,tip3)&&i%3!==2||(m.spray(s,angle,run,run*(leafy?.83:.68),rise2,kind,branchTint,curve6),(i===0&&layer<2||i===1&&layer===0&&k%2===0)&&casters.spray(s,angle,run,run*(leafy?.83:.68),rise2,kind,branchTint,curve6))}}for(let j=0;j<5;j++){let run=h*(.094+.053*R()),rise2=(R()-.28)*run,tint=light2*(.96+.29*R()),angle=az+j*2.39996,kind=leafy?BROAD2:NEEDLE3;m.spray(crown,angle,run,run*.76,rise2,kind,tint),j%2===0&&layer<2&&casters.spray(crown,angle,run,run*.76,rise2,kind,tint)}return{p,bend:bend2,fork,r,h,light:light2,leafy,layer,crown,tip:tip2}}function hangingSpray(m,p,bend2,a,r,h,light2,leafy,primary,nearShoots){let R=m.R,base=interpolate(p,bend2,.78+.19*R()),run=h*(.14+.12*R()),end=shift5(base,a+.17,run,.22+.24*R());if(!clearBranch(base,end,run*.42))return;m.tube([base,interpolate(base,end,.46),end],[r*.19,r*.12,.011],LOG3,4,light2);let d=p[0]-path(p[2]),crafted=0;if(primary&&leafy&&nearShoots.count<2&&evergreenDetailSite(p[2],d,a)){let seed2=Math.trunc(1131*end[0]+7091*p[2]),size=.97+.37*r,env={path,floor,limit};crafted+=addEvergreenSprig(m,interpolate(base,end,.64),a-.3,size,light2*1.08,seed2,env),crafted+=addEvergreenSprig(m,interpolate(base,end,.86),a+.56,size*.88,light2*.97,seed2+419,env),crafted&&nearShoots.count++}for(let j=0;j<5;j++){let at=interpolate(base,end,.35+j*.15),theta=a+(j%2?1:-1)*(.62+.53*R()),width=run*(.58+.45*R()),fall=width*(-.22+.4*R());if(clearBranch(at,shift5(at,theta,width,fall),width*.43)){let shade=light2*(.94+.42*R());(crafted<13||j!==4)&&(crafted<24||j!==3)&&m.spray(at,theta,width,width*.91,fall,leafy?BROAD2:NEEDLE3,shade,width*.12)}}}function canopyTile(i,side2,stems=[]){let z0=i*SPAN,trees2=[],ravine2=[],leaders=[],casters=new Mesh(i*17+side2,2500),nearShoots={count:0};if(z0+SPAN<=24||z0>=540)return null;let m=new Mesh(i*128917^(side2>0?95071:53861),4200),R=random(i*721189^(side2>0?87501:35183));for(let layer=0;layer<3;layer++){let count=[10,10,12][layer];for(let j=0;j<count;j++){let z=z0+SPAN*(j+.14+.7*R())/count,lean=sin35(z*.28+side2*1.6)*.58,slope=z>=50&&z<92?[5.98,4.08,4.34][layer]:0,d=side2*([3.08,6.65,11.75][layer]+[2.68,3.96,6.5][layer]*R()+lean+slope),r=[.13,.21,.2][layer]+R()*[.14,.25,.25][layer],h=[4.15,6.8,8.3][layer]+[2.55,4.7,5.9][layer]*R(),x=path(z)+d;if(!forestAllowed(d,z)||abs24(d)-r*1.6<=limit(z)+1.7||steepRoot(x,z,r,groundY)||stems.some(([sx,sz,sr])=>hypot31(sx-x,sz-z)<(sr+r)*1.52+.3)||trees2.some(t=>hypot31(t.x-x,t.z-z)<(t.r+r)*1.44+.43))continue;let a=groundY(x,z),y=min24(a,groundY(x-r,z),groundY(x+r,z),groundY(x,z-r),groundY(x,z+r))-.08;trees2.push({x,y,z,r,layer});let geometry=tree(m,[x,y,z],r,h,layer,casters,nearShoots);ravineSkirtSite2(z,d,layer)&&ravine2.push(geometry),layer>=1&&ravineLeaderSite(z,d,r,layer)&&leaders.push(geometry)}}if(trees2.length<3)return null;for(let geometry of ravine2){let part=ravineCrownSkirts2(geometry,{path,limit,floor,groundY,random,Mesh});!part.mesh.indices.length||m.m+part.mesh.indices.length>6600*3||casters.m+part.shadow.indices.length>1500*3||(m.append(part.mesh),casters.append(part.shadow))}for(let{p,r,h,light:light2,layer,crown,tip:tip2}of leaders){let leader=ravineCedarLeader({p,lower:crown,tip:tip2,r,h,light:light2,layer},{Mesh,path,floor,limit,groundY,random});if(!leader.indices.length||m.m+leader.indices.length>6600*3)continue;let sparse=[];for(let j=0;j<leader.indices.length;j+=3){let k=leader.vertices[leader.indices[j]*STRIDE4+6];(k===25||k===40)&&Math.floor(j/3)%4<2&&sparse.push(...leader.indices.subarray(j,j+3))}casters.m+sparse.length>1500*3||(m.append(leader),sparse.length&&casters.append({vertices:leader.vertices,indices:new Uint32Array(sparse)}))}let mesh=m.pack(),lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let j=0;j<mesh.vertices.length;j+=STRIDE4)for(let k=0;k<3;k++){let p=mesh.vertices[j+k];lo[k]=min24(lo[k],p),hi[k]=max21(hi[k],p)}let bounds=lo.map((a,k)=>(a+hi[k])*.5).concat(lo.map((a,k)=>(hi[k]-a)*.5+.38));return{...mesh,bounds,trees:trees2,shadow:casters.pack()}}function canopyVisible(b,eye,F,R,U,lensX,lensY){let x=b[0]-eye[0],y=b[1]-eye[1],z=b[2]-eye[2],inside=(a,c,d)=>a*x+c*y+d*z+abs24(a)*b[3]+abs24(c)*b[4]+abs24(d)*b[5]>=0;if(!inside(F[0],F[1],F[2]))return!1;for(let[dir2,lens]of[[R,lensX],[U,lensY]])for(let s of[-1,1]){let k=s*lens;if(!inside(F[0]+dir2[0]*k,F[1]+dir2[1]*k,F[2]+dir2[2]*k))return!1}return!0}function buildRouteTile(i,flora=null,rooted=null,named=null){let original=chunk(i,flora,rooted,named),solid=i===1?mergeBanks(original,hiryuBanks()):i>=2&&i<=3?mergeBanks(mergeBanks(original,satsukiBanks(i,SPAN)),satsukiCliff(i,SPAN)):i===0||i===4?mergeBanks(original,satsukiCliff(i,SPAN)):original,sides2=[];for(let side2 of[-1,1]){let tile=canopyTile(i,side2,solid.stems);tile&&sides2.push(tile)}return{solid:partitionSevenRoute(solid,i,SPAN,STRIDE4),sides:sides2}}function preloadNext(center,z,previous,cache){let direction=previous===null||z>=previous?1:-1,forward=center+direction*3,other=center-direction*3;return[forward,other].filter(i=>i>=-2&&i<=23&&!cache.has(i))}var airRooms=Object.freeze([[37.4,2.4,4.2,3.6],[98.7,-1.9,2.3,2.5],[184.6,1.9,3.2,3.6],[270.6,-2.21,2.9,4],[281.8,2.63,3.9,4.1],[291.9,-2.1,2.9,4.2],[350.2,2.68,2.8,3.6],[407.8,-2.11,3.4,3.8],[468.2,2,2.7,4.1]].map(Object.freeze)),airRoomAt=z=>airRooms.filter(([p])=>Math.abs(p-z)<20),spiral=n=>n*2.3999632297;function packAir(rooms,ground,rand,high=!0){let vertices=[],indices=[];for(let[z,d,R,Z]of rooms){let random2=rand(177911+Math.round(z*6493)),x=path(z)+d,count=high?30:14;for(let j=0;j<count;j++){let phi=spiral(j),reach=.25+.7*random2(),u2=x+R*reach*Math.cos(phi),v=z+Z*reach*Math.sin(phi),seed2=random2(),leaf2=j%9===1&&j<count-2,base=vertices.length/10,y=ground(u2,v)+(leaf2?4+2.57*random2():.85+3.51*random2()),span=leaf2?.039+.063*random2():.0048+.009*random2(),L=leaf2?.53+.38*random2():.36+.9*random2(),style=leaf2?.2+.74*random2():0,spread=leaf2?.24+.42*random2():.07+.18*random2();for(let[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])vertices.push(u2,y,v,L,span,style,seed2,spread,a,b);indices.push(base,base+1,base+2,base,base+2,base+3)}}return{vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}}var airVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 source;
layout(location=1) in vec3 blade;
layout(location=2) in vec4 properties;
uniform vec3 eye,rightDir,upDir,forward;
uniform vec2 lens;
uniform float time;
out vec3 point;
out vec2 local;
out float alpha,style,spin;
void main(){
  float seed=properties.x;
  bool leafy=blade.z>.12;
  float base=seed*19.;
  float t=fract(time*(leafy?.094:.031)+seed);
  vec3 p=source;
  vec2 wind=vec2(sin(time*.42+base),cos(time*.49+base*.81));
  p.xz+=properties.y*(wind*.17+vec2(sin(t*8.41+base),cos(t*6.61+base)));
  float fall=leafy?(t*(.46+.54*t))*5.81:.39*sin(time*.58+seed*29.);
  p.y-=fall*blade.x;
  point=p;
  vec3 delta=p-eye;
  float range=length(delta);
  float fade=smoothstep(.08,.23,t)*(1.-smoothstep(.63,.90,t));
  alpha=(1.-smoothstep(11.5,21.8,range))*smoothstep(.80,2.35,range)*fade;
  local=properties.zw;style=blade.z;
  spin=time*(.32+seed*2.31)+base;
  if(leafy){
    vec3 a=vec3(cos(spin),.36*sin(spin*.82),sin(spin));
    vec3 b=vec3(-sin(spin)*cos(spin*.77),sin(spin*.77),cos(spin)*cos(spin*.77));
    p+=a*local.x*(blade.y*.49)+b*local.y*blade.y;
  }else p+=rightDir*local.x*blade.y+upDir*local.y*blade.y*.83;
  delta=p-eye;
  float z=dot(delta,forward);
  gl_Position=vec4(dot(delta,rightDir)*lens.x,dot(delta,upDir)*lens.y,z*1.000042-.11999,z);
}`,airFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 point;
in vec2 local;
in float alpha,style,spin;
uniform sampler2DShadow shade;
uniform vec3 anchor;
out vec4 pixel;
const vec3 sun=vec3(.433,.797,.421);
float lit(vec3 p){
  vec3 q=p-anchor,e=normalize(vec3(sun.z,0.,-sun.x));
  vec3 at=.5+.5*vec3(dot(q,e)/27.,dot(q,cross(e,sun))/27.,-dot(q,sun)/60.);
  float inMap=1.-smoothstep(.395,.491,max(abs(at.x-.5),abs(at.y-.5)));
  return inMap*texture(shade,at-vec3(0.,0.,.00038));
}
void main(){
  if(alpha<.006)discard;
  float sunlit=lit(point);
  if(style<.12){
    float rim=1.-smoothstep(.28,1.,dot(local,local));
    float spot=rim*alpha*.30*smoothstep(.54,.89,sunlit);
    if(spot<.009)discard;
    pixel=vec4(.843,.866,.716,spot);
  }else{
    float width=(1.-pow(abs(local.y),1.31));
    float taper=width*(.76+.05*sin(local.y*9.4+2.1*style));
    float edge=1.-smoothstep(taper-.079,taper,abs(local.x+.14*local.y));
    if(edge<.035)discard;
    float vein=(1.-smoothstep(.018,.076,abs(local.x+.15*local.y)))*width;
    vec3 tone=mix(vec3(.22,.243,.118),vec3(.507,.346,.168),style);
    float flutter=.73+.27*sin(spin*1.77);
    tone*=mix(.70,1.44,sunlit*flutter);
    pixel=vec4(tone+vec3(.133,.071,.025)*vein,alpha*edge*.92);
  }
}`;var STRIDE6=10,layout2=[[24.9,4.62,1,.47,.83],[38.6,5.03,0,4.45,1.18],[47.4,6.35,2,-.81,1.01],[95.1,-4.91,1,2.63,1.07],[106.3,-6.24,0,.48,1.04],[115.8,-6.7,2,1.3,1.05],[176.9,-6.1,1,1.6,1.01],[186.4,5.71,2,-2.4,.96],[258.7,-5.93,0,-.3,.98],[264.6,6.96,2,4.8,1.06],[272.5,-5.34,1,.24,1.03],[277.7,7.68,2,1.3,1.1],[285.68,5.78,0,2.3,1.16],[288.8,-5.39,1,.9,1.05],[292.4,5.2,2,1.2,.97],[298.9,5.58,0,.6,1],[305.2,-6.44,1,2.3,1.06],[310.1,5.42,2,3.31,.93],[321,5.18,1,1.9,.91],[343.4,-5.18,0,.32,1.08],[359.5,5.38,2,1.83,1.05],[458.5,5.22,1,.94,.97],[486.1,-5.74,0,-.6,1.01],[511.2,5.18,1,1.17,1.02],[525.1,-5.02,2,1.6,.94]],sites2=Object.freeze(layout2.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),midstoryNear=z=>sites2.some(site=>Math.abs(z-site.z)<23);function decodeMidstory(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>22e4||v.getUint32(0)!==1498107186||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("Midstory header");let data=[],p=8;for(let j=0;j<3;j++){if(p+8>v.byteLength)throw Error("Midstory mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>5400||m<3||m>14997||m%3||p+n*18+m*2>v.byteLength)throw Error("Midstory size");let vertices=new Float32Array(n*STRIDE6),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(xyz.some(x=>Math.abs(x)>5.8)||mag<1e4||![54,42,51].includes(kind))throw Error("Midstory vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE6)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Midstory index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Midstory extra bytes");return data}function placeMidstory(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE6){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=1-.85*Math.min(1,Math.max(0,y)*.65),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function loadMidstory(){try{let r=await fetch(new URL("./flora/midstory.ykm?v=1",import.meta.url));return r.ok?decodeMidstory(await r.arrayBuffer()):null}catch{return null}}var placements3=[[41.8,-15.83,1,.57,1.2],[46.9,-15.74,0,-.92,1.31],[58.9,-13.6,0,-.26,1.42],[61.71,10.29,2,1.43,1.22],[64.75,13.94,1,-.51,1.33],[66.45,-11.65,2,.59,1.17],[70.8,14.83,2,.39,1.42],[73.48,-10.91,1,.91,1.25],[78.4,15.58,0,-3.01,1.26],[83.59,-8.66,2,-.69,1.28],[95.4,16.25,1,-2.44,1.29],[111.3,-8.6,2,.91,1.21],[146.07,-7.53,1,-1.56,1.12],[184.01,6.95,1,1.68,1.23],[244.06,7.02,2,-.73,1.15],[267.9,8.12,1,.61,1.31],[274.7,-7.52,0,1.52,1.31],[279.27,6.56,2,-.92,1.22],[286.7,-7.21,2,.73,1.16],[295.38,6.76,0,-.84,1.14],[303.39,-6.83,1,-1.39,1.21],[312.67,7.53,2,1.18,1.25],[325.2,-7.64,2,-.78,1.2],[340.6,6.92,0,-2.04,1.09],[397.1,7.11,1,-.28,1.14],[459.3,-9.4,2,1.23,1.2]],canopyBankSites=Object.freeze(placements3.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),canopyBankNear=z=>canopyBankSites.some(site=>Math.abs(z-site.z)<22);function placeCanopyBank(pack,site,groundY2){let{vertices,indices}=pack[site.kind],out=new Float32Array(vertices),{a,s,d,z}=site,x=path(z)+d,y=groundY2(x,z),c=Math.cos(a),u2=Math.sin(a);for(let p=0;p<out.length;p+=10){let[vx,vy,vz,nx,ny,nz]=vertices.subarray(p,p+6),xx=x+(vx*c-vz*u2)*s,zz=z+(vx*u2+vz*c)*s,local=groundY2(xx,zz),root=1-.95*Math.min(1,Math.max(0,vy)*.54),yy=y+(local-y)*root+vy*s-.15;out.set([xx,yy,zz,nx*c-nz*u2,ny,nx*u2+nz*c],p)}return{vertices:out,indices}}async function loadCanopyBank(){try{let r=await fetch(new URL("./flora/bank-canopy.ykm?v=20261218.3",import.meta.url));return r.ok?decodeMidstory(await r.arrayBuffer()):null}catch{return null}}var STRIDE7=10,himesharaSites=Object.freeze([Object.freeze({z:103.66,d:-3.54,a:-.13,s:.94})]),himesharaNear=z=>z>68&&z<123;function decodeHimeshara(buffer){if(buffer.byteLength<40||buffer.byteLength>32e4)throw Error("Himeshara byte size");let v=new DataView(buffer),n=v.getUint32(4,!0),m=v.getUint32(8,!0);if(v.getUint32(0)!==1498105906||n<16||n>12500||m<12||m%3||m>49e3||v.byteLength!==12+18*n+2*m)throw Error("Himeshara header");let vertices=new Float32Array(n*STRIDE7),indices=new Uint32Array(m),p=12;for(let i=0;i<n;i++,p+=18){let[x,y,z]=[0,2,4].map(k=>v.getInt16(p+k,!0)*.001),N2=[6,8,10].map(k=>v.getInt16(p+k,!0)),s=Math.hypot(...N2),kind=v.getUint8(p+12);if(Math.max(Math.abs(x),Math.abs(z))>4.46||y<-.51||y>15.3||s<1e4||![42,43,54,70,71].includes(kind))throw Error("Himeshara vertex");vertices.set([x,y,z,...N2.map(d=>d/s),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],i*STRIDE7)}for(let i=0;i<m;i++,p+=2){let k=v.getUint16(p,!0);if(k>=n)throw Error("Himeshara index");indices[i]=k}return{vertices,indices}}function placeHimeshara(mesh,site,groundY2){let{vertices,indices}=mesh,c=Math.cos(site.a),s=Math.sin(site.a),copy=new Float32Array(vertices),x0=path(site.z)+site.d,y0=groundY2(x0,site.z);for(let i=0;i<vertices.length;i+=STRIDE7){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),zz=site.z+site.s*(s*x+c*z),xx=path(zz)+site.d+site.s*(c*x-s*z),g=groundY2(xx,zz),foot=y0+(g-y0)*(1-.91*Math.min(1,Math.max(0,y)*.59));copy.set([xx,foot+y*site.s-.077,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:copy,indices}}async function loadHimeshara(){try{let r=await fetch(new URL("./flora/himeshara.ykh?v=20261218.3",import.meta.url));return r.ok?decodeHimeshara(await r.arrayBuffer()):null}catch{return null}}var creekWoodSites=Object.freeze([Object.freeze({z:10.67,d:2.83,a:.096,s:1.17})]),creekWoodNear=z=>z>3.3&&z<37,STRIDE8=10,clamp7=x=>Math.min(1,Math.max(0,x)),kinds3=new Set([42,43,53,54]);function decodeCreekWood(buffer){let v=new DataView(buffer);if(v.byteLength<32||v.byteLength>19e4||v.getUint32(0)!==1498109745)throw Error("Creek wood header");let n=v.getUint32(4,!0),m=v.getUint32(8,!0);if(n<900||n>7500||m<2400||m>35e3||m%3||12+18*n+2*m!==v.byteLength)throw Error("Creek wood geometry");let vertices=new Float32Array(n*STRIDE8),indices=new Uint32Array(m),at=12;for(let i=0;i<n;i++,at+=18){let x=v.getInt16(at,!0),y=v.getInt16(at+2,!0),z=v.getInt16(at+4,!0),nx=v.getInt16(at+6,!0),ny=v.getInt16(at+8,!0),nz=v.getInt16(at+10,!0),s=Math.hypot(nx,ny,nz),type=v.getUint8(at+12);if(Math.abs(x)>2e3||y<-950||y>1950||Math.abs(z)>3950||s<21e3||!kinds3.has(type))throw Error("Creek wood vertex");vertices.set([x*.001,y*.001,z*.001,nx/s,ny/s,nz/s,type,v.getUint8(at+13)/255,v.getUint16(at+14,!0)/65535,v.getUint16(at+16,!0)/65535],i*STRIDE8)}for(let i=0;i<m;i++,at+=2){let j=v.getUint16(at,!0);if(j>=n)throw Error("Creek wood index");indices[i]=j}return{vertices,indices}}function placeCreekWood({vertices,indices},site,ground){let{z,d,a,s}=site,c=Math.cos(a),sn=Math.sin(a),out=new Float32Array(vertices),at=(x,w)=>{let Z=z+(sn*x+c*w)*s;return[path(Z)+d+(c*x-sn*w)*s,Z]};for(let i=0;i<vertices.length;i+=STRIDE8){let[x,y,w,nx,ny,nz]=vertices.subarray(i,i+6),[X2,Z]=at(x,w),[A2,B]=at(0,w),bed=ground(X2,Z),spine=ground(A2,B),e=Math.max(0,Math.min(1,(y+.095)*2.6)),y0=bed+(spine-bed)*e*.78,fore=clamp7(-w/1.22),top=y0+y*s-.169-.132*fore*fore;out.set([X2,top,Z,nx*c-nz*sn,ny,nx*sn+nz*c],i)}return{vertices:out,indices}}async function loadCreekWood(){try{let r=await fetch(new URL("./flora/creek-wood.ykd?v=20261219.2",import.meta.url));return r.ok?decodeCreekWood(await r.arrayBuffer()):null}catch{return null}}var STRIDE9=10,ikoiwaSites=Object.freeze([Object.freeze({z:20.78,d:-10.03,a:.212,s:1.07})]),ikoiwaNear=z=>z>4&&z<48;function decodeIkoiwa(buffer){if(buffer.byteLength<40||buffer.byteLength>19e4)throw Error("Ikoiwa byte size");let v=new DataView(buffer),n=v.getUint32(4,!0),m=v.getUint32(8,!0);if(v.getUint32(0)!==1498106161||n<16||n>6200||m<12||m%3||m>3e4||v.byteLength!==12+18*n+2*m)throw Error("Ikoiwa header");let vertices=new Float32Array(n*STRIDE9),indices=new Uint32Array(m),p=12;for(let i=0;i<n;i++,p+=18){let[x,y,z]=[0,2,4].map(k=>v.getInt16(p+k,!0)*.001),N2=[6,8,10].map(k=>v.getInt16(p+k,!0)),s=Math.hypot(...N2),kind=v.getUint8(p+12);if(Math.max(Math.abs(x),Math.abs(z))>4.46||Math.abs(y)>2.21||s<1e4||![42,43,58,66].includes(kind))throw Error("Ikoiwa vertex");vertices.set([x,y,z,...N2.map(d=>d/s),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],i*STRIDE9)}for(let i=0;i<m;i++,p+=2){let k=v.getUint16(p,!0);if(k>=n)throw Error("Ikoiwa index");indices[i]=k}return{vertices,indices}}function placeIkoiwa(mesh,site,groundY2){let{vertices,indices}=mesh,c=Math.cos(site.a),s=Math.sin(site.a),copy=new Float32Array(vertices),x0=path(site.z)+site.d,y0=groundY2(x0,site.z);for(let i=0;i<vertices.length;i+=STRIDE9){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),zz=site.z+site.s*(s*x+c*z),xx=path(zz)+site.d+site.s*(c*x-s*z),g=groundY2(xx,zz),foot=y0+(g-y0)*(1-.68*Math.min(1,Math.max(0,y)*.9));copy.set([xx,foot+y*site.s-.128,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:copy,indices}}async function loadIkoiwa(){try{let r=await fetch(new URL("./flora/ikoiwa.yki?v=20261219.2",import.meta.url));return r.ok?decodeIkoiwa(await r.arrayBuffer()):null}catch{return null}}function meshBounds(vertices,stride4,pad2=.21){let lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let i=0;i<vertices.length;i+=stride4)for(let a=0;a<3;a++)lo[a]=Math.min(lo[a],vertices[i+a]),hi[a]=Math.max(hi[a],vertices[i+a]);return vertices.length?lo.map((v,a)=>(v+hi[a])*.5).concat(lo.map((v,a)=>(hi[a]-v)*.5+pad2)):null}function visibleBounds(b,eye,F,R,U,lx,ly){if(!b)return!0;let[x,y,z]=[b[0]-eye[0],b[1]-eye[1],b[2]-eye[2]],inside=(a,c,d)=>a*x+c*y+d*z+Math.abs(a)*b[3]+Math.abs(c)*b[4]+Math.abs(d)*b[5]>=-.12;if(!inside(...F))return!1;for(let[side2,lens]of[[R,lx],[U,ly]])for(let sign of[-1,1]){let m=lens*sign;if(!inside(F[0]+side2[0]*m,F[1]+side2[1]*m,F[2]+side2[2]*m))return!1}return!0}function indexedBounds(vertices,indices,from,stride4,pad2=.21){let lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let j=from;j<indices.length;j++){let p=indices[j]*stride4;for(let k=0;k<3;k++){let value=vertices[p+k];lo[k]=Math.min(lo[k],value),hi[k]=Math.max(hi[k],value)}}return from<indices.length?lo.map((v,i)=>(v+hi[i])*.5).concat(lo.map((v,i)=>(hi[i]-v)*.5+pad2)):null}var diffuseNear=z=>z>19&&z<535;async function decodeDiffuse(buffer){if(buffer.byteLength<21||buffer.byteLength>115e3||typeof DecompressionStream!="function")throw Error("Diffuse field bounds");let h=new DataView(buffer);if(h.getUint32(0)!==1497975857||h.getUint16(4,!0)!==64||h.getUint16(6,!0)!==277||h.getUint32(8,!0)!==70912)throw Error("Diffuse field header");let rd=new Blob([new Uint8Array(buffer,12)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),result=new Uint8Array(70912),off=0;try{for(;;){let{value,done}=await rd.read();if(done)break;if(off+value.byteLength>result.length)throw await rd.cancel(),Error("Diffuse field overflow");result.set(value,off),off+=value.byteLength}}finally{rd.releaseLock()}if(off!==result.length)throw Error("Diffuse field length");return result}async function loadDiffuse(){try{if(typeof DecompressionStream!="function")return null;let r=await fetch(new URL("./materials/forest-irradiance.yil?v=20261218.3",import.meta.url));return r.ok?await decodeDiffuse(await r.arrayBuffer()):null}catch{return null}}var diffuseGLSL=`
uniform sampler2D skyAccess;
uniform float diffuseMix;
vec3 diffuseField(vec3 p,vec3 N,float age){
  vec2 st=vec2((.5+63.*(p.x+26.)/52.)/64.,(.5+.5*p.z)/277.);
  vec4 shade=texture(skyAccess,clamp(st,vec2(.006),vec2(.994)));
  float upper=mix(shade.r,shade.g,age);
  float west=(shade.a-.5)*(N.x*.20+.09);
  float view=sqrt(clamp(upper+west,0.,1.));
  vec3 warmth=mix(vec3(1.05,1.035,.93),vec3(.78,1.03,.93),shade.b);
  vec3 fill=warmth*(.66+.54*view);
  return mix(vec3(1.),fill,diffuseMix);
}
`;var STRIDE10=10,layout3=[[286.45,4.74,0,-.19,.92],[320.22,-4.75,1,.71,.84]],mossBoughSites=Object.freeze(layout3.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),mossBoughNear=z=>z>261&&z<346;function decodeMossBoughs(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>145e4||v.getUint32(0)!==1498104113||v.getUint16(4,!0)!==2||v.getUint16(6,!0)!==18)throw Error("Moss bough header");let data=[],p=8;for(let j=0;j<2;j++){if(p+8>v.byteLength)throw Error("Moss bough mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>3e4||m<3||m>9e4||m%3||p+n*18+m*2>v.byteLength)throw Error("Moss bough size");let vertices=new Float32Array(n*STRIDE10),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9||xyz[1]<-1.26||xyz[1]>15.3||mag<1e4||![54,44,43].includes(kind))throw Error("Moss bough vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE10)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Moss bough index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Moss bough extra bytes");return data}function placeMossBough(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE10){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=1-.9*Math.min(1,Math.max(0,y)*.39),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function unpackMossBoughs(buffer){if(typeof DecompressionStream!="function"||buffer.byteLength<20||buffer.byteLength>84e4)throw Error("Compressed moss bough size");let h=new DataView(buffer),expected=h.getUint32(4,!0);if(h.getUint32(0)!==1498110513||expected<36||expected>145e4)throw Error("Compressed moss bough header");let raw=new Uint8Array(expected),reader=new Blob([new Uint8Array(buffer,8)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),offset=0;try{for(;;){let result=await reader.read();if(result.done)break;if(offset+result.value.length>expected)throw await reader.cancel(),Error("Compressed moss bough overflow");raw.set(result.value,offset),offset+=result.value.length}}finally{reader.releaseLock()}if(offset!==expected)throw Error("Compressed moss bough truncated");return decodeMossBoughs(raw.buffer)}async function loadMossBoughs(){try{if(typeof DecompressionStream!="function")return null;let r=await fetch(new URL("./flora/moss-boughs.ykz?v=20261224.1",import.meta.url));return r.ok?await unpackMossBoughs(await r.arrayBuffer()):null}catch{return null}}var STRIDE11=10,layout4=[[10.9,2.04,0,-.51,.92],[15.9,2.61,1,1.16,.93],[28.1,2.98,0,-.76,1.12],[40.6,3.5,1,-.95,.94],[45.5,3.7,0,.76,.86],[31.8,-10.73,1,.39,1.22],[35.5,-10.91,0,2.61,1.43],[37.8,-12.08,1,.74,1.36],[42.7,-12.19,0,2.12,1.39],[45.8,-14.09,1,1.75,1.31],[47.3,-12.82,0,1.31,1.47],[50.2,-14.01,1,1.71,1.38],[54.2,3.01,0,-1.08,.97],[59.5,8.83,1,.55,1.02],[59,-14.6,0,1.31,1.39],[61.1,-13.27,1,1.32,1.25],[63.6,-11.89,0,1.21,1.23],[66.4,10.3,0,.56,1.29],[70.6,-13.64,1,.86,1.31],[74.7,13.3,1,1.35,1.47],[79.4,-10.44,0,.67,1.19],[84.3,-9.3,1,1.22,1.29],[86.3,14.8,0,2.02,1.15],[91.55,-4.45,1,2.22,1.01],[103.2,-3.96,0,1.18,.99],[117.7,-3.65,1,2.2,.95],[143.8,3.34,0,.92,1.04],[159.8,-3.73,0,.56,.93],[192.1,3.07,1,1.7,1.09],[232.5,-3.08,0,2.67,.86],[242.8,3.26,1,1.52,1.08],[269.8,-3.58,1,.65,1.06],[279.2,2.74,0,-1.1,1.01],[286.9,-3.13,1,.28,.94],[296.65,4.6,0,2.56,1.01],[310.3,-3.48,0,-1.23,.92],[353.12,-3.67,1,1.35,.92],[388.7,3.46,0,-.84,.87],[433.8,-2.94,1,2.04,.86],[461.2,3.12,0,1.51,.88],[484.8,-2.92,0,1.79,.82],[504.2,3.45,1,-2.1,.78],[525.7,-3.27,1,1.58,.74]],evergreenSites=Object.freeze(layout4.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),evergreenNear=z=>z>6&&z<538&&evergreenSites.some(p=>Math.abs(p.z-z)<20);function decodeEvergreen(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>28e4||v.getUint32(0)!==1498104369||v.getUint16(4,!0)!==2||v.getUint16(6,!0)!==18)throw Error("Evergreen header");let data=[],p=8;for(let j=0;j<2;j++){if(p+8>v.byteLength)throw Error("Evergreen mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>7200||m<3||m>26e3||m%3||p+n*18+m*2>v.byteLength)throw Error("Evergreen size");let vertices=new Float32Array(n*STRIDE11),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(xyz.some(x=>Math.abs(x)>2.9)||mag<1e4||![54,58,42,51].includes(kind))throw Error("Evergreen vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE11)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Evergreen index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Evergreen extra bytes");return data}function placeEvergreen(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE11){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=1-.72*Math.min(1,Math.max(0,y)),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function loadEvergreen(){try{let r=await fetch(new URL("./flora/evergreen-shrubs.ykb?v=20261218.3",import.meta.url));return r.ok?decodeEvergreen(await r.arrayBuffer()):null}catch{return null}}var STRIDE12=10,motifs=[[24.8,3.27,0,.92,.91],[32.6,3.94,1,.64,1],[46.2,3.78,2,-.33,.96],[99.5,-3.69,1,-.83,1.02],[126.9,-3.47,0,-.13,.9],[141.1,3.22,2,-.42,.86],[264.2,-3.25,1,1.9,.98],[280.1,2.75,0,.43,1.15],[286.6,-3.21,1,.72,1.12],[295.8,3.18,1,-.47,1.05],[326.9,3.8,0,1.59,.98],[463.1,-3.89,2,2.29,.9],[501.3,3.89,1,-.44,.88]],rockSites=Object.freeze(motifs.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),rockNear=z=>z>8&&z<534&&rockSites.some(d=>Math.abs(d.z-z)<27);function decodeSculptedRocks(array){let v=new DataView(array);if(v.byteLength<40||v.byteLength>295e3||v.getUint32(0)!==1498108465||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("Sculpted rock header");let parts=[],p=8;for(let k=0;k<3;k++){let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>1e4||m<3||m>20600||m%3||p+18*n+2*m>v.byteLength)throw Error("Sculpted rock counts");let vertices=new Float32Array(n*STRIDE12),indices=new Uint32Array(m);for(let i=0;i<n;i++){let a=i*STRIDE12;for(let j=0;j<3;j++){let x2=v.getInt16(p+j*2,!0)/1e3;if(Math.abs(x2)>3.3)throw Error("Sculpted rock bounds");vertices[a+j]=x2}let x=v.getInt16(p+6,!0),y=v.getInt16(p+8,!0),z=v.getInt16(p+10,!0),d=Math.hypot(x,y,z);if(d<1e4)throw Error("Sculpted rock normals");let material=v.getUint8(p+12);if(material!==41&&material!==43&&material!==74)throw Error("Sculpted rock materials");vertices.set([x/d,y/d,z/d,material,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],a+3),p+=18}for(let i=0;i<m;i++,p+=2){let a=v.getUint16(p,!0);if(a>=n)throw Error("Sculpted rock indices");indices[i]=a}parts.push({vertices,indices})}if(p!==v.byteLength)throw Error("Sculpted rock trailing bytes");return parts}function placeSculptedRock(geometry,site,groundY2){let{vertices,indices}=geometry[site.kind],bed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),rootX=path(site.z)+site.d,rootY=groundY2(rootX,site.z);for(let i=0;i<vertices.length;i+=STRIDE12){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),a=rootX+(c*x-s*z)*site.s,b=site.z+(s*x+c*z)*site.s,w=1-.28*Math.min(1,Math.max(0,y)),h=groundY2(a,b);bed.set([a,rootY+(h-rootY)*w+y*site.s-.07,b,c*nx-s*nz,ny,s*nx+c*nz],i)}return{vertices:bed,indices}}async function loadSculptedRocks(){try{let r=await fetch(new URL("./flora/grounded-rocks.ykr?v=20261218.3",import.meta.url));return r.ok?decodeSculptedRocks(await r.arrayBuffer()):null}catch{return null}}function alphaMipmaps(rgba,size,grid=1,optics=!1){if(size<2||(size&size-1)!==0||rgba.length!==size*size*4||![1,2].includes(grid))throw Error("Bad alpha atlas");let threshold=96,baseCounts=new Float32Array(grid*grid),initial=size/grid,raw=new Uint8Array(size*size),tissue=optics?new Uint8Array(raw.length):null;for(let y=0;y<size;y++)for(let x=0;x<size;x++){let i=y*size+x,v=rgba[i*4+3];raw[i]=v,tissue&&(tissue[i]=rgba[i*4+2]),v>=threshold&&baseCounts[Math.floor(y/initial)*grid+Math.floor(x/initial)]++}for(let i=0;i<baseCounts.length;i++)baseCounts[i]/=initial*initial;let levels=[{size,data:rgba}],prev=size;for(;prev>1;){let n=prev>>1,smaller=new Uint8Array(n*n),corrected=new Uint8Array(n*n*4),filtered=tissue?new Uint8Array(smaller.length):null;for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=y*n+x,k=2*y*prev+2*x,a=raw[k],b=raw[k+1],c=raw[k+prev],d=raw[k+prev+1],sum2=a+b+c+d;smaller[i]=sum2+2>>2,filtered&&(filtered[i]=sum2?Math.round((a*tissue[k]+b*tissue[k+1]+c*tissue[k+prev]+d*tissue[k+prev+1])/sum2):255)}let g=Math.min(n,grid),side2=n/g;for(let j=0;j<g;j++)for(let i=0;i<g;i++){let span=new Uint32Array(256),from=j*side2*n+i*side2,reference=g===grid?baseCounts[j*grid+i]:baseCounts.reduce((a,b)=>a+b,0)/baseCounts.length;for(let y=0;y<side2;y++)for(let x=0;x<side2;x++)span[smaller[from+y*n+x]]++;let count=0,cut=threshold,target=.905*reference*side2*side2;if(target>.03){for(let k=255;k>0;k--)if(count+=span[k],count>=target){cut=k;break}}let boost=Math.min(1.97,Math.max(.88,1+1.045*(threshold/Math.max(23,cut)-1)));for(let y=0;y<side2;y++)for(let x=0;x<side2;x++){let k=from+y*n+x,f4=255*Math.min(1,smaller[k]/255*boost);corrected[k*4]=corrected[k*4+1]=255,corrected[k*4+2]=filtered?filtered[k]:255,corrected[k*4+3]=Math.min(255,Math.round(f4))}}levels.push({size:n,data:corrected}),raw=smaller,tissue=filtered,prev=n}return levels}var mossBakeNear=z=>z>=20&&z<536;var SOURCES=Object.freeze([[-3.186,1.101,38.418],[-3.742,1.64,39.114],[-4.756,2.574,39.787],[-7.242,5.121,42.37],[-8.601,6.444,43.95]].map(Object.freeze)),SLOPE=[[-.52,.099],[-.884,.367],[-.91,-.145],[-.623,.584],[-.14,.219]],nearCascadeSpray=z=>z>20&&z<69;function cascadeSpray(high){let rng=random(994861),vertices=[],indices=[],count=high?46:24;for(let k=0;k<SOURCES.length;k++){let[x,y,z]=SOURCES[k];for(let i=0;i<count;i++){let dir2=(rng()-.5)*.44,along2=.28+.51*rng(),dx=(rng()-.5)*.087,dy=.014+rng()*.019,dz=(rng()-.5)*.095,[ax,az]=SLOPE[k],p=[x+dx,y+ax*dx+az*dz+dy,z+dz],velocity=[.78*along2+dir2,.55+rng()*(k<3?1.01:.74),-.64*along2+dir2*.8],size=.0085+rng()**1.95*.0166,phase2=rng(),base=vertices.length/10;for(let[u2,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])vertices.push(...p,...velocity,size,phase2,u2,v);indices.push(base,base+1,base+2,base,base+2,base+3)}}return{vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}}var sprayVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 source;
layout(location=1) in vec3 startVelocity;
layout(location=2) in vec4 properties;
uniform vec3 eye,rightDir,upDir,forward;
uniform vec2 lens;
uniform float time;
out vec2 local;
out float alpha;
out float mist;
void main(){
  float randomLife=fract(properties.y*79.245);
  float t=fract((.84+.31*randomLife)*time+properties.y);
  mist=1.-smoothstep(.009,.020,properties.x);
  float span=.32+.26*randomLife+.10*mist,u=t*span;
  float gravity=mix(4.15,2.14,mist);
  vec3 p=source+startVelocity*u+vec3(.094*mist,-gravity,.115*mist)*u*u;
  local=properties.zw;
  vec3 delta=p-eye;
  float range=length(delta),z=dot(delta,forward);
  float lifespan=smoothstep(.012,.112,t)*(1.-smoothstep(.52,.96,t));
  float farFade=1.-smoothstep(9.0,17.5,range);
  alpha=lifespan*farFade*(.19+.25*properties.y)*(1.-.32*mist);
  float size=properties.x*(1.02+(.26+.72*mist)*t);
  vec3 velocity=startVelocity+vec3(.188*mist,-2.*gravity,.230*mist)*u;
  vec2 tangent=vec2(dot(velocity,rightDir),dot(velocity,upDir));
  float speed=length(tangent);
  vec2 along=tangent/(speed+.0001);
  along=speed>.025?along:vec2(0.,1.);
  vec2 across=vec2(along.y,-along.x);
  vec2 smear=size*(local.x*across+local.y*along*(1.+.51*speed*(1.-.64*mist)));
  p+=rightDir*smear.x+upDir*smear.y;
  delta=p-eye;z=dot(delta,forward);
  gl_Position=vec4(dot(delta,rightDir)*lens.x,dot(delta,upDir)*lens.y,z*1.000042-.11999,z);
}`,sprayFragment=`#version 300 es
precision highp float;
in vec2 local;
in float alpha;
in float mist;
out vec4 pixel;
void main(){
  float r=dot(local,local);
  float a=(1.-smoothstep(mix(.16,.01,mist),1.,r))*alpha;
  if(a<.009)discard;
  vec3 ice=mix(vec3(.50,.60,.61),vec3(.78,.85,.83),(1.-r)*(1.-.71*mist));
  pixel=vec4(ice,a);
}`;var scanAttribution="Contains modified Copernicus Sentinel data 2023",LAND_RADIUS=704,LAND_SIZE=1024,valleyLandNear=z=>z>=473;var valleyLandGLSL=`
vec2 valleyLandUV(vec2 p){
  return .5+(p-vec2(0.,${552}.0))/${LAND_RADIUS*2}.0;
}
`;var DUFF_SPAN=DETAIL_SPAN,{abs:abs25,cos:cos36,sin:sin36,hypot:hypot32,PI:PI21}=Math,leave=()=>({vertices:new Float32Array,indices:new Uint32Array}),valid=(x,z,c)=>{let d=x-path(z);return abs25(d)>limit(z)+.22&&abs25(d)<4.62&&!wetBank(d,z,.1)&&!(z>211&&z<232&&d>0)&&!(z>401&&z<424&&abs25(d)<2.7)&&abs25(z-c)<DUFF_SPAN*.5+.14};function unit12(a,b,c){let h=hypot32(a,b,c)||1;return[a/h,b/h,c/h]}function duffTile(tile,lite){let center=DUFF_SPAN*(tile+.5);if(center<95||center>532)return leave();let R=random(173155^tile*1779033703),scene=band(243,269,326,399,center),vertices=[],indices=[];clusters:for(let cluster=0;cluster<(lite?23:36);cluster++){let side2=R()<.5?-1:1,rank=.2+R()**1.65*2.82,z=center+(R()-.5)*8.7,shoulder=side2*(limit(z)+.8+rank),x=path(z)+shoulder,yaw=R()*6.2831853,wide=R()>.68,loose=.37+.56*R(),fallen=3+Math.floor(R()*(lite?6:10));for(let j=0;j<fallen;j++){if(indices.length+48>(lite?2200:4200)*3)break clusters;let t=(j+.5)/fallen,phi=R()*6.2831853,spread=Math.sqrt(R())*loose,xx=x+cos36(phi)*spread+cos36(yaw)*(t-.5)*.8,zz=z+sin36(phi)*spread+sin36(yaw)*(t-.5)*.81,axis=yaw+(R()-.5)*4.2,sn=sin36(axis),cs=cos36(axis),len=(.068+.18*R()**1.45)*(wide?1.28:1),breadth=len*(.16+.21*R()),curve6=(.006+R()*.058)*(1.12-.47*scene),leafType=R()>.66?57:56,lit=.55+R()*.44;if(!valid(xx,zz,center))continue;let base=groundY(xx,zz),pts=[];for(let i=0;i<5;i++){let s=i/4,taper=.084+.916*sin36(PI21*s)**1.12;for(let k of[-1,0,1]){let offset=breadth*k*taper,X2=xx+(s-.5)*len*cs-offset*sn,Z=zz+(s-.5)*len*sn+offset*cs;if(!valid(X2,Z,center)){pts.length=0;break}let bed=groundY(X2,Z);if(abs25(bed-base)>len*.54){pts.length=0;break}let Y=bed+.007+curve6*(.21+.79*s*s)*(.96+.21*abs25(k))+.007*taper*(k===0?1:0);pts.push([X2,Y,Z])}if(pts.length!==3*(i+1))break}if(pts.length!==15)continue;let start=vertices.length/STRIDE4;for(let row=0;row<5;row++)for(let k=0;k<3;k++){let p=pts[row*3+k],last2=pts[Math.max(0,row-1)*3+k],next=pts[Math.min(4,row+1)*3+k],a=pts[row*3+Math.max(0,k-1)],dx=pts[row*3+Math.min(2,k+1)].map((v,i)=>v-a[i]),dy=next.map((v,i)=>v-last2[i]),normal5=unit12(dx[1]*dy[2]-dx[2]*dy[1],dx[2]*dy[0]-dx[0]*dy[2],dx[0]*dy[1]-dx[1]*dy[0]);if(vertices.push(...p,...normal5,leafType,lit,k*.5,row/4),row&&k){let q=start+row*3+k;indices.push(q-4,q-3,q,q-4,q,q-1)}}}}return{vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}}function addDuff(old,tile,lite){let fresh=duffTile(tile,lite);if(!fresh.indices.length)return old;let vertices=new Float32Array(old.vertices.length+fresh.vertices.length);vertices.set(old.vertices),vertices.set(fresh.vertices,old.vertices.length);let indices=new Uint32Array(old.indices.length+fresh.indices.length);indices.set(old.indices);let n=old.vertices.length/STRIDE4,m=old.indices.length;for(let i=0;i<fresh.indices.length;i++)indices[m+i]=n+fresh.indices[i];return{vertices,indices}}var STRIDE13=10,layout5=[[108.6,-4.96,0,-.62,.89],[244.8,5.9,1,1.3,.88],[278.7,-5.86,0,.64,1],[287.5,6.46,1,-1.56,1.02],[321.8,-5.45,1,1.76,.9],[365.8,6.88,0,-1.44,1.11],[419.92,-4.84,2,.12,.91],[468.6,5.91,1,.58,.94],[517.4,-5.53,0,1.67,.87]],livingSites=Object.freeze(layout5.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),livingNear=z=>livingSites.some(site=>Math.abs(z-site.z)<23);function decodeLivingWood(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>395e3||v.getUint32(0)!==1498105652||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("Living woodland header");let data=[],p=8;for(let j=0;j<3;j++){if(p+8>v.byteLength)throw Error("Living woodland mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>7600||m<3||m>22497||m%3||p+n*18+m*2>v.byteLength)throw Error("Living woodland size");let vertices=new Float32Array(n*STRIDE13),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(Math.abs(xyz[0])>6.8||Math.abs(xyz[2])>6.8||xyz[1]<-.83||xyz[1]>16.4||mag<1e4||![54,42,43,79].includes(kind))throw Error("Living woodland vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE13)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Living woodland index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Living woodland extra bytes");return data}function placeLivingWood(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE13){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=1-.85*Math.min(1,Math.max(0,y)*.48),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function loadLivingWood(){try{let r=await fetch(new URL("./flora/living-wood.ykg?v=20261219.1",import.meta.url));return r.ok?decodeLivingWood(await r.arrayBuffer()):null}catch{return null}}var STRIDE14=10,layout6=[[16.9,2.82,1,.79,.95],[18.1,3.65,0,1.89,1.01],[23.2,2.49,2,1.3,1.02],[25.4,3.6,1,2.21,1.07],[31.4,2.3,0,-.52,1.01],[34.7,4.15,2,2.51,1.25],[39.2,2.57,1,-.72,1.23],[46.1,3.13,0,2.4,1],[54.2,5.52,1,.95,.95],[89.5,-2.39,2,-1.2,1.13],[92.1,-3.06,1,.54,.91],[97.8,-2.56,0,.58,.99],[101.7,-3.76,1,-.73,1.16],[107.3,-2.99,2,2.41,1.23],[124.1,-3.02,2,1.2,.97],[126.8,3.88,0,-.3,.91],[132.3,4.96,1,2.2,1.19],[136.8,-3.47,1,2.2,1.12],[142.9,3.28,2,.3,1.22],[145.2,-3.02,0,.8,1.04],[271.3,4.64,2,1.1,1.08],[275.9,-3.16,0,2.3,1.05],[282.5,2.15,1,-1.2,1.24],[282.9,3.04,2,2.6,1.22],[284.3,1.98,0,.34,1.06],[285.3,-2.37,1,1.18,1.26],[286.2,-1.84,2,.71,.98],[285.4,3.84,1,.86,1.48],[287.3,-2.76,2,-.2,1.16],[290.1,2.22,0,.43,1.12],[289.8,1.89,2,1.54,1.14],[291.7,5.02,1,2.72,1.34],[294.1,-3.25,2,2.08,.94],[298,3.95,1,1.26,1.1],[302.3,-3.8,0,2.3,1.2],[307.4,3.06,2,.8,.91],[476.1,-2.76,2,1.9,.95],[485.7,2.97,0,-1.8,1.09],[514.3,-2.91,1,2.01,1.04]],understorySites=Object.freeze(layout6.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),understoryNear=z=>z>=4&&understorySites.some(site=>Math.abs(z-site.z)<23);function unpackUnderstory(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>19e4||v.getUint32(0)!==1498109233||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("Understory header");let data=[],p=8;for(let j=0;j<3;j++){if(p+8>v.byteLength)throw Error("Understory mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>5400||m<3||m>10197||m%3||p+n*18+m*2>v.byteLength)throw Error("Understory size");let vertices=new Float32Array(n*STRIDE14),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(xyz.some(x=>Math.abs(x)>2.2)||mag<1e4||![54,49,51].includes(kind))throw Error("Understory vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE14)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Understory index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Understory extra bytes");return data}function placeUnderstory(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE14){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=.7-.34*Math.min(1,Math.max(0,y)),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function loadUnderstory(){try{let r=await fetch(new URL("./flora/understory.yku?v=20261224.1",import.meta.url));return r.ok?unpackUnderstory(await r.arrayBuffer()):null}catch{return null}}var STRIDE15=10,motifs2=[[104.5,-3.08,2,-.49,.96],[183.5,-2.74,0,-.46,.91],[276.3,-2.78,2,-.26,.91],[284.1,2.86,0,.15,1.09],[299.2,-3,1,.88,1.02],[309.6,-2.6,1,.68,.94],[352.8,3.1,1,-.53,1.07],[431.6,-2.92,0,.73,.95],[498.32,-2.91,3,1.28,.97]],deadwoodSites=Object.freeze(motifs2.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),deadwoodNear=z=>deadwoodSites.some(d=>Math.abs(d.z-z)<27);function decodeDeadwood(array){let v=new DataView(array);if(v.byteLength<40||v.byteLength>24e4||v.getUint32(0)!==1498104881||v.getUint16(4,!0)!==4||v.getUint16(6,!0)!==18)throw Error("Deadwood header");let parts=[],p=8;for(let k=0;k<4;k++){let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>1e4||m<3||m>15e3||m%3||p+18*n+2*m>v.byteLength)throw Error("Deadwood counts");let vertices=new Float32Array(n*STRIDE15),indices=new Uint32Array(m);for(let i=0;i<n;i++){let a=i*STRIDE15;for(let j=0;j<3;j++){let x2=v.getInt16(p+j*2,!0)/1e3;if(Math.abs(x2)>3.3)throw Error("Deadwood bounds");vertices[a+j]=x2}let x=v.getInt16(p+6,!0),y=v.getInt16(p+8,!0),z=v.getInt16(p+10,!0),d=Math.hypot(x,y,z);if(d<1e4)throw Error("Deadwood normals");let material=v.getUint8(p+12);if(material!==53&&material!==41&&material!==42&&material!==43&&material!==55&&material!==54&&material!==77)throw Error("Deadwood materials");vertices.set([x/d,y/d,z/d,material,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],a+3),p+=18}for(let i=0;i<m;i++,p+=2){let a=v.getUint16(p,!0);if(a>=n)throw Error("Deadwood indices");indices[i]=a}parts.push({vertices,indices})}if(p!==v.byteLength)throw Error("Deadwood trailing bytes");return parts}function bedDeadwood(geometry,site,groundY2){let{vertices,indices}=geometry[site.kind],bed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),rootX=path(site.z)+site.d,rootY=groundY2(rootX,site.z);for(let i=0;i<vertices.length;i+=STRIDE15){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),a=rootX+(c*x-s*z)*site.s,b=site.z+(s*x+c*z)*site.s,w=site.kind===0?.94-.3*Math.min(1,Math.max(0,y)):site.kind===3?1-.36*Math.min(1,Math.max(0,y/.86)):1,h=groundY2(a,b);bed.set([a,rootY+(h-rootY)*w+y*site.s-(site.kind===1?.132:.06),b,c*nx-s*nz,ny,s*nx+c*nz],i)}return{vertices:bed,indices}}async function loadDeadwood(){try{let r=await fetch(new URL("./hero/deadwood.ykd?v=20261221.2",import.meta.url));return r.ok?decodeDeadwood(await r.arrayBuffer()):null}catch{return null}}var shadowToeGLSL=`
vec3 forestShadowToe(vec3 c,float mood,float openness){
  float contrast=1.081+.033*mood;
  vec3 graded=max(vec3(0.),(c-.224)*contrast+.224);
  float luma=dot(c,vec3(.2126,.7152,.0722));
  float recover=(1.-smoothstep(.035,.175,luma))*.70*(1.-openness);
  return mix(graded,c,recover);
}
`;var rootSkinGLSL=`
float rootSkinWeight(float z,float distance,float up,float moss){
  return smoothstep(18.,32.,z)*(1.-smoothstep(533.,544.,z))*
    (1.-smoothstep(5.,16.,distance))*smoothstep(-.04,.65,up)*(1.-moss);
}
vec3 wornRootSkin(vec2 uv,float fine,float coarse,float variation){
  float bend=.18*sin(uv.y*.69)+.095*sin(uv.y*1.74);
  float fibre=n(vec2((uv.x+bend)*8.56,uv.y*.52)+vec2(.04*variation,.19));
  float slits=smoothstep(.38,.72,.68*fibre+.32*fine);
  float ridge=smoothstep(.32,.76,.56*coarse+.27*fibre+.17*variation);
  vec3 wood=mix(vec3(.264,.183,.122),vec3(.510,.367,.227),ridge);
  return wood*(1.-.30*slits);
}
`;var trailEarthGLSL=`
float treadEarthWeight(float d,float z,float distance){
  return smoothstep(250.,268.,z)*(1.-smoothstep(313.,335.,z))*
    (1.-smoothstep(14.,27.,distance))*(1.-smoothstep(1.35,1.82,abs(d)));
}
vec3 wetForestEarth(vec3 p,float d,vec4 tile,vec4 fine,float coarse,out float damp,out float mossTongue){
  vec2 at=vec2(p.x*.73+p.z*.169,p.z*.31-p.x*.228);
  float humusPatch=n(at*.63+vec2(.87,.22));
  float crumb=.53*tile.g+.32*fine.r+.15*coarse;
  float edge=smoothstep(.68,1.19,abs(d)+.25*(humusPatch-.50)+.14*(crumb-.50));
  damp=smoothstep(.24,.73,.59*humusPatch+.24*coarse+.17*tile.b)*(.47+.53*crumb);
  float sand=smoothstep(.26,.80,.39*fine.r+.33*crumb+.28*tile.r);
  vec3 rich=mix(vec3(.136,.103,.067),vec3(.288,.238,.169),sand);
  vec3 leafFibre=mix(vec3(.247,.175,.107),vec3(.449,.340,.223),sand);
  mossTongue=edge*smoothstep(.45,.80,.58*humusPatch+.29*crumb+.13*fine.g);
  return mix(leafFibre,rich,.37+.58*damp);
}
`;var boughSkinGLSL=`
float boughSkinWeight(float z,float distance,float moss){
 return smoothstep(272.,278.,z)*(1.-smoothstep(327.,343.,z))*
   (1.-smoothstep(8.,22.,distance))*(1.-moss);
}
vec3 boughBarkFibre(vec2 uv,vec4 tile,vec4 fine){
 float flex=.045*sin(uv.y*18.)+.016*sin(uv.y*46.);
 float stripe=n(vec2((uv.x+flex)*19.1,uv.y*2.34)+vec2(tile.r*.057,.17));
 float small=n(vec2((uv.x+flex)*36.1,uv.y*5.27)+vec2(tile.b*.026,.12));
 float crack=smoothstep(.45,.79,.61*stripe+.39*small);
 float ridge=smoothstep(.18,.77,.58*stripe+.25*fine.r+.17*tile.b);
 vec3 old=mix(vec3(.109,.079,.055),vec3(.337,.253,.170),ridge);
 return old*(1.-.33*crack);
}
`;var crownReliefGLSL=`
float crownReliefWeight(float distance,float aboveTree,float vegetation){
 return (1.-smoothstep(335.,660.,distance))*smoothstep(24.,58.,distance)*
   (1.-aboveTree)*smoothstep(.15,.73,vegetation);
}
vec3 crownRelief(vec4 crown,float weight,float light){
  float height=crown.r,occlusion=crown.a;
  float recess=(1.-smoothstep(.14,.49,height))*(1.-smoothstep(.38,.65,occlusion));
  float crest=smoothstep(.32,.76,height)*smoothstep(.40,.73,occlusion);
  float spacing=(recess*.58+max(.0,.54-occlusion)*.66);
  // Separate rounded canopy highlights from tiny inter-crown contact
  // shade. Shadow sides are cooler, never literal black stipple.
  vec3 valley=vec3(.355,.47,.53),tip=vec3(1.31,1.19,.95);
  vec3 relief=mix(vec3(1.),valley,spacing)*mix(vec3(1.),tip,crest*(.35+.56*light));
  return mix(vec3(1.),relief,weight);
}
`;var cedarBarkGLSL=`
vec3 cedarBarkFinish(float longitudinal,float fine,float macro,float surface,float moss,float up,float distance){
 float W=(1.-smoothstep(14.,32.,distance))*(1.-smoothstep(.12,.88,moss))*(1.-smoothstep(.30,.92,up));
 float crack=(1.-smoothstep(.035,.145,abs(longitudinal-.52)))*smoothstep(.28,.72,fine)*(.55+.45*macro);
 float ridge=smoothstep(.55,.8,longitudinal)*smoothstep(.36,.78,surface)*(.54+.46*fine);
 float flakes=smoothstep(.49,.81,.53*fine+.47*macro)*(1.-.62*crack);
 return W*vec3(crack,ridge,flakes);
}
`;var canopySkyGapGLSL=`
vec3 canopySkyGap(vec3 base,float up,float forestMood,float cloud){
 float W=.86*smoothstep(.04,.52,up)*(1.-.36*forestMood);
 float blue=smoothstep(.10,.60,up);
 vec3 c=mix(vec3(.76,.83,.88),vec3(.43,.63,.81),blue);
 return mix(base,mix(c,vec3(.96,.955,.919),cloud*.74),W);
}
`;var mossFiberGLSL=`
vec3 mossFiberResponse(float coverage,float distance,float view,float sun,float beam,float textureLight,float wetness){
 float W=clamp(coverage,0.,1.)*(1.-smoothstep(14.,31.,distance));
 float rim=pow(1.-clamp(view,0.,1.),1.65);
 float ao=.71+.29*smoothstep(.21,.79,textureLight);
 float shade=1.-W*(1.-ao)*(1.-rim);
 float wet=clamp(wetness,0.,1.);
 float wrap=max(0.,clamp((sun+.31)/1.31,0.,1.)-max(0.,sun));
 float scat=W*beam*wrap*(.65+.30*rim)*(.79+.21*wet);
 float tip=W*beam*rim*smoothstep(-.04,.7,sun)*(.12+.075*wet)*(.6+.4*smoothstep(.22,.78,textureLight));
 return vec3(shade,scat,tip);
}
`;var layeredAirGLSL=`
float layeredAirScale(float distance,float relativeHeight,float ravine,float lee,float openness){
  float middle=smoothstep(1.8,11.,distance)*(1.-smoothstep(24.,49.,distance))*(1.-openness);
  float low=1.-smoothstep(-.4,6.2,relativeHeight);
  float damp=ravine*low*(.27+.73*lee);
  return 1.+middle*(-.29+.17*damp-.07*(1.-low));
}
`;var pebbleContactGLSL=`
float grovePebblePatina(float z,float distance,float facet,float stain){
 return smoothstep(268.,283.,z)*(1.-smoothstep(310.,330.,z))
  *(1.-smoothstep(9.,24.,distance))*(.31+.56*(1.-smoothstep(.14,.76,facet)))
  *(.61+.39*smoothstep(.26,.80,stain));
}
`;var groveLeafGLSL=`
float groveShadeLeaf(float z,float dist,float age){
 return smoothstep(264.,280.,z)*(1.-smoothstep(314.,331.,z))
  *(1.-smoothstep(8.,22.,dist))*(.52+.48*smoothstep(.25,.83,age));
}
`;var summitStoneGLSL=`
vec3 summitStoneBed(vec3 previous,vec2 surface,vec3 normal,vec4 fine, float weather,
    float rainfall,float grade,float z,float distanceToStone,out float lichen,out float seam){
  float near=smoothstep(544.,549.,z)*(1.-smoothstep(10.,25.,distanceToStone));
  vec2 strike=mat2(.809,.59,-.59,.809)*surface;
  float bend=.19*n(strike*vec2(.51,.31))-.096;
  float strata=n(vec2((strike.x+bend)*.52,strike.y*.136+.39));
  float layer=n(strike*vec2(.89,.49)+vec2(.07,.12));
  float breakline=abs(strata-.503-.079*(layer-.50));
  seam=(1.-smoothstep(.029,.122,breakline))*smoothstep(.26,.68,.56*layer+.44*weather);
  float flake=smoothstep(.54,.85,.57*fine.r+.31*layer+.12*strata);
  float mineral=smoothstep(.28,.78,.71*layer+.29*fine.b);
  vec3 slate=mix(vec3(.181,.221,.222),vec3(.607,.594,.551),mineral);
  slate*=mix(vec3(1.096,1.034,.955),vec3(.77,.83,.91),rainfall*.82);
  float junction=(1.-smoothstep(.035,.135,abs(layer-.616)))*smoothstep(.29,.79,weather);
  slate*=1.-.18*junction*(.64+.36*rainfall);
  slate=mix(slate,vec3(.775,.755,.685),seam*(.56+.40*flake));
  slate-=vec3(.049,.034,.024)*smoothstep(.47,.85,rainfall)*flake;
  float rim=(1.-smoothstep(.54,.91,normal.y))*.79+.12;
  lichen=near*rim*smoothstep(.62,.86,.54*layer+.27*flake+.19*fine.g)*(1.-seam*.82);
  seam*=near;
  return mix(previous,slate,near*(.55+.31*grade));
}
`;var summitReliefGLSL=`
float ridgeAirFill(float distance,float strike){
  return smoothstep(78.,190.,distance)*(1.-smoothstep(418.,1070.,distance))*
    (1.-smoothstep(.37,.89,strike));
}
// The denser middle slopes below the rock carry cool bounced sky;
// close hornfels and the far silhouette keep their own appearance.
vec3 ridgeReliefTint(vec3 land,float weight,float valley,float patchwork,float lit){
  float shade=weight*(.31+.69*valley);
  vec3 cool=vec3(.103,.177,.200);
  vec3 warm=vec3(.327,.301,.173);
  vec3 up=mix(cool,warm,smoothstep(.46,.82,lit)*(.34+.20*patchwork));
  return mix(land,land*vec3(.91,1.017,1.105)+up*.39,shade*(.38+.45*patchwork));
}
`;var range2=[263,278,311,337],view=[7,20];var rootFinishGLSL=`
float rootFinishWeight(float z,float dist){
  return smoothstep(${range2[0]}.0,${range2[1]}.0,z)*(1.-smoothstep(${range2[2]}.0,${range2[3]}.0,z))
    *(1.-smoothstep(${view[0]}.0,${view[1]}.0,dist));
}
vec4 mossRootAccent(vec2 uv,vec4 tile,vec4 fine,float up){
  float twist=uv.x+.047*sin(uv.y*2.68)+.027*tile.b;
  float seams=.63*n(vec2(twist*7.3,uv.y*.77))+.37*fine.r;
  float cracks=smoothstep(.47,.82,seams);
  float mineral=smoothstep(.55,.79,.66*fine.g+.34*tile.b);
  float mossNape=smoothstep(.24,.86,up)*smoothstep(.43,.79,.58*tile.g+.28*cracks+.14*fine.b);
  float shoulder=smoothstep(.12,.7,up);
  vec3 lift=mix(vec3(.82,.78,.75),vec3(1.25,1.14,1.05),(.62*cracks+.38*mineral)*(.57+.43*shoulder));
  return vec4(lift,mossNape);
}
`;var tone={needles:{old:[.69,.79,.92],tips:[1.04,1.07,.89]},evergreen:{old:[.89,.86,.74],tips:[1.13,1.051,.86]},mixed:{old:[.78,.84,.825],tips:[1.107,1.057,.878]},underside:[.92,.975,1.085],wet:[.95,.974,1.014]};var color=a=>"vec3("+a.map(v=>v.toFixed(3)).join(",")+")",expr=t=>"mix("+color(t.old)+","+color(t.tips)+",young)",evergreenSurfaceGLSL=`
vec3 canopyFinish(int species,float young,float damp,bool underside){
 vec3 pigment=species==25?${expr(tone.needles)}:
                 species==40?${expr(tone.evergreen)}:${expr(tone.mixed)};
 pigment*=mix(vec3(1.),${color(tone.wet)},damp);
 return pigment*(underside?${color(tone.underside)}:vec3(1.));
}
`;var treeLeafTissueGLSL=`
vec3 treeLeafTissue(float t,float age,float damp,bool underside){
 float young=smoothstep(.27,.90,.49*t+.51*age);
 float veil=.19+young*.63;
 float glaze=(.32+.68*damp)*(.37+.63*young);
 return vec3(veil,.72-.30*glaze+(underside?.085:0.),(.064+.147*glaze)*(underside?.45:1.));
}
`;var bridgeWireGLSL=`
float weatherBridgeWire(float crevice,float distanceToWire,float grain,float grime){
 float driven=smoothstep(.23,.80,grain*.55+grime*.45);
 return (1.-smoothstep(2.7,6.8,distanceToWire))*driven*(.67+.33*crevice);
}
`;var sevenLoamGLSL=`
vec3 sevenLoam(vec3 p,float d,vec4 fine,vec4 tile,float coarse,float dist,out float moisture,out float tint){
 // Put cinnamon-brown, springy duff at the actual roots, not a line
 // drawn around the many triangles of the model. Keep mineral crown
 // patches light in the middle of the trail.
 float rootBed=(1.-smoothstep(2.4,3.4,length(vec2(d+3.12,(p.z-243.8)*.61))))*smoothstep(-1.16,-.36,-d);
 float trail=1.-smoothstep(.58,1.49,abs(d));
 float lengthwise=smoothstep(225.,235.,p.z)*(1.-smoothstep(253.,265.,p.z))*(1.-smoothstep(12.,23.,dist));
 float fibres=.49*tile.g+.27*fine.r+.24*coarse;
 float chip=smoothstep(.46,.79,.55*fine.g+.45*tile.r);
 float soft=smoothstep(.28,.755,.57*coarse+.29*tile.b+.14*fine.b);
 vec3 warm=mix(vec3(.117,.090,.065),vec3(.403,.297,.194),fibres);
 vec3 silt=mix(vec3(.114,.108,.078),vec3(.287,.273,.212),fibres);
 vec3 duff=mix(warm,silt,.68*soft);
 vec3 grain=mix(vec3(.315,.261,.193),vec3(.492,.426,.311),fibres);
 moisture=soft*(.46+.34*rootBed+.20*(1.-chip));
 tint=lengthwise*max(.52*trail,rootBed);
 return mix(duff,grain,chip*(.32+.31*trail)*(1.-.54*moisture));
}
`;var satsukiDeckGLSL=`
vec4 satsukiDeck(vec3 p,vec2 uv,vec3 normal,float dist,vec4 fine,vec4 tile){
 float weight=smoothstep(55.,57.,p.z)*(1.-smoothstep(87.,89.,p.z))*(1.-smoothstep(9.,18.,dist));
 if(weight<=.002||normal.y<.38)return vec4(0.);
 float curvature=abs(uv.x-.53)*2.;
 float heel=smoothstep(.22,.70,curvature);
 float plate=floor(p.z*4.+.49);
 float seed=fract(sin(plate*4.04+7.91)*3921.071);
 // Some wet boards remain in the shadow of both banks. Fibre follows
 // the real transverse grain and starts anew at the end of each plank.
 float broad=n(vec2(p.x*.83,p.z*.145+.11*seed));
 float drift=clamp(.57*tile.g+.27*fine.r+.16*seed,0.,1.);
 float rain=smoothstep(.34,.68,.52*broad+.21*drift+.27*heel);
 float spanFade=1.-smoothstep(.16,.62,abs(uv.y-.55));
 float pooled=smoothstep(.416,.745,.66*rain+.23*drift+.11*seed)*spanFade;
 float soft=1.-smoothstep(.013,.057,length(fwidth(uv)));
 float staple=.56*fine.g+.44*tile.r;
 float scuff=smoothstep(.51,.78,.64*staple+.36*drift)
  *(1.-smoothstep(.21,.66,curvature))*soft*(.5+.5*seed);
 return vec4(rain,pooled,scuff,weight);
}
`;var fordFinishGLSL=`
float fordStoneWeight(float z,float dist){
 return smoothstep(123.,130.,z)*(1.-smoothstep(138.,143.,z))*(1.-smoothstep(13.,28.,dist));
}
vec3 mineralFord(vec3 p,vec3 normal,vec4 fine,vec4 tile,float coarse,float height,out float chip,out float porous){
 vec2 face=vec2(p.x*.69+p.z*.58,p.y*1.13-p.z*.212);
 float shale=n(face*vec2(.412,.378)+vec2(.078,.125));
 float groove=n(face*vec2(1.29,.88)+.25*shale);
 float plate=smoothstep(.33,.75,.54*shale+.29*coarse+.17*tile.r);
 float rib=shale*.27+groove*.54+.19*fine.r;
 float seam=(1.-smoothstep(.026,.098,abs(rib-.493)))*(.33+.67*plate);
 float crystals=smoothstep(.55,.865,.38*fine.g+.32*tile.r+.30*groove);
 float exposed=smoothstep(.07,.83,normal.y+.12*plate);
 float iron=smoothstep(.21,.75,.56*coarse+.44*groove);
 vec3 charcoal=mix(vec3(.126,.171,.174),vec3(.393,.370,.316),plate);
 vec3 dry=mix(vec3(.311,.364,.338),vec3(.652,.578,.450),iron);
 float stepWet=(1.-smoothstep(.064,.88,height))*(.36+.64*smoothstep(.16,.82,shale));
 vec3 faceColour=mix(charcoal,dry,exposed*(1.-stepWet)*.74);
 vec3 crystalline=mix(vec3(.35,.354,.306),vec3(.70,.684,.587),exposed);
 faceColour=mix(faceColour,crystalline,crystals*.44*(1.-stepWet*.76));
 chip=seam*stepWet;
 porous=plate*(1.-.64*stepWet)+.17*groove;
 return faceColour*(1.-.34*seam);
}
`;var glassStems=Object.freeze([[5.174,219.726,.182,16.05],[3.617,222.051,.229,16.15],[2.704,226.121,.184,15.96],[11.698,212.905,.249,15.99],[2.051,218.27,.183,17.09]].map(Object.freeze));var glassInterior=`
float softHutTrunk(vec3 p,vec3 R,vec4 tree){
  vec2 displacement=tree.xy-p.xz;
  float vv=max(.004,dot(R.xz,R.xz));
  float along=dot(displacement,R.xz)/vv;
  if(along<1.4)return 0.;
  float height=p.y+along*R.y-tree.w;
  float across=abs(displacement.x*R.z-displacement.y*R.x)*inversesqrt(vv);
  float crown=smoothstep(-.30,.55,height)*(1.-smoothstep(7.,13.,height));
  return (1.-smoothstep(tree.z*.61,tree.z*2.06+.25,across))*crown;
}
vec3 reflectHutForest(vec3 p,vec3 ray,float moisture,float angle,vec3 irradiance){
  float trim=0.;
  ${glassStems.map(site=>`trim=max(trim,softHutTrunk(p,ray,vec4(${site.map(x=>x.toFixed(3)).join(",")})));`).join(`
  `)}
  float canopy=n(ray.xz*vec2(3.7,4.21)+vec2(.22*ray.y,.13));
  float mottled=.53+.47*smoothstep(.25,.78,.63*canopy+.37*max(.0,ray.y));
  float ground=1.-smoothstep(-.26,.07,ray.y);
  vec3 soft=mix(vec3(.14,.175,.129),vec3(.245,.288,.269),1.-ground);
  vec3 mixed=mix(soft,clamp(irradiance*1.1,vec3(.08),vec3(.46)),.21);
  float coating=(.280+.236*angle)*(1.-.48*moisture);
  return mixed*mixed*coating*mottled*(1.-trim*.66);
}
`;var mossTreadGLSL=`
// Soft soil both from dark humus and the pale grains still exposed on
// the higher dry crowns. It is not a homogeneous track of light gravel.
float shadedDirt(float d,float z){
 return smoothstep(237.,256.,z)*(1.-smoothstep(308.,338.,z))
  *(1.-smoothstep(.64,1.38,abs(d-treadOffset(d,z))));
}
vec3 wetMulch(vec3 p,float d,vec4 fine,vec4 tile,float coarse,out float damp,out float pockets){
 float seam=n(vec2(p.x*.84+.21*p.z,p.z*.107-.266*p.x)+vec2(.14*tile.r,.249));
 float loops=n(p.xz*vec2(2.10,.408)+vec2(.025,.17*seam));
 float sediment=smoothstep(.25,.81,.66*seam+.21*loops+.13*coarse);
 float tint=smoothstep(.21,.83,.57*fine.g+.25*tile.r+.18*loops);
 float leafDust=smoothstep(.52,.83,.58*fine.r+.33*tile.g+.09*seam);
 damp=smoothstep(.27,.79,.54*seam+.24*loops+.22*coarse)*(1.-.62*leafDust);
 pockets=smoothstep(.47,.77,.68*loops+.32*sediment)
  *smoothstep(.16,.48,abs(d))*(1.-smoothstep(.79,1.09,abs(d)));
 vec3 leafOre=mix(vec3(.199,.124,.077),vec3(.504,.394,.268),tint);
 vec3 ground=mix(vec3(.125,.116,.092),vec3(.352,.321,.243),tint);
 vec3 lit=mix(leafOre,ground,.38+.53*damp);
 return mix(lit,vec3(.458,.387,.254)*(.84+.23*leafDust),leafDust*.30);
}
`,rills=[[267.3,275.9,282.2,288.1,-.38,.112,.2],[277.3,282.5,290.7,296.1,.48,.138,2.4],[286.2,294.1,296.8,303.6,-.29,.139,3.2],[296.5,302.3,309.7,315.9,.41,.107,1.2]],precise=v=>v.toFixed(4);var rainTrackGLSL=`
float oldGroveWetTrace(float d,float z){
 float wet=0.;
 ${rills.map(r=>`
   {float off=d-(${precise(r[4])}+.17*sin(z*.32+${precise(r[6])})+.052*sin(z*.93+${precise(r[6]*2)}));
   float width=${precise(r[5])};
   float feather=smoothstep(${precise(r[0])},${precise(r[1])},z)*(1.-smoothstep(${precise(r[2])},${precise(r[3])},z));
   wet=max(wet,feather*(1.-smoothstep(width*.14,width*2.1,abs(off))));}
 `).join("")}
 return wet;
}
`;var forestVolumeGLSL=`
vec3 forestVolume(vec3 ray,float z,float jitter,float low,bool refined){
  if(openness>.997)return vec3(0.);
  float reach=refined?22.7:17.;
  float d=min(z/max(.291,dot(ray,forward)),reach);
  float scatter=0.,weight=0.;
  int probes=refined?(low>.5?12:23):(low>.5?4:7);
  float core=smoothstep(246.,273.,eye.z)*(1.-smoothstep(312.,343.,eye.z));
  for(int k=0;k<23;k++){
    if(k>=probes)break;
    float along=(float(k)+.35+jitter*.30)/float(probes);
    vec3 p=eye+ray*d*along;
    float density=.49+.46*smoothstep(-1.2,2.8,4.5-abs(p.y-eye.y+.8));
    float channel=refined?lightPools(p.xz):0.;
    density*=1.+(core*.81+.18)*channel;
    vec3 at=lightSpace(p)*.5+.5;
    float cover=1.-smoothstep(.419,.496,max(abs(at.x-.5),abs(at.y-.5)));
    float sunlit=texture(shade,at-vec3(0.,0.,.00017))*cover;
    float fade=(.85+.15*along)*density;
    scatter+=sunlit*fade;
    weight+=fade;
  }
  float facing=max(.0,dot(ray,sun));
  float field=(1.-exp(-d*(refined?.056:.071)));
  float vol=field*(.056+.45*pow(facing,4.7))*(1.-.15*core);
  vec3 shaft=mix(vec3(.995,.861,.625),vec3(.992,.928,.758),core);
  float opening=lightPools((eye+ray*min(11.,d*.69)).xz);
  vec3 c=shaft*(scatter/max(.1,weight))*vol*(1.-openness)*(1.+forestMood*.22+opening*.75);
  float veil=opening*(1.-exp(-d*.058))*(1.-openness)*smoothstep(-.20,.32,ray.y);
  c+=vec3(.010,.024,.026)*veil;
  float local=1.-exp(-integratedShafts(ray,d,low)*(.137+.189*core));
  vec3 airborne=mix(vec3(.497,.576,.471),vec3(.824,.749,.542),.37+.63*pow(facing,2.34));
  c+=airborne*local*(1.-openness)*(.54+core*.49);
  c+=garden*vec3(.007,.012,.009)*smoothstep(5.,32.,z);
  float humid=riverAir*smoothstep(8.,32.,z)*(1.-smoothstep(.025,.235,ray.y));
  c+=vec3(.019,.029,.023)*humid;
  return c;
}
float volumeDepth(float z){ return log2(1.+min(z,128.))/7.012; }
`,volumeUpsampleGLSL=`
uniform sampler2D volumeMap;
uniform vec2 volumeSize;
uniform float volumeAvailable;
vec3 sampleVolume(vec2 uv,float z){
  vec2 relative=uv*volumeSize-.5, cell=floor(relative),bary=fract(relative);
  float guide=volumeDepth(z),total=.0;
  vec3 c=vec3(0.);
  for(int j=0;j<4;j++){
    vec2 d=vec2(float(j&1),float(j>>1));
    vec2 s=(clamp(cell+d,vec2(0.),volumeSize-1.)+.5)/volumeSize;
    vec4 data=texture(volumeMap,s);
    vec2 area=mix(1.-bary,bary,d);
    float weight=area.x*area.y/(.0025+pow(1.7*abs(data.a-guide),2.));
    total+=weight;c+=data.rgb*weight;
  }
  return c/max(total,.001);
}
`;var mistPockets=Object.freeze([[-3.86,1.4,37.87,1.26,.36,1.38,.137,0],[-3.1,1.29,35.6,1.36,.29,1.74,.104,0],[-3.22,1.63,38.14,.53,.44,.85,.119,0],[-5.77,3.8,41.02,.65,.34,.84,.124,0],[-2.32,-1.25,64.61,1.92,.39,6.08,.027,1],[1.13,-2.91,76.4,3.31,.51,7.31,.025,1],[4.07,6.89,135.85,3.89,.28,1.28,.047,2],[10.12,6.56,137.75,4.15,.38,1.26,.031,2]].map(Object.freeze));var literal=n=>Number(n).toFixed(4),lines=mistPockets.map(([x,y,z,rx,ry,rz,w,group])=>`  if(zone==${group}) mist+=${literal(w)}*pocket(clearance,ray,
      vec3(${[x,y,z].map(literal).join(",")}),vec3(${[rx,ry,rz].map(literal).join(",")}),${literal(z*.27)});`).join(`
`),riverMistGLSL=`
float pocket(float depth,vec3 ray,vec3 center,vec3 size,float phase){
  vec3 drift=vec3(.21*sin(time*.39+phase),.029*sin(time*.52+phase),.18*cos(time*.28+phase));
  vec3 off=(eye-center-drift)/size,along=ray/size;
  float qa=dot(along,along),qb=dot(along,off),qc=dot(off,off);
  float disc=qb*qb-qa*(qc-1.);
  if(disc<=0.)return .0;
  float root=sqrt(disc);
  float a=max(0.,(-qb-root)/qa),b=min(depth,(-qb+root)/qa);
  if(a>=b)return .0;
  // Integral of 1-(ray point in the scaled ellipsoid)^2.
  float area=(b-a)*(1.-qc-qb*(a+b)-qa*(a*a+a*b+b*b)/3.);
  vec3 p=eye+ray*(a+b)*.5;
  float banding=.5+.5*sin(3.72*p.x+2.26*p.z+.84*p.y+sin(p.y*4.9-.36*time));
  return max(0.,area)*(.68+.32*banding);
}
float riverMoisture(vec3 ray,float clearance){
  if(eye.z<20.||eye.z>151.||eye.z>104.&&eye.z<116.)return .0;
  int zone=eye.z<52.?0:eye.z<115.?1:2;
  float mist=.0;
${lines}
  return 1.-exp(-min(.38,mist));
}
`;var{sin:sin37,cos:cos37}=Math;var leafMotionGLSL=`
vec2 groveWind(vec3 p,float t){
  float across=dot(p.xz,vec2(.510,-.861));
  float wave=.56*sin(.67*t-across*.13)+.28*sin(.31*t-across*.072+.76)
             +.16*cos(1.21*t-across*.42+p.y*.073);
  float cover=sin(.031*p.z+1.43);
  float shelter=.69+.31*cover*cover;
  float curl=.29*sin(t*.85+.40*p.x+p.z*.019);
  return vec2(wave,curl)*shelter;
}
vec3 leafFlex(vec3 p,float tip,float t){
  vec2 w=groveWind(p,t);
  float bow=tip*tip,f=.006*sin(2.04*t+p.x*.81-p.z*.519);
  return bow*vec3(.025*w.x+.008*w.y+f,
    .005*w.x+.005*sin(1.64*t+p.x*.29+p.z*.41),
    -.033*w.x+.006*w.y+.46*f);
}
`;var HOLD=[263.5,273,306,321.8],GROVE_WIDTH=[3.2,5.94],POOLS=[[279.24,.64,1.63,2.4,-.31,.68],[285.48,-.54,1.41,2.77,.31,.94],[298.26,.59,1.95,3.51,-.175,.65],[309.17,-.89,2.02,4.74,.235,.72]];var f3=x=>x.toFixed(4),grovePenumbraGLSL=`
float grovePenumbra(vec3 p,vec3 n,int kind,vec2 uv) {
  bool isGround=kind==0||kind==8||kind==20||kind==52||kind==17||kind==21||kind==56||kind==57;
  if(!isGround||p.z<${HOLD[0]}||p.z>${HOLD[3]})return 0.;
  float glade=smoothstep(${HOLD[0]},${HOLD[1].toFixed(1)},p.z)*(1.-smoothstep(${HOLD[2].toFixed(1)},${HOLD[3]},p.z));
  float corridor=kind==0?(1.-smoothstep(${GROVE_WIDTH[0]},${GROVE_WIDTH[1]},abs(uv.x))):.72;
  return glade*corridor*smoothstep(.07,.52,n.y);
}
float groveFloorBounce(float z,float d,float shape){
  float floorLight=0.;
  ${POOLS.map(([z,d,w,l,k,s])=>`{
     float y=z-${f3(z)};
     vec2 q=vec2((d-(${f3(d)})+y*(${f3(k)}))/${f3(w)},y/${f3(l)});
     floorLight=max(floorLight,${f3(s)}*exp(-dot(q,q+vec2(.063*shape,0.))));
   }`).join(`
`)}
  return floorLight;
}
`;var entryDeckRainGLSL=`
vec3 entryDeckRain(vec3 p,vec2 uv,float up,float dist){
  if(up<.68||p.z<${-4.85}||p.z>${16.82}||dist>15.8)return vec3(0.);
  float board=floor(p.z*4.+.48);
  float seed=fract(sin(board*26.319+13.442)*15719.316);
  float slot=fract(sin(board*.865+1.77)*1931.42);
  float visible=(1.-smoothstep(11.,15.8,dist))*smoothstep(.68,.91,up);
  float border=smoothstep(.03,.21,uv.x)*(1.-smoothstep(.80,.99,uv.x))*
    smoothstep(.05,.20,uv.y)*(1.-smoothstep(.79,.98,uv.y));
  float stain=.53*n(vec2(p.x*.98,p.z*.73))+.47*n(vec2(p.x*3.34+board*.31,uv.y*2.4));
  float soaked=smoothstep(.39,.85,stain+(slot-.50)*.20);
  float into=.23+.54*seed,lo=.26+.42*slot;
  vec2 at=vec2((uv.x-into)*(3.67+1.41*slot),(uv.y-lo)*(4.09+1.83*seed));
  at.y+=.29*sin(uv.x*5.13+board*.671);
  float dent=.069*sin(uv.x*34.4+board*2.1)+.045*sin(uv.y*32.2-uv.x*21.7);
  float spread=(1.-smoothstep(.41,.98,sqrt(dot(at,at))+dent))*border;
  float streak=n(vec2(uv.x*4.5+(board*.65),uv.y*11.9));
  float erosion=smoothstep(.18,.56,.62*streak+.38*stain);
  float pooled=spread*smoothstep(.29,.68,slot)*(.45+.55*erosion);
  float dryness=1.-smoothstep(.03,.21,abs(uv.y-.093))*.13;
  return vec3(soaked*visible*dryness,pooled*visible,
      smoothstep(.47,.74,streak)*visible*spread*erosion);
}
`;var CENTRE=-4.75,EDGE=3.04,CURVE=.75,CUT=.23;var entryWetRockGLSL=`
float entryRockWetness(vec3 p,float grainOffset,vec3 normal,out float mineralEdge,out float trickle){
  mineralEdge=0.;trickle=0.;
  if(p.z< -6.||p.z>46.)return 0.;
  float z=p.z,w=smoothstep(22.,53.,z);
  float edgePath=(4.*sin(z*.071)-1.65*sin(z*.139)+6.*sin(z*.034))*(1.-smoothstep(17.,53.,z));
  float centre=edgePath+(${CENTRE})+${CURVE}*sin(z*.17-1.);
  float corridor=abs(p.x-edgePath);
  float width=${EDGE}+.32*sin(z*.225);
  float water=mix(.062*z,2.28,w)-1.08-${CUT}*sin(z*.36)+.07*sin(z*1.6);
  float bank=abs(p.x-centre)-width;
  float wetEdge=(1.-smoothstep(.40,2.66,bank))*smoothstep(1.24,2.36,corridor)* (1.-smoothstep(40.,46.,z));
  if(wetEdge<.002)return 0.;
  float mark=p.y-water+.27*(grainOffset-.5);
  vec2 along=vec2(p.x*.419+p.z*.243,p.y*.31-p.z*.084);
  float gray=n(along+vec2(.05,.38));
  float drip=n(vec2(along.x*2.26,along.y*.69+.17*gray));
  float frost=smoothstep(.38,.81,.59*gray+.41*drip);
  float wet=wetEdge*(1.-smoothstep(.041,1.13,mark));
  float stripe=(1.-smoothstep(.094,.319,abs(mark-.115+.13*(gray-.5))));
  float face=1.-smoothstep(.37,.91,normal.y);
  mineralEdge=wetEdge*stripe*(.14+.86*frost);
  trickle=wetEdge*face*smoothstep(.52,.78,drip)*(1.-smoothstep(.31,2.46,mark));
  return wet*(.65+.35*frost);
}
`;var{sin:sin38,abs:abs26,max:max22}=Math;var scrambleWashGLSL=`
float scrambleRain(float z){
  return smoothstep(449.,455.,z)*(1.-smoothstep(533.,540.,z));
}
float washGroove(float d,float z){
  float a=.443+.134*sin(.127*z+.12)+.057*sin(.436*z);
  float b=-.462+.102*sin(.166*z+.96)+.051*sin(.357*z+2.1);
  float erosionA=smoothstep(.12,.73,.52+.36*sin(.219*z)+.17*sin(.557*z+2.0));
  float erosionB=smoothstep(.24,.86,.53+.39*sin(.277*z+1.16)+.15*sin(.663*z));
  float widthA=.081+.044*erosionA,widthB=.070+.038*erosionB;
  float laidA=(1.-smoothstep(.017,widthA,abs(d-a)))*erosionA;
  float laidB=(1.-smoothstep(.015,widthB,abs(d-b)))*erosionB;
  return max(laidA,laidB)*scrambleRain(z);
}
vec2 tiltedGraniteJoints(vec3 p,vec3 N,float grit){
  vec2 face=vec2(p.x*.629+p.z*.79,p.y*1.35-p.z*.73+.197*p.x);
  float fault=n(face*vec2(.413,.28)+vec2(12.50,.39));
  float split=n(face*vec2(.753,1.14)+vec2(.478,.046));
  float weather=smoothstep(.24,.76,.75*fault+.25*grit);
  float u=face.y+.46*split+.19*n(face*vec2(.747,.303))+.14*weather;
  float v=face.x*.58+face.y*.39+.27*fault+.21*n(face*vec2(.530,.369));
  float joint=(1.-smoothstep(.017,.084,abs(fract(u*.82+.04)-.37)))*(.31+.69*weather);
  float crossJoint=(1.-smoothstep(.022,.108,abs(fract(v+.21)-.67)))*(.32+.68*split);
  float quartz=1.-smoothstep(.033,.089,abs(fract(u*.82+.04)-.415));
  quartz*=smoothstep(.57,.83,.59*split+.41*fault)*smoothstep(.20,.85,N.y+.14*fault);
  return vec2(max(joint,.51*crossJoint),quartz);
}
`;var fieldGradeGLSL=`
float fieldCurve(float y){
  y=clamp(y,0.,1.);
  // Cool shadows stay dark. Only the exposed wood and waxy leaves
  // rise through the upper midrange, with the same white endpoint.
  return .72*y+.56*smoothstep(.098,.37,y)*pow(1.-y,.92)+.28*y*smoothstep(.48,1.,y)
    +.137*smoothstep(.28,.63,y)*(1.-smoothstep(.68,1.,y));
}
vec3 fieldGrade(vec3 c,float amount){
  float y=dot(c,vec3(.2126,.7152,.0722));
  float value=mix(y,fieldCurve(y),amount)/max(.003,y);
  float foliage=clamp((c.g-c.r)/max(.09,y),0.,1.);
  float cool=amount*smoothstep(.03,.34,foliage)*(1.-smoothstep(.22,.49,y));
  // The field photos separate wet, saturated, dark moss from the
  // neutral warm highlights seen through the brighter side of leaves.
  // Ambient water and the wet materials already contribute blue.
  // Leave headroom for this grade rather than tinting those surfaces twice.
  float room=1.-.61*smoothstep(.49,.92,c.b/max(.025,c.g));
  vec3 c0=c*value*vec3(1.-.251*.83*cool*room,1.+.035*cool,1.+.43*.80*cool*room);
  float verdant=amount*smoothstep(.052,.34,foliage);
  float bright=verdant*smoothstep(.258,.601,y);
  float deep=verdant*(1.-smoothstep(.141,.355,y))*smoothstep(.042,.101,y);
  return c0*vec3(1.-.136*.97*deep+.15*1.12*bright,1.+.078*1.10*bright,
                 1.+.12*.97*deep*room-.15*1.12*bright);
}
`;var ridgeWindows=Object.freeze([[-197,935,127,116,.89],[-323,1084,126,172,.68],[152,845,94,101,.56],[308,1168,164,141,.77]].map(Object.freeze));var ridgeLightGLSL=`
float ridgeWindow(vec3 p,float distance){
  float fade=smoothstep(95.,180.,distance)*(1.-smoothstep(965.,1415.,distance));
  float window=0.;
  ${ridgeWindows.map(([x,z,rx,rz,k])=>`
    {vec2 s=(p.xz-vec2(${x}.0+time*.075,${z}.0))/vec2(${rx}.0,${rz}.0);
     window=max(window,${k}*exp(-dot(s,s)));}
  `).join("")}
  return fade*window;
}
`;var DRY_DENSITY=74e-5,HUMID_DENSITY=.001055,ELEVATION_DECAY=.028,CLEARANCE=53,HEIGHT_PIVOT=25,dryTint=[.471,.602,.743],wetTint=[.449,.622,.692],{exp,abs:abs27,max:max23,min:min25}=Math;var scalar=a=>Number.isInteger(a)?a+".0":String(a),glVec=a=>"vec3("+a.map(scalar).join(",")+")",summitAirGLSL=`
float humidityPrimitive(float h){
  return sign(h)*(1.-exp(-abs(h)*${ELEVATION_DECAY}));
}
float summitHumidityMean(float a,float b){
  a-=${scalar(HEIGHT_PIVOT)};b-=${scalar(HEIGHT_PIVOT)};
  if(abs(a-b)<.15)return exp(-abs(.5*(a+b))*${ELEVATION_DECAY});
  return (humidityPrimitive(b)-humidityPrimitive(a))/((b-a)*${ELEVATION_DECAY});
}
vec3 airThroughSummit(vec3 land,vec3 p,vec3 dir,float distance,float cloud){
  float humidity=summitHumidityMean(eye.y,p.y)*${HUMID_DENSITY};
  float climb=1.-.17*smoothstep(41.,151.,min(eye.y,p.y));
  float dry=${DRY_DENSITY}*climb;
  float travel=max(0.,distance-${scalar(CLEARANCE)})*(dry+humidity);
  vec3 trans=exp(-travel*vec3(1.084,1.017,.928));
  float humidFraction=humidity/(dry+humidity);
  vec3 pigment=mix(${glVec(dryTint)},${glVec(wetTint)},humidFraction);
  // Forward scatter is a slight milky lift under clouds, not a warm
  // overlay; toward the open sky high ridges keep a cooler silhouette.
  float solar=pow(max(0.,dot(sun,dir)),4.9);
  pigment+=vec3(.109,.091,.062)*solar*(.48+.52*(1.-cloud));
  pigment+=vec3(.018,.024,.045)*smoothstep(-.16,.22,dir.y)*(1.-humidFraction);
  return land*trans+pigment*(1.-trans);
}
`;var silhouetteGLSL=`
float gray(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 settleSilhouette(vec2 p,vec3 src,vec3 l,vec3 r,vec3 d,vec3 u,float z,float low,out float weight){
  vec4 g=vec4(gray(l),gray(r),gray(d),gray(u));
  float mid=gray(src);
  float upper=max(mid,max(max(g.x,g.y),max(g.z,g.w)));
  float lower=min(mid,min(min(g.x,g.y),min(g.z,g.w)));
  float span=upper-lower;
  weight=0.;
  if(span<.078)return src;
  vec2 dir=vec2(g.z-g.w,g.y-g.x);
  float size=length(dir);
  if(size<.010)return src;
  dir/=size;
  // Detect boundaries from depth on both sides of only the dominant
  // edge. Never use a far depth to spread oozing shadows through trunks.
  vec2 across=vec2(-dir.y,dir.x)*texel;
  vec2 diagonal=dir*texel*(low>.5?.59:.89);
  float dz=max(abs(cameraDepth(clamp(p+across,texel,1.-texel))-z),
               abs(cameraDepth(clamp(p-across,texel,1.-texel))-z))/max(z,.33);
  weight=smoothstep(.078,.268,span)*(.105+.413*smoothstep(.075,.52,dz));
  vec3 A=texture(colorBuffer,clamp(p+diagonal,texel,1.-texel)).rgb;
  vec3 B=texture(colorBuffer,clamp(p-diagonal,texel,1.-texel)).rgb;
  return mix(src,(A+B)*.5,weight*(low>.5?.83:1.));
}
`;var openings=Object.freeze([[33.7,-2.55,3.8,6.7,.72],[69.1,2.45,3.3,7.1,.68],[101.2,-.8,3.8,7.3,.6],[134.4,.4,7,5.1,.77],[184.9,1.45,3.4,6.5,.62],[237.8,-.1,4,6.7,.52],[277.7,2.9,3.4,5,.61],[288.8,-2.8,4.9,5.5,.79],[306.9,2,4.2,6.7,.68],[350.1,-2.5,5.2,7.5,.61],[407.8,.55,5.1,7.5,.64],[474.1,-3,4.1,8.5,.61],[521.6,2.5,4.8,6.8,.7]].map(([z,d,rx,rz,k])=>Object.freeze([path(z)+d,z,rx,rz,k])));var gl=x=>Number(x.toFixed(4)).toFixed(4),sceneLight=`
float lightPools(vec2 p){
  float amount=0.;
  ${openings.map(([x,z,rx,rz,k])=>`if(abs(p.y-${gl(z)})<${gl(rz*2.7)}){
   vec2 g=(p-vec2(${gl(x)},${gl(z)}))*vec2(${gl(1/rx)},${gl(1/rz)});
   amount=max(amount,${gl(k)}*exp(-dot(g,g)));
  }`).join(`
  `)}
  return amount;
}
`;var cloudBillowGLSL=`
float cloudBillowDensity(float envelope,float wide,float fold,float grain){
  float edge=1.-smoothstep(.17,.78,envelope);
  float erosion=edge*(.12+.25*smoothstep(.36,.72,1.-grain));
  float shaped=.91*envelope+.60*(wide-.50)+.38*(fold-.50)-erosion;
  return smoothstep(.025,.57,shaped)*smoothstep(.006,.30,envelope);
}
vec3 cloudBillowLighting(float envelope,float altitude,float bulk,float density,float detail,float phase){
  float shoulder=smoothstep(-.72,.67,altitude+.57*(bulk-.50));
  float rim=(1.-smoothstep(.10,.58,envelope))*smoothstep(.36,.72,bulk);
  float transmitted=.29+.43*shoulder+.15*rim*(.50+.50*phase)+.13*detail-.18*density*(1.-shoulder);
  return mix(vec3(.473,.583,.680),vec3(.985,.988,.978),clamp(transmitted,0.,1.));
}
`;var gorgePockets=[{centre:[-127,17,723],radius:[27,7.3,132],angle:1.14,density:.0092,seed:.31},{centre:[-48,20.5,880],radius:[59,6.4,109],angle:.64,density:.0058,seed:.72},{centre:[-61,33,961],radius:[69,7.6,115],angle:.89,density:.0059,seed:.44},{centre:[116,37.5,956],radius:[63,8.4,112],angle:.53,density:.0062,seed:.89}],scalar2=a=>Number.isInteger(a)?a+".0":String(a),glVec2=a=>"vec"+a.length+"("+a.map(scalar2).join(",")+")";var pocket2=p=>[glVec2(p.centre),glVec2(p.radius),glVec2([Math.cos(p.angle),Math.sin(p.angle)].map(v=>Number(v.toFixed(6)))),scalar2(p.density),scalar2(p.seed)].join(","),pocketsGLSL=gorgePockets.map(p=>"gorgePocket(ray, dist, "+pocket2(p)+", air, trans);").join(`
  `),summitAtmosphere=`
${cloudBillowGLSL}
vec2 vapourInterval(vec3 ray,float distance,vec3 centre,vec3 extent){
  vec3 q=(eye-centre)/extent,v=ray/extent;
  float a=dot(v,v),b=dot(v,q),c=dot(q,q)-1.;
  float det=b*b-a*c;
  if(det<=0.)return vec2(0.);
  float d=sqrt(det);
  return vec2(max(0.,(-b-d)/a),min(distance,(-b+d)/a));
}
vec3 alongValley(vec3 p,vec2 basis){
  return vec3(p.x*basis.x-p.z*basis.y,p.y,p.x*basis.y+p.z*basis.x);
}
void gorgePocket(vec3 ray,float dist,vec3 centre,vec3 radius,vec2 basis,
                 float opacity,float seed,inout vec3 air,inout float trans){
  vec3 q=alongValley(eye-centre,basis)/radius;
  vec3 v=alongValley(ray,basis)/radius;
  float a=dot(v,v),b=dot(v,q),c=dot(q,q)-1.;
  float det=b*b-a*c;
  if(det<=0.)return;
  float d=sqrt(det);
  vec2 hit=vec2(max(0.,(-b-d)/a),min(dist,(-b+d)/a));
  float run=max(0.,hit.y-hit.x);
  if(run<=0.)return;

  // A few ordered extinction samples instead of a tinted ripple at a
  // single world point. Pull each strand along the bend in the real valley.
  float delta=run/3.;
  float phase=pow(clamp(.50+.50*dot(sun,ray),0.,1.),2.7);
  vec3 diffuse=vec3(.406,.547,.629),sunlit=vec3(.644,.725,.757);
  for(int i=0;i<3;i++){
    float t=hit.x+(float(i)+.5)*delta;
    vec3 local=q+v*t;
    vec2 ribbon=local.xz*vec2(.24,.30)+vec2(seed,time*.0017);
    float curl=n(ribbon*vec2(1.60,2.09)+vec2(.21,local.y*.025));
    float wisps=n(ribbon*vec2(2.91,4.03)+vec2(local.y*.034,1.901));
    float billow=.58*n(ribbon)+.29*curl+.13*wisps;
    float falloff=smoothstep(.012,.98,1.-dot(local,local));
    float density=falloff*smoothstep(.23,.78,billow+.065*local.y);
    float shade=smoothstep(-.65,.53,local.y+(billow-.5)*.78);
    vec3 lit=mix(diffuse,sunlit,shade*(.76+.24*phase));
    float part=1.-exp(-delta*density*opacity);
    air+=trans*part*lit;
    trans*=1.-part;
  }
}
vec3 overGorge(vec3 color,vec3 ray,float dist){
  if(dist<87.||eye.z<490.||ray.z<.26||ray.y>.027)return color;
  vec3 air=vec3(0.);float trans=1.;
  ${pocketsGLSL}
  float envelope=smoothstep(88.,155.,dist)*smoothstep(.26,.45,ray.z)
    *(1.-smoothstep(-.014,.027,ray.y))*smoothstep(490.,533.,eye.z);
  return mix(color,air+color*trans,envelope);
}
float bankNoise(vec3 p){
  // Vary density over true 3-D smooth slices. Explicit mip levels keep
  // sky and mountain-edge samples identical despite different derivatives.
  float y=floor(p.y),u=fract(p.y);
  vec2 at=p.xz+y*vec2(.176,.349);
  return mix(textureLod(grain,at,1.75).r,
             textureLod(grain,at+vec2(.176,.349),1.75).r,
             u*u*(3.-2.*u));
}
vec4 cloudShoulder(vec3 ray,float dist,vec3 centre,vec3 radius,float salt){
  vec2 hit=vapourInterval(ray,dist,centre,radius);
  if(hit.y<=hit.x)return vec4(0.);
  float run=(hit.y-hit.x)/5.;
  vec3 mixed=vec3(0.);
  float rest=1.;
  for(int i=0;i<5;i++){
    vec3 p=eye+ray*(hit.x+(float(i)+.50)*run);
    vec3 local=(p-centre)/radius;
    vec3 at=p*vec3(.0048,.0068,.0044)+vec3(time*.00051,salt*.44,salt);
    float wide=bankNoise(at);
    float fold=bankNoise(at*vec3(2.73,2.53,2.89)+vec3(.37,wide*.29,.46));
    float bulk=.69*wide+.31*fold;
    float envelope=1.-dot(local,local);
    if(envelope<=.006)continue;
    float grain=bankNoise(at*vec3(4.62,4.14,4.79)+vec3(.58,fold*.43,.13));
    float sculpted=cloudBillowDensity(envelope,wide,fold,grain);
    float softBank=smoothstep(.064,.64,envelope*.86+.76*(bulk-.51))*smoothstep(.012,.38,envelope);
    float density=mix(softBank,sculpted,.62);
    if(density<.002)continue;
    float phase=pow(clamp(.50+.50*dot(sun,ray),0.,1.),2.5);
    vec3 illuminate=cloudBillowLighting(envelope,local.y,bulk,density,grain,phase);
    float a=1.-exp(-run*density*.0128);
    mixed+=rest*a*illuminate;
    rest*=1.-a;
  }
  return vec4(mixed,1.-rest);
}
vec3 ridgeClouds(vec3 color,vec3 dir,float dist){
  if(openness<.46||dir.z<.12||dir.y<.014||dir.y>.72||dist<282.)return color;
  // Separate banks at the far crest and high above each side of the
  // valley. They share real terrain depth; the opening between banks
  // leaves the distant peak and the glint of the river readable.
  vec4 far=cloudShoulder(dir,dist,vec3(169.+time*.13,207.,1628.),
                         vec3(186.,23.,155.),.49);
  vec4 west=cloudShoulder(dir,dist,vec3(-235.+time*.19,182.,963.),
                          vec3(189.,83.,176.),.26);
  vec4 east=cloudShoulder(dir,dist,vec3(278.+time*.14,219.,1022.),
                          vec3(189.,113.,140.),.68);
  float ready=smoothstep(.46,.96,openness)*smoothstep(.014,.043,dir.y)
    *smoothstep(.12,.37,dir.z)*smoothstep(283.,364.,dist)
    *(1.-smoothstep(.57,.72,dir.y));
  // On silhouettes, letting some light through reveals exactly the
  // geometry of the remaining slope instead of erasing a landmark.
  float bank=ready*(.43+.52*smoothstep(.041,.21,dir.y));
  color=mix(color,far.rgb+color*(1.-far.a),ready*.87);
  color=mix(color,west.rgb+color*(1.-west.a),bank);
  return mix(color,east.rgb+color*(1.-east.a),bank*.85);
}
`;var streamClearwaterGLSL=`
float clearStreamWindow(float depth,float bubbles,float distanceToWater,float accepted,float solved,float quiet,float plunge){
 return smoothstep(.025,.15,depth)*(1.-smoothstep(.48,1.26,depth))*(1.-smoothstep(.19,.64,bubbles))*
  (1.-smoothstep(12.,26.,distanceToWater))*clamp(accepted,0.,1.)*clamp(solved,0.,1.)*
  (.65+.35*quiet)*(1.-clamp(plunge,0.,1.));
}
`;var streamReflectionGLSL=`
vec3 streamReflectionFinish(float speed,float bubbles,float quiet,float slope,float distanceToWater,float solved){
 float fade=clamp(solved,0.,1.)*(1.-smoothstep(17.,32.,distanceToWater));
 float turbulence=clamp(.43*smoothstep(.04,.55,speed)+.44*smoothstep(.06,.68,bubbles)+.22*smoothstep(.04,.22,slope),0.,1.);
 float roughness=.10+.88*turbulence*(1.-.56*quiet);
 return vec3(mix(1.5,mix(.65,4.10,roughness),fade),mix(1.,1.-.55*roughness,fade),
   mix(96.,mix(148.,46.,roughness),fade));
}
`;var laceGLSL=`
float cascadeLaceWeight(float across,float down,float slope,float distanceToWater){
 return (1.-smoothstep(.38,1.02,abs(across)))*
   smoothstep(.11,.27,down)*(1.-smoothstep(.78,.96,down))*
   smoothstep(.09,.35,slope)*(1.-smoothstep(9.,24.,distanceToWater));
}
// A thin sloping film alternates threads of aerated water and clear gaps.
// Long downhill marks move faster than the slower cross-stream swirl.
float cascadeLace(vec2 uv,float t,float shear,float distanceToWater){
 float lane=uv.x+.038*sin(6.7*uv.y)+.027*sin(13.1*uv.y-.9*t)+.024*shear;
 vec2 ribbon=vec2(lane*8.7,uv.y*.37+t*.97);
 float fibre=.64*n(ribbon)+.36*n(vec2(lane*13.3+.13,uv.y*.71+t*1.39));
 float width=.042+.073*smoothstep(6.,21.,distanceToWater);
 return smoothstep(.52-width,.65+width,fibre);
}
`;var curve5=(name,a,b,x)=>`${name}(${a.toFixed(3)},${b.toFixed(3)},${x})`,near=[8,23],dry=[.019,.102],ledge=[.33,.72],deep=[.27,.97],foam=[.29,.72];var gl2=(range3,x)=>curve5("smoothstep",...range3,x),streamFinishGLSL=`
vec2 streamFinish(float depth,float bubbles,float distanceToWater,float accepted,float shadeValue){
  float fade=1.-${gl2(near,"distanceToWater")};
  float granite=fade*${gl2(dry,"depth")}*(1.-${gl2(ledge,"depth")})
    *(1.-${gl2(foam,"bubbles")})*accepted*(.46+.54*shadeValue);
  float band=fade*${gl2(deep,"depth")}*(1.-.63*${gl2(foam,"bubbles")});
  return vec2(granite,band);
}
`;var rainDropSites=Object.freeze([[267.61,-.22,8.16,2.13],[268.99,.28,6.34,3.42],[269.73,-.5,7.51,1.73],[276.11,-.33,6.48,3.58],[277.27,.26,8.79,5.53],[277.51,-.49,7.95,4.9]].map(([z,across2,period,phase2])=>{let{x,width,level}=seepBed(z);return Object.freeze({x:path(z)+x+width*across2,z,across:across2,period,phase:phase2,level})}));var rillDropGLSL=`
vec3 rainRing(vec2 plane,vec2 centre,vec2 rhythm){
  float age=mod(time+rhythm.y,rhythm.x);
  if(age>=1.08)return vec3(0.);
  vec2 p=plane-centre;
  p.y=(p.y+.063*age)*1.13;
  if(dot(p,p)>=.3969)return vec3(0.);
  float r=length(p);
  float delta=r-(.036+.47*age);
  float decay=smoothstep(.016,.13,age)*(1.-smoothstep(.41,1.08,age));
  float crest=1.-smoothstep(.013,.058,abs(delta));
  float soft=1.-smoothstep(.028,.103,abs(delta));
  float derivative=sin((delta+.011)*76.)*decay*soft;
  return vec3(p*(derivative/max(r,.012)),decay*crest*.87);
}
vec3 rainAfterStorm(vec2 p){
  vec3 rings=vec3(0.);
  ${rainDropSites.map(({x,z,period,phase:phase2})=>`rings+=rainRing(p,vec2(${x.toFixed(5)},${z.toFixed(5)}),vec2(${period.toFixed(2)},${phase2.toFixed(2)}));`).join(`
  `)}
  return rings;
}
`;var hiryuPlungeGLSL=`
vec4 plungePocket(vec2 p,float clock,out vec2 ripple){
  ripple=vec2(0.);
  if(p.y<27.9||p.y>44.8||p.x< -7.6||p.x>2.94)return vec4(0.);
  const vec2 down=vec2(${.491},${-.871}),sideAxis=vec2(${.871},${.491});
  vec2 q=p-vec2(${-2.83},${37.38});
  vec2 uv=vec2(dot(q,down),dot(q,sideAxis));
  float bowl=1.-smoothstep(.54,1.28,length(vec2((uv.x-.55)/4.98,uv.y/1.54)));
  float bed=(1.-smoothstep(.68,1.35,length(vec2((uv.x-.79)/5.90,(uv.y-.68)/2.07))))*(1.-.78*bowl);
  // Elliptic ripples issue at the toe and are pushed downstream.
  // Where the river deepens and can no longer show the bed, their
  // light is seen only in the upward reflection and the bubbles.
  vec2 q0=uv*vec2(.70,1.27),q1=(uv-vec2(.43,.22))*vec2(.73,1.12);
  float d0=max(.022,length(q0)),d1=max(.022,length(q1));
  float flow=.072*sin(uv.x*1.63+uv.y*3.6-clock*.53);
  float wave0=sin(d0*15.7-clock*5.27+flow*3.6);
  float wave1=sin(d1*18.1-clock*5.92);
  float wet=(1.-smoothstep(.50,2.56,d0))*smoothstep(-.67,.67,uv.x);
  ripple=vec2(dot(vec2(wave0,d0*.053),vec2(.151,.22)),.113*wave1)*wet*.81;
  ripple=ripple.x*down+ripple.y*sideAxis;
  float crests=smoothstep(.483,.862,wave0*.5+.5)*smoothstep(.22,.83,n(q0*2.65+vec2(clock*.052,-clock*.023)));
  float density=1.-smoothstep(.54,1.81,d0);
  float ribbon=smoothstep(.08,.41,uv.x)*(1.-smoothstep(1.96,3.28,uv.x))
    *(1.-smoothstep(.21,1.11,abs(uv.y+.30-.16*sin(uv.x*2.4))));
  float seams=max(density*smoothstep(-.45,.39,uv.x),.43*ribbon)*crests;
  return vec4(bowl,bed,seams,wet);
}
`;var rippleFieldGLSL=`
float shoreWeight(float depth,float velocity,float shear,float bubbles){
  return smoothstep(.006,.031,depth)*(1.-smoothstep(.069,.216,depth))*
    smoothstep(.11,.48,velocity)*smoothstep(.07,.36,shear)*(.48+.52*smoothstep(.13,.61,bubbles));
}
// Pair samples along the bank-to-bank direction of the same world-space
// current grid we use for advection. The velocity change in the eddy is
// a soft source of surface curl, anchored to the actual obstruction.
vec2 bankShear(vec2 worldPoint,vec2 along,float depth,int region){
  vec2 side=vec2(-along.y,along.x);
  float wide=.28+.37*smoothstep(.029,.50,depth);
  vec4 a=currentAt(worldPoint-side*wide,region);
  vec4 b=currentAt(worldPoint+side*wide,region);
  float scale=smoothstep(.012,.053,min(a.b,b.b));
  float difference=dot(b.rg-a.rg,along);
  return vec2(difference*scale,abs(a.b-b.b));
}
`;var CAUSTIC_NEAR=7,CAUSTIC_FAR=18;var bedLightGLSL=`
float bedLightWeight(float depth,float sun,float distance,float bubbles){
  return smoothstep(.047,.23,depth)*(1.-smoothstep(.53,1.31,depth))*
    smoothstep(.24,.85,sun)*(1.-smoothstep(${CAUSTIC_NEAR}.0,${CAUSTIC_FAR}.0,distance))*
    (1.-.84*smoothstep(.24,.81,bubbles));
}
// Two families of convergent wave crests are projected on the actual
// riverbed hit, not on the upper water. The same solved flow moves both.
float bladeWeb(vec2 p,float t,float aperture){
  const mat2 turn=mat2(.81,.588,-.588,.81);
  vec2 q = (p+vec2(.046,-.035)*t)*4.72;
  vec2 v=turn*q+vec2(n(q*.089+t*.014),n(q*.061+.23))*.63;
  float u=sin(v.x*3.51+.83*sin(v.y*1.71+t*.37));
  float w=sin(v.y*3.12+.75*sin(v.x*1.49-t*.29));
  float cell=abs(.38*u+.48*w+.14*sin((v.x+v.y)*2.09));
  float core=1.-smoothstep(aperture,aperture*2.17,cell);
  float falloff=.45+.55*smoothstep(.24,.78,n(v*.079+.03*t));
  return core*falloff;
}
`;var CURRENT_TILES=Object.freeze([{name:"creek",row:1,width:176,height:343,bounds:[-18,-14,18.6,124.5]},{name:"ford",row:346,width:208,height:144,bounds:[-27,122,21,148.6]},{name:"falls",row:492,width:152,height:148,bounds:[-15,31,4.7,51.7]}].map(t=>Object.freeze({...t,bounds:Object.freeze(t.bounds)})));async function decodeCurrent(input){if(!(input instanceof ArrayBuffer)||input.byteLength<21||input.byteLength>27e4)throw Error("YWF1 bounds");let header2=new DataView(input,0,12);if(header2.getUint32(0)!==1498891825||header2.getUint16(4,!0)!==208||header2.getUint16(6,!0)!==641||header2.getUint32(8,!0)!==533312)throw Error("YWF1 signature");let out=new Uint8Array(533312),reader=new Blob([new Uint8Array(input,12)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),size=0;try{for(;;){let{value,done}=await reader.read();if(done)break;if(size+value.byteLength>out.length)throw await reader.cancel(),Error("YWF1 oversized body");out.set(value,size),size+=value.byteLength}}finally{reader.releaseLock()}if(size!==out.length)throw Error("YWF1 truncated body");return out}async function loadCurrent(){if(typeof DecompressionStream!="function")return null;try{let response=await fetch(new URL("./materials/river-current.ywf?v=20261218.3",import.meta.url));if(response.ok)return await decodeCurrent(await response.arrayBuffer())}catch{}return null}var float=n=>n.toFixed(4).replace(/0+$/,"").replace(/\.$/,".0"),list=items=>items.map(float).join(","),shapes=CURRENT_TILES.map((t,i)=>`if(region==${i}){ domain=vec4(${list(t.bounds)}); rect=vec4(0.5,${float(t.row+.5)},${float(t.width-1)},${float(t.height-1)}); }`).join(`
  `),currentGLSL=`
uniform sampler2D motionMap;
uniform float motionMix;
vec4 currentAt(vec2 p,int region){
  vec4 domain=vec4(0.),rect=vec4(0.);
  ${shapes}
  vec2 q=(p-domain.xy)/(domain.zw-domain.xy);
  if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return vec4(0.);
  vec4 cell=texture(motionMap,(rect.xy+rect.zw*q)/vec2(${float(208)},${float(641)}));
  return vec4((cell.rg*255.-128.)*(${float(2.6)}/127.),cell.b*cell.b*2.8,cell.a);
}
`;var waterOptics=`
uniform sampler2D beforeColor;
uniform highp sampler2D beforeDepth;
uniform sampler2D probeMap;
uniform highp sampler2DShadow shade;
uniform float probeMix, reflectionTier;
${currentGLSL}
${bedLightGLSL}
${streamFinishGLSL}
${streamReflectionGLSL}
${streamClearwaterGLSL}
${laceGLSL}
${rippleFieldGLSL}
${seepOpticsGLSL}
${rillDropGLSL}
${hiryuPlungeGLSL}
float sceneDepth(vec2 p){return .059995/max(.000021,1.000021-texture(beforeDepth,p).r);}
vec3 eyeRay(vec2 p){
  vec2 ndc=p*2.-1.;
  return forward+rightDir*ndc.x/lens.x+upDir*ndc.y/lens.y;
}
vec3 screen(vec3 p){
  vec3 v=p-eye;
  float z=dot(v,forward);
  return vec3(.5+.5*vec2(dot(v,rightDir),dot(v,upDir))*lens/max(.013,z),z);
}
float margin(vec2 p){return min(min(p.x,p.y),min(1.-p.x,1.-p.y));}
vec3 linear(vec3 c){return c*c;}
vec3 encoded(vec3 c){return sqrt(max(c,vec3(0.)));}
vec3 reflectionProbe(vec3 ray,float lod){
  vec3 sky=linear(skyColor(ray))*.48;
  if(probeMix<.016)return sky;
  vec2 p=vec2(atan(ray.x,ray.z)/6.2831853+.5,acos(clamp(ray.y,-1.,1.))/3.14159265);
  vec3 light=exp2(textureLod(probeMap,p,lod).rgb*4.)-1.;
  return mix(sky,light/(1.+light*.66)*.45,probeMix*.89);
}
float sunlight(vec3 p,vec3 nor){
  vec3 q=lightSpace(p+nor*.032)*.5+.5;
  float fade=1.-smoothstep(.405,.496,max(abs(q.x-.5),abs(q.y-.5)));
  return mix(.48,texture(shade,q-vec3(0.,0.,.00038)),fade);
}
// Near, upward rays can reflect the actual bank or a cedar trunk. Misses
// and screen edges fade to the directional probe, not to black.
vec3 geometryReflection(vec3 p,vec3 r,vec3 normal,vec3 fallback){
  float t=.29,lastT=.06,lastDiff=-1.;
  vec3 best=fallback;
  for(int i=0;i<9;i++){
    vec3 q=screen(p+t*r);
    if(q.z<.09||margin(q.xy)<.009)break;
    float d=sceneDepth(q.xy);
    float diff=q.z-d;
    if(diff>.0&&lastDiff<.0&&diff<max(.46,t*.54)){
      float a=lastT,b=t;
      for(int j=0;j<3;j++){
        float h=.5*(a+b);
        vec3 uv=screen(p+h*r);
        if(uv.z>sceneDepth(uv.xy))b=h;else a=h;
      }
      vec3 uv=screen(p+(.5*(a+b))*r);
      float at=sceneDepth(uv.xy);
      vec3 hit=eye+eyeRay(uv.xy)*at;
      float away=dot(hit-p,normal);
      float weight=smoothstep(.026,.095,margin(uv.xy))*(1.-smoothstep(7.,16.,t))
                   *smoothstep(.035,.18,away)*.91;
      if(dot(hit-p,r)>.17){
        best=mix(fallback,linear(texture(beforeColor,uv.xy).rgb),weight);
        if(weight>.015)break;
      }
    }
    lastT=t;lastDiff=diff;
    t=t*1.41+.16;
  }
  return best;
}
float delta(vec2 s,vec2 di){return n(s+di)-n(s-di);}

// Push the two decorrelated films through the same solved world-space
// velocity. The slower reset is cross-faded: there is no backwards sweep
// and a slipstream does not teleport through the boulder it wraps around.
vec2 streamCoordinates(vec2 q,int region){
  if(region==1)return vec2(q.y-q.x*.18,q.x)*vec2(1.93,.87);
  if(region==2)return vec2(q.x*.67+q.y*.74,q.x*.74-q.y*.67)*vec2(2.22,1.18);
  return vec2(q.x,q.y)*vec2(1.39,.71);
}
vec2 trailSample(vec2 p,vec2 velocity,float phase,int region,float high){
  vec2 q=p-velocity*phase;
  if(high>.5&&phase>.09){
    vec4 mid=currentAt(p-velocity*phase*.5,region);
    if(mid.b>.019)q=p-mix(velocity,mid.rg,.61)*phase;
  }
  return streamCoordinates(q,region);
}
vec2 filmGradient(vec2 p){
  return vec2(delta(p,vec2(.016,.0)),delta(p,vec2(.0,.022)));
}
void main(){
  vec3 normal0=normalize(normal);
  vec3 ray=world-eye;float distanceToWater=length(ray);
  vec3 dir=ray/max(.002,distanceToWater);
  bool seep=kind==75;
  float rillStill=seep?rillPause(world.z):0.;
  bool cascade=kind==24&&world.z<61.;
  bool ford=kind==24&&!cascade;
  bool sideFall=cascade&&lightness>1.10;
  bool raincourse=cascade&&world.z<17.&&lightness<.40;
  // Small surface overlays still have their original grounded curves.
  // Choose the correct local field for e.g. the toe of a fall, which
  // joins the creek instead of inheriting the hillside's velocity.
  int region=ford?1:cascade?2:0;
  if(kind==27){
    if(world.z>124.)region=1;
    if(world.z>34.&&world.z<51.&&world.x<-.93&&normal0.y<.91)region=2;
  }
  vec4 field=motionMix>.001?currentAt(world.xz,region):vec4(0.);
  float solved=motionMix*(region==2?smoothstep(.003,.028,field.b):smoothstep(.007,.060,field.b));
  vec2 direction=field.rg;
  float speed=length(direction);
  vec2 along=speed>.004?direction/speed:region==1?vec2(.99,.13):region==2?vec2(.74,-.67):vec2(.0,-1.);
  if(cascade){
    // Gravity speeds up the thin downslope sheet; keep the projection's
    // angle so separate lanes advect differently before the common toe.
    vec2 down=vec2(.741,-.671);
    vec2 v=mix(down,along,smoothstep(.06,.33,speed));
    direction=normalize(v)*(speed+.27+.34*(1.-normal0.y));
  }
  const float loopTime=1.23;
  float f0=fract(time/loopTime),f1=fract(f0+.5);
  float front=1.-abs(2.*f0-1.);
  front=front*front*(3.-2.*front);
  float high=reflectionTier>.5&&distanceToWater<17.?1.:0.;
  vec2 stream0=vec2(0.),stream1=vec2(0.);
  if(solved>.002){
    stream0=trailSample(world.xz,direction,f0*loopTime,region,high);
    stream1=trailSample(world.xz,direction,f1*loopTime,region,high)+vec2(12.7,4.3);
  }
  if(kind==27){
    float rope=(1.-smoothstep(.38,1.,abs(uv.x)))*uv.y*(1.-uv.y)*2.26;
    float bubbles=.58*n(vec2(uv.x*.83+uv.y*.53,uv.y*1.48-time*.57))
                   +.42*n(vec2(uv.x*.59+uv.y*.24,uv.y*4.21-time*1.08));
    if(solved>.002){
      vec2 pattern=vec2(2.58,2.44);
      bubbles=mix(bubbles,mix(n(stream1*pattern),n(stream0*pattern),front),solved*.86);
    }
    float broken=smoothstep(.38,.72,bubbles);
    float shadow=sunlight(world,normal0);
    vec3 color=mix(vec3(.57,.68,.65),vec3(.91,.941,.904),shadow);
    pixel=vec4(color,rope*broken*min(.78,lightness)*(1.-solved*.32));
    return;
  }
  vec2 s=seep?uv*vec2(.57,.78):ford?uv*vec2(.31,.36):cascade?uv*vec2(.69,.48):world.xz*vec2(.19,.36);
  float rate=seep?mix(.56,.213,rillStill):ford?-.29:cascade?.62:.22;
  vec2 flow=s+vec2(.021*time,rate*time);
  vec2 crossflow=vec2(s.x*1.53+s.y*.29,s.y*.58)+vec2(.036*time,rate*1.51*time);
  vec2 t=vec2(delta(flow,vec2(.011,.0)),delta(flow,vec2(.0,.018)));
  vec2 q=vec2(delta(crossflow,vec2(.026,.0)),delta(crossflow,vec2(.0,.023)));
  vec2 slope=t*.57+q*.46;
  float quiet=ford?(1.-smoothstep(.16,.57,field.b))*(1.-smoothstep(.10,.51,field.a))*solved:0.;
  float surge=0.,aeration=0.,shortFoam=0.;
  if(solved>.002){
    vec2 wav0=filmGradient(stream0),wav1=filmGradient(stream1);
    vec2 form=mix(wav1,wav0,front);
    vec2 side=vec2(-along.y,along.x);
    vec2 rotated=form.x*side+form.y*along;
    slope=mix(slope,rotated*(.60+.25*field.a+.28*speed),solved*.93);
    slope*=1.-quiet*.34;
    vec2 bankFlakes=cascade?vec2(5.1,2.65):vec2(2.72,2.72);
    vec2 veins=cascade?vec2(3.94,.74):vec2(1.77,.74);
    vec2 a=vec2(n(stream0*bankFlakes),n(stream0*veins));
    vec2 b=vec2(n(stream1*bankFlakes),n(stream1*veins));
    vec2 shape=mix(b,a,front);
    surge=shape.x;
    shortFoam=smoothstep(cascade?.46:.515,cascade?.69:.716,.58*shape.x+.42*shape.y);
    aeration=field.a;
  }
  // The clear pockets retain still bottom texture. Along the edge, the
  // transverse speed gradients twist small ripples around bedrock.
  float edgeCurl=0.;
  if(!cascade&&solved>.027&&distanceToWater<20.&&field.b<.676){
    vec2 shear=bankShear(world.xz,along,field.b,region);
    float strength=(1.-smoothstep(11.,20.,distanceToWater))*(.41+.59*aeration);
    edgeCurl=(smoothstep(.11,.72,abs(shear.x))+.35*smoothstep(.022,.212,shear.y))*strength;
    vec2 rib=vec2(-along.y,along.x)*shear.x;
    float drift=n((world.xz-direction*.44*time)*vec2(1.27,1.67)+.29*surge);
    slope+=rib*.137*strength*(.37+.63*drift);
  }
  vec3 droplets=vec3(0.);
  if(seep&&distanceToWater<13.&&world.z>266.8&&world.z<278.4){
    droplets=rainAfterStorm(world.xz)*(1.-smoothstep(8.,13.,distanceToWater));
    slope+=droplets.xy*(.15+.07*rillStill);
  }
  vec2 plungeRipple;
  vec4 plunge=kind==4?plungePocket(world.xz,time,plungeRipple):vec4(0.);
  if(plunge.w>.002)
    slope+=plungeRipple*(1.-smoothstep(10.,24.,distanceToWater))*(.58+.42*solved);
  vec3 N=normalize(normal0+vec3(slope.x,0.,slope.y)*(seep?mix(.78,.46,rillStill):cascade?(sideFall?.56:.98):1.06));
  vec3 P=screen(world);vec2 original=clamp(P.xy,vec2(.001),vec2(.999));
  float zBed=sceneDepth(original);
  float vFacing=clamp(dot(-dir,N),0.,1.);
  float distanceUnder=clamp((zBed-P.z)/max(.12,dot(dir,forward)),0.,5.2);
  float thickness=distanceUnder*max(.13,abs(dot(dir,normal0)));
  vec3 refracted=refract(dir,N,.7519);
  float underwaterRay=clamp(thickness/max(.14,abs(dot(refracted,normal0))),0.,5.7);
  vec3 distorted=screen(world+refracted*underwaterRay);
  vec2 shift=original+(distorted.xy-original)*(cascade?(sideFall?.24:.41):.81+.055*quiet);
  float inView=smoothstep(.009,.06,margin(shift));
  float refractedDepth=sceneDepth(clamp(shift,vec2(.002),vec2(.998)));
  // Do not pull a dry stone, unrelated riverbank, or the sky through the
  // surface when the refracted ray leaves the water.
  float disjoint=abs(refractedDepth-zBed)/max(.64,distanceUnder*.88);
  float accept=inView*smoothstep(P.z-.009,P.z+.11,refractedDepth)*(1.-smoothstep(.77,2.6,disjoint));
  vec3 bed=linear(texture(beforeColor,mix(original,shift,accept)).rgb);
  float canyon=(!cascade&&!seep&&!ford)?smoothstep(43.,61.,world.z)*(1.-smoothstep(96.,112.,world.z)):0.;
  vec3 attenuation=mix(vec3(.96,.51,.395),vec3(.86,.410,.333),solved);
  attenuation=mix(attenuation,vec3(1.006,.535,.431),canyon*.77);
  float plungeDeep=plunge.x*smoothstep(.09,.58,mix(thickness,field.b,.51*solved));
  float plungeEdge=plunge.y*smoothstep(.052,.171,thickness)*(1.-smoothstep(.47,1.03,thickness));
  attenuation=mix(attenuation,vec3(1.53,.395,.291),.92*plungeDeep);
  if(seep)attenuation=mix(vec3(1.18,.856,.709),vec3(1.02,.728,.665),rillStill);
  float clarity=cascade||seep?0.:clearStreamWindow(thickness,aeration,distanceToWater,accept,solved,quiet,plungeDeep);
  // clear rock shelf is low suspension: soften extinction, not alpha;
  // optical path length and deep pools still preserve their color.
  attenuation=mix(attenuation,vec3(.49,.23,.16),clarity*.75);
  vec3 extinction=exp(-attenuation*underwaterRay);
  vec3 scattered=mix(vec3(.035,.108,.098),vec3(.024,.080,.063),solved*.79)*(1.+.20*n(flow*.73));
  scattered=mix(scattered,vec3(.021,.150,.131),.87*plungeDeep);
  if(seep)scattered*=vec3(.65,.61,.48);
  scattered*=1.-.42*clarity;
  float shadeValue=sunlight(world,N);
  float shiver=mix(n(crossflow*vec2(2.37,1.35)+slope*.24),surge,solved*.88);
  float caustic=(1.-smoothstep(.011,.074,abs(shiver-.519)))*smoothstep(.18,.83,shadeValue)
                *smoothstep(.078,.29,thickness)*(1.-smoothstep(.50,1.31,thickness))*(1.-aeration*.49);
  // Light lenses are allowed only on a continuous shallow bed under
  // the refracted ray. In this shaded valley they are sparse, not pool-blue.
  float webWeight=cascade?0.:bedLightWeight(thickness,shadeValue,distanceToWater,aeration);
  float fineBed=0.;
  if(webWeight>.012&&distanceUnder>.07){
    vec2 bedUV=mix(original,shift,accept);
    float reproject=sceneDepth(bedUV);
    vec3 hit=eye+eyeRay(bedUV)*reproject;
    vec2 advection=direction*(.11*sin(time*.72)+.17*cos(time*.28));
    fineBed=bladeWeb(hit.xz-advection,time,
      .041+.044*smoothstep(.23,1.1,thickness))*webWeight;
  }
  float spread=.98+caustic*mix(.26,.38,solved)+.12*quiet;
  vec3 paleBed=bed*spread*(1.+vec3(.85,.94,.78)*fineBed*.82)
    +vec3(.018,.029,.020)*fineBed;
  paleBed*=vec3(1.)+plungeEdge*vec3(.203,.141,.112);
  vec3 transmitted=paleBed*extinction+scattered*(1.-extinction);
  transmitted*=mix(vec3(1.),vec3(.71,.91,.91),plungeDeep*.54);
  // The river on the bridge look-down has luminous shallow stones, but
  // the narrow slot below the shaded bank is deep and desaturated.
  float poolShade=smoothstep(.18,.97,thickness)*canyon;
  transmitted*=mix(vec3(1.),vec3(.61,.79,.83),poolShade*(.44+.37*(1.-shadeValue)));
  transmitted=mix(transmitted,transmitted*vec3(.70,.95,1.06),.35*poolShade);
  if(ford){
    // Where clear water is thin enough to see the bed, keep granite
    // neutral rather than glazing it with the deep channel's green.
    // The screen-space depth check prevents a dry edge or sky popping in.
    float lithic=smoothstep(.027,.117,thickness)*(1.-smoothstep(.25,.78,thickness))
      *(1.-smoothstep(.23,.56,aeration))*(.55+.45*quiet)*accept;
    vec3 coldGravel=paleBed*mix(vec3(.89,.955,.982),vec3(.97,.98,.952),shadeValue);
    transmitted=mix(transmitted,coldGravel,lithic*.32);
    float deepBed=smoothstep(.46,1.35,thickness)*(.56+.44*solved);
    transmitted*=mix(vec3(1.),vec3(.76,.89,.92),deepBed*.45);
  }
  // Read the neutral granite only through an accepted ray. Where the
  // river falls away beside it, let the olive tone sit in the deep water
  // instead of applying the same pale green to every part of the channel.
  if(!cascade&&!seep&&plungeDeep<.94&&distanceToWater<23.){
    vec2 pocket=streamFinish(thickness,aeration,distanceToWater,accept,shadeValue);
    float visibleBed=pocket.x*(1.-.87*plungeDeep);
    vec3 graniteTone=paleBed*mix(vec3(.69,.755,.735),vec3(.89,.925,.872),shadeValue);
    transmitted=mix(transmitted,graniteTone,.48*visibleBed);
    float quietShade=pocket.y*(.43+.57*(1.-shadeValue))*(1.-.84*plungeDeep);
    transmitted*=mix(vec3(1.),vec3(.87,.79,.77),.51*quietShade);
  }
  vec3 reflectRay=reflect(dir,N);
  vec3 surfaceLook=cascade||seep?vec3(cascade?2.9:1.5,1.,cascade?65.:96.):
    streamReflectionFinish(speed,aeration,quiet,length(slope),distanceToWater,solved);
  vec3 reflected=reflectionProbe(reflectRay,surfaceLook.x);
  float fresnel=.0204+.9796*pow(1.-vFacing,5.);
  if(reflectionTier>.5&&distanceToWater<30.&&fresnel>.073&&reflectRay.y>.037&&!cascade)
    reflected=mix(reflected,geometryReflection(world+N*.038,reflectRay,N,reflected),surfaceLook.y);
  float rippled=smoothstep(.30,.86,.72*surge+.28*n(crossflow*.94));
  reflected*=mix(vec3(1.),vec3(.64,.783,.76)+.20*rippled,canyon*(.27+.59*(1.-shadeValue)));
  vec3 c=mix(transmitted,reflected,fresnel*(cascade?.67:.90-.12*quiet));
  float banding=.43*n(flow)+.34*n(crossflow*vec2(2.3,.81))+.23*n(s*.61);
  float bit=smoothstep(.563,.733,banding);
  // Surface thickness still protects silhouettes, but thin aeration uses
  // mostly the world-space riverbed field. It will not draw a bright halo
  // that changes size when the camera turns around a rock.
  float bankDepth=mix(thickness,field.b,.72*solved*(cascade?0.:1.));
  float seam=smoothstep(.009,.039,bankDepth)*(1.-smoothstep(.071,.207,bankDepth));
  float movingBank=smoothstep(.064,.30,speed)*(.58+.42*smoothstep(.11,.62,aeration));
  float attached=1.-smoothstep(.066,.132,thickness);
  float sweep=.68*n(flow*vec2(1.61,.85))+.32*n(crossflow*vec2(2.47,1.17));
  float scatteredFroth=smoothstep(.603,.742,sweep)*smoothstep(.036,.143,thickness)
    *(1.-smoothstep(.33,.73,thickness));
  // The steeper sheets entrain air, but glassy pauses between the
  // drops still show submerged granite. Thin, irregular streams spend
  // less light on foam than a uniform white strip would.
  float drop=smoothstep(.071,.48,1.-normal0.y);
  float spark=smoothstep(.38,.81,.63*n(flow*vec2(2.6,1.41))+.37*n(crossflow*vec2(3.1,.93)));
  float turbulent=mix(.31,.91,drop)*(.59+.41*spark);
  float streak=smoothstep(.565,.756,.58*banding+.42*sweep);
  float plainFoam=bit*(cascade?turbulent:.021)
    +seam*streak*(cascade?.53:.37)+scatteredFroth*(cascade?.21+.23*drop:.18);
  float clear=smoothstep(cascade?.004:.012,cascade?.031:.046,thickness);
  // Slope aerates a film even when its refraction depth is below a finger.
  // Smooth shelves get only small broken flecks; steep drops retain their
  // narrow white legs without painting opaque colour all over the granite.
  float falling=cascade?drop*(.088+.74*shortFoam)*(.68+.32*clear):0.;
  float seeded=smoothstep(.17,.69,aeration)*shortFoam*clear*(cascade?.79:.64);
  float flecks=seam*smoothstep(.541,.733,.60*surge+.4*sweep)
    *(cascade?.42:.26+.13*movingBank)*(1.-.49*attached)
    +shortFoam*(cascade?.065:.018+.028*movingBank);
  float inherit=cascade?.33*drop:0.;
  float foam=mix(plainFoam,falling+seeded+flecks,solved*(1.-inherit));
  if(plunge.z>.01){
    // Small foam breaks are anchored to the toe but carried with the
    // existing local current. They cannot paint white on dry stones.
    float bubbles=plunge.z*smoothstep(.035,.16,bankDepth)*(.42+.58*shortFoam);
    foam+=bubbles*(.28+.29*aeration)*(1.-quiet*.54);
  }
  if(seep){
    float arm=seepSplit(world.xz);
    float ledge=smoothstep(.032,.21,1.-normal0.y);
    foam=foam*.09+seepMovement(uv,clear,ledge)+arm*clear*(.18+.22*ledge);
  }
  if(!cascade&&edgeCurl>.015){
    float shape=.63*shortFoam+.37*sweep;
    float broken=smoothstep(.48,.83,shape)*smoothstep(.23,.76,surge);
    float wakes=shoreWeight(thickness,speed,edgeCurl,aeration)*broken;
    // Break the most energetic seams into little strands, rather than
    // outlining all the shallow stones in continuous white.
    foam+=wakes*(.29+.29*bit)*(.79+.21*smoothstep(.32,.68,rippled));
  }
  if(cascade){
    // Aeration begins where the sheet accelerates in the granite slot.
    // Fine streaks move lengthwise inside a continuous clear/white film;
    // don't make a second velocity model or an opaque white rectangle.
    float axis=.737*(world.x+1.52)+.675*(world.z-36.12);
    float channelT=(-9.32*(world.x+1.52)+10.30*(world.z-36.12))/192.9524;
    float cut=smoothstep(.115,.315,channelT)*(1.-smoothstep(.755,.917,channelT));
    float belly=1.-smoothstep(.38,1.07,abs(uv.x));
    float slit=1.-smoothstep(.43,1.18,abs(axis));
    float lace=n(vec2(uv.x*1.47+sin(uv.y*.77)*.09,uv.y*.41+time*.72));
    float body=belly*cut*slit*smoothstep(.069,.33,1.-normal0.y);
    foam=max(foam,.81*body*(.57+.43*smoothstep(.27,.74,lace)));
    if(!sideFall&&!raincourse){
      float split=cascadeLaceWeight(uv.x,channelT,1.-normal0.y,distanceToWater)*slit;
      if(split>.006){
        float ribbons=cascadeLace(uv,time,surge,distanceToWater);
        float glossThreads=smoothstep(.54,.88,ribbons)*split;
        foam=clamp(foam-.102*split*(1.-ribbons)+.118*glossThreads,.0,.90);
        c+=glossThreads*vec3(.018,.026,.030)*(.43+.57*shadeValue);
      }
    }
  }
  float shallowSpill=1.;
  if(sideFall){
    // A transparent rain-fed veneer flows over the shoulder. Most
    // aeration stays in the main granite slot, so the two short side
    // runs cannot read as another equally large waterfall.
    float roll=uv.y*.71+time*.92;
    float width=uv.x*.98+.14*sin(roll*1.71);
    float grit=n(vec2(width*1.44+roll*.22,roll*.61+7.));
    float widthFade=1.-smoothstep(.45,1.02,abs(uv.x));
    float shoulder=widthFade*smoothstep(.09,.392,1.-normal0.y);
    float streak=smoothstep(.30,.77,grit);
    foam=mix(.30*foam,.18*foam+.36*streak,shoulder*.61);
    shallowSpill=.38+.37*shoulder*streak+.12*pow(fresnel,1.55);
  }
  float solar=pow(max(0.,dot(reflectRay,sun)),surfaceLook.z)*(seep?.48:1.)
    *clamp(sqrt(surfaceLook.z/(cascade?65.:96.)),.72,1.15);
  c+=solar*vec3(.79,.68,.54)*shadeValue*(sideFall?.64:1.)*(.22+.88*mix(n(crossflow),surge,solved*.76));
  c+=vec3(.13,.19,.24)*smoothstep(.615,.78,mix(sweep,surge,solved*.74))*fresnel*(.38+.62*shadeValue);
  c=mix(c,vec3(.71,.78,.744)*(.72+.28*shadeValue),clamp(foam,.0,.84));
  float haze=smoothstep(8.,45.,distanceToWater);
  if(seep){
    float ripple=smoothstep(.59,.81,n(vec2(uv.x*3.49,uv.y*3.46+time*.68)));
    float tea=1.-smoothstep(.16,.53,thickness);
    vec3 creek=transmitted*mix(vec3(.87,1.0,.91),vec3(.67,.82,.69),tea*.62);
    reflected*=vec3(.73,.86,.80);
    float gloss=ripple*(.09+.18*rillStill)*fresnel;
    float lightRibbon=smoothstep(.52,.78,n(vec2(uv.x*1.93+.30*sin(time*.22),uv.y*.76)));
    c=mix(c,mix(creek,reflected,.05+(.45+.19*lightRibbon)*fresnel+gloss),.64+.16*rillStill);
    c+=reflected*(.011+.052*ripple)*lightRibbon*(1.-tea*.46)*pow(fresnel,.72);
    c+=mix(vec3(.19,.25,.205),reflected,.60)*droplets.z
      *(.048+.095*fresnel)*smoothstep(.026,.14,thickness);
  }
  vec3 colour=mix(encoded(c),vec3(.474,.609,.647),haze*.54);
  float edge=1.-smoothstep(.81,1.045,abs(uv.x));
  float opacity=(cascade?.86:.95)*(.18+.82*edge)*shallowSpill;
  if(raincourse){
    float rumble=1.-smoothstep(.39,.96,abs(uv.x));
    float roll=n(vec2(uv.x*.92,uv.y*1.48+time*1.07));
    float white=rumble*smoothstep(.10,.54,1.-normal0.y)*(.30+.61*smoothstep(.26,.83,roll));
    float staircase=smoothstep(.10,.53,uv.y)*(1.-smoothstep(3.77,5.5,uv.y));
    colour=mix(colour,vec3(.56,.694,.667)*(.77+.23*shadeValue),white*(.39+.25*staircase));
    opacity*=.13+.87*smoothstep(.02,.41,uv.y)*(1.-smoothstep(4.78,5.60,uv.y));
  }
  if(seep)opacity=lightness*mix(.42,.96,smoothstep(.016,.171,thickness))
    *(.037+.963*(1.-smoothstep(.871,1.016,abs(uv.x))));
  pixel=vec4(colour,opacity);
}
`;var materialLight=`
vec3 schlick(vec3 f0,float facing){
  float a=1.-clamp(facing,0.,1.),a2=a*a;
  return f0+(1.-f0)*a2*a2*a;
}
vec3 ggxSun(vec3 N,vec3 V,vec3 L,float roughness,vec3 f0){
  vec3 H=normalize(V+L);
  float nv=max(.028,dot(N,V)),nl=max(0.,dot(N,L)),nh=max(0.,dot(N,H));
  float a=roughness*roughness,a2=a*a;
  float q=nh*nh*(a2-1.)+1.;
  float distrib=a2/(3.141593*max(.000005,q*q));
  float v=nl*sqrt(a2+(1.-a2)*nv*nv);
  float l=nv*sqrt(a2+(1.-a2)*nl*nl);
  return schlick(f0,max(0.,dot(V,H)))*distrib*.5*nl/max(.07,v+l);
}
`,contactLight=`
float cameraDepth(vec2 p){
  return .059995/max(.000021,1.000021-texture(zBuffer,p).r);
}
vec3 viewPoint(vec2 uv,float z){
  return vec3((2.*uv-1.)*z/lens,z);
}
vec3 vp(vec2 uv){return viewPoint(uv,cameraDepth(uv));}
float occludePoint(vec2 uv,vec3 C,vec3 N,float radius){
  vec3 d=vp(uv)-C;
  float w=length(d);
  float elevation=max(.0,dot(N,d)/max(.013,w)-.097);
  return min(.88,elevation)*(1.-smoothstep(radius*.52,radius*1.40,w));
}
float contactOcclusion(vec2 p,float z,float low){
  vec3 C=viewPoint(p,z);
  vec2 dx=vec2(texel.x*1.5,0.),dy=vec2(.0,texel.y*1.5);
  vec3 L=C-vp(p-dx),R=vp(p+dx)-C,D=C-vp(p-dy),U=vp(p+dy)-C;
  vec3 tangent=abs(L.z)<abs(R.z)?L:R;
  vec3 bitangent=abs(D.z)<abs(U.z)?D:U;
  vec3 normal=cross(bitangent,tangent);
  vec3 N=normal*inversesqrt(max(1e-9,dot(normal,normal)));
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 a=vec2(.943,.332),project=lens*.5/max(.54,z);
  int dirs=low>.5?2:4;
  float average=.0,deepest=.0;
  for(int i=0;i<4;i++){
    if(i>=dirs)break;
    float ro=(.44+.16*noise),rn=.17+.09*noise;
    vec2 outer=a*project*ro,inner=a*project*rn;
    float pos=max(occludePoint(p+outer,C,N,ro),occludePoint(p+inner,C,N,rn));
    float neg=max(occludePoint(p-outer,C,N,ro),occludePoint(p-inner,C,N,rn));
    average+=pos+neg;deepest=max(deepest,max(pos,neg));
    a=mat2(.527,.849,-.849,.527)*a;
  }
  return clamp(average*.72/float(dirs)+deepest*.30,.0,.74);
}
`;var cloudFormation=`
const vec3 cloudCentres[9]=vec3[9](
  vec3(-213.,115.,847.),vec3(-186.,136.,844.),vec3(-99.,148.,894.),
  vec3(-265.,118.,779.),vec3(-102.,117.,986.),vec3(238.,121.,953.),
  vec3(260.,144.,931.),vec3(79.,130.,836.),vec3(-19.,153.,458.));
const vec3 cloudRadii[9]=vec3[9](
  vec3(93.,25.,98.),vec3(67.,36.,78.),vec3(42.,32.,58.),
  vec3(81.,32.,68.),vec3(58.,22.,72.),vec3(112.,31.,126.),
  vec3(83.,39.,89.),vec3(67.,31.,84.),vec3(67.,21.,68.));
// The same silhouettes also shade the slope, under a directional sun.
float cloudFormationAt(vec3 p){
  p.x+=time*.28;
  float field=-2.;
  for(int i=0;i<9;i++){
    vec3 v=(p-cloudCentres[i])/cloudRadii[i];
    field=max(field,1.-dot(v,v));
  }
  return field;
}
`,cloudVolume=`
uniform float lowSky;
vec2 cloudBounds(vec3 point,vec3 ray){
  point.x+=time*.28;
  vec2 hit=vec2(100000.,0.);
  for(int i=0;i<9;i++){
    vec3 radius=cloudRadii[i]*1.065;
    vec3 p=(point-cloudCentres[i])/radius,d=ray/radius;
    float a=dot(d,d),b=dot(p,d),c=dot(p,p)-1.,q=b*b-a*c;
    if(q>.0&&a>.00000001){
      vec2 interval=(-b+vec2(-1.,1.)*sqrt(q))/a;
      if(interval.y>.0)hit=vec2(min(hit.x,interval.x),max(hit.y,interval.y));
    }
  }
  return hit;
}
float vnoise(vec3 p){
  float i=floor(p.y),r=fract(p.y),s=r*r*(3.-2.*r);
  vec2 v=p.xz+i*vec2(.173,.413);
  return mix(n(v),n(v+vec2(.173,.413)),s);
}
float cloudField(vec3 p,float high){
  vec3 world=p*vec3(.0043,.018,.0041)+vec3(.131+time*.00035,.173,.42);
  world.y+=(n(world.xz*.52)-.5)*.61;
  float bulk=vnoise(world);
  float swirl=vnoise(world*vec3(2.68,1.81,2.51)+vec3(.16,.23,bulk*.14));
  float detail=high>.5?vnoise(world*vec3(6.17,3.13,5.71)+vec3(bulk*.22,.19,swirl*.14)):swirl;
  return .60*bulk+.29*swirl+.11*detail;
}
vec3 cloudSky(vec3 ray,vec3 background){
  if(openness<.15||ray.y<.005)return background;
  vec2 hit=cloudBounds(eye,ray);
  float start=max(max(.0,hit.x),(91.0-eye.y)/ray.y);
  float end=min(min(1370.0,hit.y),(161.0-eye.y)/ray.y);
  if(end<=start)return background;
  int steps=lowSky>.5?8:14;
  float lengthOfStep=(end-start)/float(steps);
  float variance=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.50;
  vec3 scattering=vec3(.0);
  float left=1.;
  for(int i=0;i<14;i++){
    if(i>=steps||left<.025)break;
    float rayLength=start+lengthOfStep*(float(i)+.52+variance*.21);
    vec3 point=eye+ray*rayLength;
    float altitude=(point.y-91.0)/(70.0);
    float form=smoothstep(.018,.255,altitude)*(1.-smoothstep(.79,.995,altitude));
    float envelope=cloudFormationAt(point);
    if(envelope<-.20)continue;
    float raw=cloudField(point,1.-lowSky);
    float fringe=smoothstep(.335,.691,raw);
    float density=smoothstep(.107,.69,envelope+(raw-.53)*1.31)*form*(.37+.63*fringe);
    if(density<.004)continue;
    float shadow=smoothstep(.12,.77,cloudFormationAt(point+sun*27.)+(raw-.59)*.36);
    float rim=1.-smoothstep(.052,.47,envelope);
    vec3 cool=vec3(.563,.674,.759),warm=vec3(.994,.987,.970);
    vec3 shade=mix(cool,warm,clamp(.30+altitude*.64+.34*rim-.31*shadow,0.,1.));
    float opacity=1.-exp(-density*lengthOfStep*.047);
    scattering+=left*opacity*shade;
    left*=1.-opacity;
  }
  vec3 sky=scattering+left*background;
  return mix(background,sky,smoothstep(.15,.96,openness)*smoothstep(.018,.049,ray.y)*.82);
}
`;var camera=`
uniform vec3 eye, forward, rightDir, upDir;
uniform vec2 lens;
uniform float openness, time, forestMood, riverAir;
const vec3 sun=vec3(.433,.797,.421);
`,light=`
uniform vec3 anchor;
vec3 lightSpace(vec3 p){
  vec3 q=p-anchor;
  vec3 east=normalize(vec3(sun.z,0.,-sun.x));
  return vec3(dot(q,east)/27., dot(q,cross(east,sun))/27., -dot(q,sun)/60.);
}
`,leaves=`
uniform sampler2D foliage,crownAlpha;
vec4 leafSurface(vec2 uv,int k){
  if(k==40)return texture(crownAlpha,clamp(uv,vec2(.004),vec2(.996)));
  vec2 at=clamp(uv,vec2(.004),vec2(.996))*.5;
  if(k==6||k==25)at.x+=.5;
  if(k==6||k==13)at.y+=.5;
  return texture(foliage,at);
}
float leafMask(vec2 uv,int k){return leafSurface(uv,k).a;}
`,textureFunctions=`
uniform sampler2D grain;
float n(vec2 p){return texture(grain,p).r;}
${canopySkyGapGLSL}
vec3 skyColor(vec3 dir){
  float facing=max(0.,dot(dir,sun));
  float blue=smoothstep(-.04,.55,dir.y);
  vec3 sky=mix(vec3(.84,.9,.96),vec3(.20,.46,.77),blue);
  vec2 p=dir.xz/(max(.016,dir.y+.042))*vec2(.014,.024)+vec2(time*.00018,0.);
  float cloud=.6*n(p)+.27*n(p*2.6+.0003*time)+.13*n(p*5.8);
  float clouds=smoothstep(.49,.664,cloud)*smoothstep(-.025,.08,dir.y);
  sky=mix(sky,vec3(1.,.99,.97)-.4*max(0.,.6-cloud),clouds*.87);
  if(openness>.018){
    // A soft lower cloud bank, shaped in angular coordinates so the
    // horizon stays legible and the clouds don't stretch into thin lines.
    vec2 q=vec2(atan(dir.x,dir.z)*.24,dir.y*.92)+vec2(.131+time*.00011,.337);
    float bulk=.59*n(q)+.27*n(q*2.7+.047*n(q*6.4)) +.15*n(q*5.9+vec2(0.,q.x*.44));
    float bias=.076*(1.-smoothstep(-.78,.43,dir.x))-.047*sin(dir.x*4.7);
    float bank=smoothstep(.485,.635,bulk+bias)*smoothstep(-.13,.066,dir.y)*(1.-smoothstep(.45,.77,dir.y));
    vec3 cloudLight=mix(vec3(.62,.724,.795),vec3(.985,.989,.967),smoothstep(.42,.693,bulk+.053*n(q*7.)));
    sky=mix(sky,cloudLight,bank*.68);
  }
  sky+=vec3(1.,.80,.48)*(.16*pow(facing,11.)+1.15*pow(facing,480.));
  vec3 canopy=mix(vec3(.66,.8,.8),vec3(.466,.589,.499),max(forestMood,riverAir*.49));
  canopy=canopySkyGap(canopy,dir.y,forestMood,clouds);
  canopy+=mix(vec3(.87,.72,.43),vec3(.93,.81,.45),forestMood)*pow(facing,9.);
  return mix(canopy,sky,openness);
}
`,skyVertex=`#version 300 es
precision highp float;
out vec2 xy;
void main(){
  xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  gl_Position=vec4(xy,1.,1.);
}`,skyFragment=`#version 300 es
precision highp float;
in vec2 xy;
out vec4 pixel;
${camera}${textureFunctions}${cloudFormation}${cloudVolume}${summitAtmosphere}
void main(){
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  vec3 atmosphere=mix(vec3(.680,.851,.926),vec3(.062,.448,.677),smoothstep(-.059,.45,ray.y));
  atmosphere+=vec3(.36,.288,.159)*pow(max(0.,dot(ray,sun)),14.);
  vec3 sky=cloudSky(ray,mix(skyColor(ray),atmosphere,smoothstep(.29,.95,openness)*.63));
  pixel=vec4(ridgeClouds(sky,ray,2280.),1.);
}`;function vertex(depth=!1){return`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 norm;
layout(location=2) in vec4 props;
${camera}${light}
out vec3 world,normal;
out vec2 uv;
out float lightness;
flat out int kind;
${leafMotionGLSL}
void main(){
  uv=props.zw;kind=int(props.x+.5);
  normal=norm;lightness=props.y;
  vec3 p=position;
  if(kind==6||kind==5||kind==13||kind==19||kind==25||kind==40||kind==49){
    float size=kind==40?.51:kind==49?.19:kind==25?.72:.92;
    p+=leafFlex(p,uv.y,time)*size;
  }
  if(kind==50){
    float tip=clamp((fract(uv.y*2.)*384.-8.5)/367.,0.,1.);
    // The fern tip shivers in forest air; the base stays on its stem.
    p+=leafFlex(p,tip,time)*.37;
  }
  if(kind==54||kind==58){
    vec3 flex=leafFlex(p,uv.y,time);
    p+=flex;
    normal=normalize(norm+vec3(flex.x*.85,flex.y*.57,flex.z*.83));
  }
  world=p;
  ${depth?"gl_Position=vec4(lightSpace(p),1.);":`
  vec3 rel=p-eye;
  float z=dot(rel,forward);
  gl_Position=vec4(dot(rel,rightDir)*lens.x,dot(rel,upDir)*lens.y,z*1.000042-.11999,z);`}
}`}var depthFragment=`#version 300 es
precision highp float;
in vec2 uv;
flat in int kind;
${leaves}
void main(){
  if(kind==4||kind==24||kind==27||kind==75)discard;
  if((kind==5||kind==6||kind==13||kind==25||kind==40)&&leafMask(uv,kind)<.53)discard;
}`,fragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
precision highp sampler2DArray;
in vec3 world,normal;
in vec2 uv;
in float lightness;
flat in int kind;
out vec4 pixel;
uniform sampler2DShadow shade;
uniform sampler2D lettering;
uniform float shadowStep, garden, coverageAA;
uniform vec2 detailFade;
uniform sampler2DArray surfaceColor,surfaceRelief;
uniform sampler2D probeMap,mossMicro,canopyMap,leafAtlas,cuticleMap;
uniform float materialMix, fineTier, probeMix,canopyAvailable,leafInk,surfaceDetail,bakedMoss,cuticleMix;
${camera}${light}${leaves}${textureFunctions}${cloudFormation}${materialLight}${summitAtmosphere}${diffuseGLSL}${forestTreadGLSL}${ravineGlazeGLSL}${sevenLoamGLSL}

${grovePenumbraGLSL}
${cedarBarkGLSL}
${boughSkinGLSL}
${mossFiberGLSL}
${layeredAirGLSL}
${entryDeckRainGLSL}
${satsukiDeckGLSL}
${groveLeafGLSL}
${pebbleContactGLSL}
${entryWetRockGLSL}
${scrambleWashGLSL}
${mossTreadGLSL}${rainTrackGLSL}
${trailEarthGLSL}${rootFinishGLSL}
${rootSkinGLSL}
${fordFinishGLSL}
${glassInterior}
float visibleSun(vec3 p,vec3 normal,float soft){
  vec3 q=lightSpace(p+normal*.037)*.5+.5;
  float weight=1.-smoothstep(.402,.495,max(abs(q.x-.5),abs(q.y-.5)));
  if(weight<.01)return .35;
  q.z-=.00036;
  float tight=shadowStep*(.65+.47*smoothstep(4.,18.,length(p-eye)));
  // Same four to eight taps as before. Reuse the existing cross/ring
  // to average canopy gaps over a physical, world-space penumbra.
  float wide=mix(tight,.00490,soft*.88);
  vec2 d=vec2(tight,0.),e=vec2(wide,0.);
  float v=.25*(texture(shade,q+vec3(e.xy,0.))+texture(shade,q-vec3(e.xy,0.))
               +texture(shade,q+vec3(d.yx,0.))+texture(shade,q-vec3(d.yx,0.)));
  if(fineTier>.5&&v>.045&&v<.955){
    float rim=mix(tight,wide,.83);
    vec2 a=vec2(.73,.42)*rim,b=vec2(-.41,.84)*rim;
    v=mix(v,.25*(texture(shade,q+vec3(a,0.))+texture(shade,q-vec3(a,0.))
                +texture(shade,q+vec3(b,0.))+texture(shade,q-vec3(b,0.))),.56);
  }
  return mix(.35,v,weight);
}
${sceneLight}
vec3 tone(vec3 c){
  c=max(c,vec3(0.));
  return sqrt(c*(1.+.23*c)/(1.+c));
}
vec3 probe(vec3 ray,float lod) {
  vec2 uv=vec2(atan(ray.x,ray.z)/6.2831853+.5,acos(clamp(ray.y,-1.,1.))/3.14159265);
  vec3 logLight=textureLod(probeMap,uv,lod).rgb;
  return exp2(logLight*4.)-1.;
}
vec3 forestFill(vec3 N){
  // Cosine hemisphere sums of the licensed linear light probe, six axes.
  vec3 w=N*N;
  vec3 x=mix(vec3(.484,.5472,.432),vec3(.7858,.8615,.6536),step(0.,N.x));
  vec3 y=mix(vec3(.2417,.2756,.239),vec3(1.1364,1.2524,1.0055),step(0.,N.y));
  vec3 z=mix(vec3(.3919,.4365,.3097),vec3(.6469,.7234,.5194),step(0.,N.z));
  return (w.x*x+w.y*y+w.z*z)*vec3(.563,.596,.822);
}
struct Surface {
  vec3 tint;
  vec3 slope;
  float rough;
  float cavity;
};
vec4 mapped(sampler2DArray map,vec2 site,vec2 dx,vec2 dy,float layer){
  return textureGrad(map,vec3(site,layer),dx,dy);
}
vec2 reliefUV(vec2 st,vec2 dx,vec2 dy,float layer,vec2 ray,float facing,float amplitude,float access){
  if(amplitude<.0008)return st;
  vec2 slide=clamp(ray/max(.32,abs(facing)),vec2(-2.24),vec2(2.24))*amplitude;
  float first=mapped(surfaceRelief,st,dx,dy,layer).a;
  vec2 mid=st+slide*(first-.70);
  float second=mapped(surfaceRelief,mid,dx,dy,layer).a;
  vec2 fast=st+slide*(mix(first,second,.67)-.70);
  float texelScale=max(length(dx),length(dy));
  float enabled=step(.5,fineTier)*smoothstep(.019,.039,amplitude)*
    smoothstep(.35,1.05,length(slide)/max(.001,texelScale))*access;
  if(enabled<.071)return fast;
  // Search for the first hit along the view ray, not just the nearest
  // normal-map sample. The final linear step avoids terrace popping.
  float q=.958,previous=q-mapped(surfaceRelief,st+slide*(q-.70),dx,dy,layer).a;
  for(int i=0;i<5;i++){
    float h=q-.103;
    float under=h-mapped(surfaceRelief,st+slide*(h-.70),dx,dy,layer).a;
    if(under<=0.||i==4){
      float w=clamp(previous/max(1e-4,previous-under),0.,1.);
      return mix(fast,st+slide*(mix(q,h,w)-.70),enabled);
    }
    previous=under;q=h;
  }
  return fast;
}
float cavityProbe(vec2 st,vec2 dx,vec2 dy,float layer,vec2 sunDir,float amplitude,float access){
  if(amplitude<.014||access<.43)return 1.;
  vec2 along=normalize(sunDir+vec2(1.e-5))*(.014+.019*min(1.,amplitude*20.));
  float a=mapped(surfaceRelief,st,dx,dy,layer).a;
  float upstream=mapped(surfaceRelief,st+along,dx,dy,layer).a;
  float occlusion=smoothstep(.029,.271,upstream-a);
  return 1.-occlusion*access*.48*smoothstep(.013,.042,amplitude);
}
Surface sampledSurface(vec3 p,vec3 w,vec3 dx,vec3 dy,float layer,vec3 ray,float amplitude){
  Surface mat=Surface(vec3(0.),vec3(0.),0.,1.);
  // Only the dominant projection can justify a deeper height search.
  // Lesser axes retain the inexpensive continuous estimate at seams.
  if(w.x>.065){
    float access=smoothstep(.31,.81,w.x);
    vec2 st=reliefUV(p.zy+vec2(.16,.38),dx.zy,dy.zy,layer,ray.zy,ray.x,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.zy,dy.zy,layer).rgb*w.x;
    vec3 d=mapped(surfaceRelief,st,dx.zy,dy.zy,layer).rgb;
    mat.slope+=vec3(0.,-.5+d.g,.5-d.r)*w.x;
    mat.rough+=d.b*w.x;
    mat.cavity-=(1.-cavityProbe(st,dx.zy,dy.zy,layer,sun.zy,amplitude,access))*w.x;
  }
  if(w.y>.065){
    float access=smoothstep(.31,.81,w.y);
    vec2 st=reliefUV(p.xz+vec2(.45,.17),dx.xz,dy.xz,layer,ray.xz,ray.y,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.xz,dy.xz,layer).rgb*w.y;
    vec3 d=mapped(surfaceRelief,st,dx.xz,dy.xz,layer).rgb;
    mat.slope+=vec3(.5-d.r,0.,-.5+d.g)*w.y;
    mat.rough+=d.b*w.y;
    mat.cavity-=(1.-cavityProbe(st,dx.xz,dy.xz,layer,sun.xz,amplitude,access))*w.y;
  }
  if(w.z>.065){
    float access=smoothstep(.31,.81,w.z);
    vec2 st=reliefUV(p.xy+vec2(.75,.62),dx.xy,dy.xy,layer,ray.xy,ray.z,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.xy,dy.xy,layer).rgb*w.z;
    vec3 d=mapped(surfaceRelief,st,dx.xy,dy.xy,layer).rgb;
    mat.slope+=vec3(.5-d.r,-.5+d.g,0.)*w.z;
    mat.rough+=d.b*w.z;
    mat.cavity-=(1.-cavityProbe(st,dx.xy,dy.xy,layer,sun.xy,amplitude,access))*w.z;
  }
  return mat;
}
vec3 mountains(vec3 p,vec3 N,vec3 dir,float dist){
  vec2 at=vec2(p.x+p.z*.52,p.y+p.z*.74)*.002;
  vec3 aw=abs(N);aw/=dot(aw,vec3(1.));
  float cover=dot(aw,vec3(n(p.zy*.038),n(p.xz*.038),n(p.xy*.038)));
  float erosion=n(vec2(p.x*.013+p.z*.019,p.y*.0036-p.z*.0036));
  float edge=1.-smoothstep(145.,695.,dist);
  float seedling=n(p.xz*.39+vec2(.051*cover,.063*erosion));
  float canopy=.57*n(p.xz*.132+.07*erosion)+.43*n(p.zy*.137);
  float forest=.44*n(at)+.30*cover+.25*n(at*22.)+.18*erosion-.071;
  float rock=smoothstep(.54,.91,1.-N.y)*smoothstep(.47,.752,n(at*.33));
  vec3 stem=mix(vec3(.018,.086,.066),vec3(.307,.424,.178),
    smoothstep(.13,.9,forest+(canopy-.49)*.43*edge));
  vec3 base=stem*mix(1.,.66+.49*smoothstep(.27,.78,canopy)*(.68+.39*seedling),edge);
  base=mix(base,vec3(.361,.390,.333),rock*.77);
  float elevation=clamp((p.y+81.)*.006,0.,1.);
  float lit=dot(N,normalize(vec3(.72,.54,-.43)));
  float horizonGlow=smoothstep(.09,.56,elevation);
  vec3 fill=mix(vec3(.037,.099,.112),vec3(.100,.196,.233),horizonGlow);
  vec3 val=mix(fill,base,(.59+.31*elevation)*(.87+.14*forest));
  // Soft cloud shadows break up whole valleys independently of height.
  vec3 projected=p+sun*max(0.,(122.-p.y)/sun.y);
  float coverLight=1.-smoothstep(.11,.59,cloudFormationAt(projected));
  val*=(.51+.25*elevation+1.07*max(.0,lit-.042)*(.55+.45*coverLight))*(.87+.20*erosion);
  float aerial=1.-exp(-dist*.00086);
  float humidity=exp(-abs(p.y+14.-17.*(erosion-.42))*.020);
  float pooled=(1.-exp(-dist*.00156))*humidity;
  float breaks=smoothstep(.34,.66,.62*n(p.xz*.0057+vec2(time*.00016,.034))+.38*n(at*.53+.045*erosion));
  vec3 humid=vec3(.400,.565,.658);
  val=mix(val,humid,pooled*(.19+.30*breaks));
  vec3 blue=vec3(.534,.689,.872);
  return mix(val,blue,min(.92,aerial*(.94+.14*smoothstep(-.26,.09,dir.y))));
}
uniform sampler2D valleyLand;
uniform float valleyMix;
${valleyLandGLSL}
${ridgeLightGLSL}
${summitAirGLSL}
${summitReliefGLSL}
${summitStoneGLSL}
${crownReliefGLSL}
// Regional relief from resampled elevation points. Triplanar shading
// leaves the lower, green Anbo valley distinct from the blue high crests.
vec3 taikoiwaTerrain(vec3 p,vec3 N,vec3 dir,float dist){
  vec3 w=pow(abs(N),vec3(2.1));w/=max(dot(w,vec3(1.)),.001);
  vec3 slope=N;
  float hill=dot(w,vec3(n(p.zy*.018+.21),n(p.xz*.017+.11),n(p.xy*.025+.38)));
  float forestPatch=dot(w,vec3(n(p.zy*.067+.512),n(p.xz*.071+.124),n(p.xy*.068+.666)));
  float crown=dot(w,vec3(n(p.zy*.321+.36),n(p.xz*.375+.57),n(p.xy*.331+.18)));
  float textureFade=1.-smoothstep(110.,620.,dist);
  float micro=dot(w,vec3(n(p.zy*.71),n(p.xz*.77),n(p.xy*.75)));
  float vegetation=smoothstep(.14,.85,hill*.43+forestPatch*.57);
  float contour=smoothstep(.40,.90,(1.-N.y)+.16*forestPatch);
  float altitude=kind==46?uv.x:(1050.+(p.y-69.6)/.19075)*.0005;
  float aboveTree=smoothstep(.723,.962,altitude+.056*(forestPatch-.5));
  float canopyDetail=0.;vec4 canopyShape=vec4(.5);
  if(canopyAvailable>.5&&dist<730.&&aboveTree<.91){
    vec2 warp=vec2(hill+forestPatch*.4,forestPatch-hill*.28)*.21;
    mat2 turn=mat2(.83,.55,-.55,.83);
    float terrainRadius=length(p.xz-vec2(0.,552.));
    float standScale=kind==46?mix(.043,.0246,smoothstep(64.,240.,terrainRadius)):.046;
    vec2 at=turn*(p.xz*standScale)+warp;
    vec4 upper=texture(canopyMap,at);
    vec2 topGrad=transpose(turn)*(upper.gb-.5);
    if(dist<522.){
      // The two stands only overlap over a well feathered boundary. Carry
      // their normals through the same rotated and scaled texture frames.
      float group=smoothstep(.27,.73,.68*forestPatch+.32*hill);
      mat2 twist=mat2(.53,-.849,.849,.53);
      float scale=kind==46?mix(.019,.039,group):mix(.034,.071,group);
      vec2 branch=twist*(p.xz*scale)+vec2(.48,.31)+warp.yx;
      vec4 lower=texture(canopyMap,branch);
      float mixLeaves=(1.-smoothstep(345.,522.,dist))*(.22+.46*group);
      upper=mix(upper,lower,mixLeaves);
      topGrad=mix(topGrad,transpose(twist)*(lower.gb-.5)*(scale/standScale),mixLeaves);
    }
    vec4 crowns=upper;
    vec3 spread=vec3(topGrad.x,0.,topGrad.y)*w.y;
    if(w.y<.96){
      mat2 across=mat2(.59,.81,-.81,.59);
      mat2 along=mat2(.72,-.69,.69,.72);
      vec4 a=texture(canopyMap,across*(p.zy*.043)+warp.yx+vec2(.37,.12));
      vec4 b=texture(canopyMap,along*(p.xy*.047)-warp+vec2(.18,.67));
      crowns=upper*w.y+a*w.x+b*w.z;
      vec2 dx=transpose(across)*(a.gb-.5),dz=transpose(along)*(b.gb-.5);
      spread+=vec3(0.,dx.y,dx.x)*w.x+vec3(dz.x,dz.y,0.)*w.z;
    }
    spread-=dot(spread,N)*N;
    canopyShape=crowns;
    canopyDetail=kind==46?crownReliefWeight(dist,aboveTree,vegetation):0.;
    N=normalize(N-spread*textureFade*(1.-aboveTree)*(1.05+1.04*canopyDetail));
    crown=mix(crown,crowns.a*.76+crowns.r*.24,textureFade);
    micro=mix(micro,crowns.r,textureFade*.94);
  }
  float canopy=vegetation*.60+.18+(crown-.49)*textureFade*.72;
  vec3 forest=mix(vec3(.043,.129,.092),vec3(.292,.418,.177),canopy);
  float reach=smoothstep(.22,.67,.46*forestPatch+.36*hill+.18*micro);
  float vernal=.34*smoothstep(.35,.68,reach)*(1.-aboveTree)*slope.y;
  forest=mix(forest,forest*vec3(1.26,1.03,.70),vernal);
  float canopyEdges=smoothstep(.55,.81,crown)*smoothstep(.39,.62,micro)*textureFade;
  forest*=.96+.19*canopyEdges;
  vec3 trees=mix(forest,vec3(.058,.154,.129),.25*(1.-vegetation));
  float scrub=clamp(.29*contour+.74*aboveTree*vegetation,0.,.89);
  trees=mix(trees,vec3(.345,.413,.250)*(.8+.36*forestPatch),scrub*.69);
  float mantle=smoothstep(.76,.976,(1.-slope.y))*smoothstep(.52,.85,forestPatch+.13*aboveTree);
  trees=mix(trees,vec3(.446,.437,.357)*(.81+.36*crown),mantle*.70);
  trees*=1.+(micro-.52)*textureFade*.66;
  if(kind==48){
    float shoulder=clamp(uv.x,0.,1.);
    trees*=mix(vec3(.68,.82,.87),vec3(1.13,1.14,1.004),smoothstep(.035,.91,shoulder));
    trees*=.96+.086*(lightness-.82);
  }
  // A single directional source separates the spine from its leeward
  // fold; low cloud spots modulate it without painting false contours.
  vec3 slopeSun=normalize(vec3(.73,.36,.57));
  float strike=max(0.,dot(N,slopeSun));
  vec3 layer=mix(vec3(.39,.51,.665),vec3(1.67,1.52,1.205),pow(strike,.96));
  float cloud=cloudFormationAt(p+sun*max(0.,(142.-p.y)/sun.y));
  float cloudShade=smoothstep(-.014,.58,cloud);
  vec3 cloudLight=mix(vec3(1.029,1.01,.968),vec3(.59,.78,.92),cloudShade*.83);
  trees*=layer*cloudLight;
  // Larger wet/dry stands blend across the photogrammetric relief
  // without replacing real folds with regular procedural texture.
  float sheltered=smoothstep(.18,.69,(1.-slope.y)*.47+hill*.38+forestPatch*.15);
  float coolStand=sheltered*smoothstep(.38,.71,hill*.67+forestPatch*.33);
  float warmStand=(1.-sheltered)*smoothstep(.37,.71,vegetation)*pow(strike,.68);
  trees*=mix(vec3(1.),vec3(.78,.91,1.11),coolStand*.62);
  trees*=mix(vec3(1.),vec3(1.17,1.09,.84),warmStand*.65);
  // The cloud-free observation contributes native variations in canopy
  // and mineral exposure. Scale out the photographed lighting, then
  // light the actual DEM here, leaving no seam at the scan perimeter.
  float scan=0.,reliefLight=1.,openAnbo=0.;
  if(valleyMix>.01&&dist>42.){
    vec2 uvLand=valleyLandUV(p.xz);
    float margin=min(min(uvLand.x,uvLand.y),min(1.-uvLand.x,1.-uvLand.y));
    scan=smoothstep(.001,.155,margin)*smoothstep(44.,114.,dist)*valleyMix;
    if(scan>.004){
      vec4 observation=texture(valleyLand,uvLand);
      vec3 tileLand=observation.rgb;
      // Atlas alpha stores elevation-ray transmittance, not opacity.
      // Deep topographic shade changes colors even where mean albedo
      // would otherwise show the same bright forest on both sides.
      float sunVisibility=smoothstep(.07,.96,observation.a);
      reliefLight=mix(1.,sunVisibility,scan*.68);
      float lumaShift=smoothstep(.085,.62,tileLand.r);
      // Rare bright sites in the reserved blue range belong to the
      // observed open river corridor, not to bare rock on other slopes.
      openAnbo=smoothstep(.658,.919,tileLand.b)*scan;
      float realMineral=smoothstep(.24,.82,min(.79,tileLand.b/.617))*(1.-.34*tileLand.g);
      float conifers=smoothstep(.48,.92,tileLand.g);
      vec3 realTone=mix(vec3(.57,.70,.83),vec3(1.39,1.36,1.10),lumaShift);
      realTone=mix(realTone,realTone*vec3(.78,.95,.87),conifers*.64);
      trees*=mix(vec3(1.),realTone,scan*.79);
      trees=mix(trees,vec3(.398,.384,.308)*layer,scan*realMineral*.61);
    }
  }
  // Broken cloud cover directs the eye: short warm slopes, shaded
  // sides in cooler diffuse air, and a low far silhouette beyond both.
  float window=ridgeWindow(p,dist);
  float lateral=smoothstep(.10,.72,strike);
  float ridgeBreak=window*(.27+.73*lateral)*(.64+.36*hill);
  // Diffuse skylight is still present on the dark side. A warm shaft
  // extends across the entire illuminated flank, but can only hit what
  // the elevation-ray bake says is visible from the light.
  float incident=ridgeBreak*reliefLight;
  float diffuse=smoothstep(.08,.67,slope.y);
  float inShade=1.-smoothstep(.25,.81,reliefLight*.69+lateral*.31);
  vec3 fill=mix(vec3(.016,.026,.036),vec3(.039,.061,.069),diffuse)*inShade;
  float sunvein=smoothstep(.31,.70,incident)*(.83+.17*forestPatch);
  trees=trees*mix(vec3(.92,.955,1.006),vec3(1.53,1.33,1.06),incident)
      *mix(vec3(.76,.87,.986),vec3(1.),reliefLight)*(.76+.24*reliefLight)+fill;
  trees+=vec3(.139,.105,.052)*sunvein;
  float canopySpark=textureFade*ridgeBreak*(smoothstep(.36,.76,crown)*.18);
  trees+=vec3(.059,.067,.025)*canopySpark;
  // Small sun gaps move across whole stands, while canopy texture follows
  // the actual relief in three axes. This keeps opposite slopes distinct
  // instead of spreading the same dark green paint down both banks.
  vec2 slopeTile=p.xz*vec2(.0152,.0137)+vec2(.051*p.y,-.039*p.y);
  float standPatch=.70*n(slopeTile)+.30*n(slopeTile*.54+vec2(.17,.56));
  float midSlope=smoothstep(68.,180.,dist)*(1.-smoothstep(487.,1110.,dist));
  float openPocket=smoothstep(.32,.72,standPatch+.17*strike-.13*cloudShade);
  float sunStand=midSlope*(1.-aboveTree)*openPocket*(.29+.71*lateral)
       *(.56+.44*reliefLight);
  vec3 leafTint=mix(vec3(.855,.966,1.091),vec3(1.308,1.199,.929),openPocket);
  trees*=mix(vec3(1.),leafTint,midSlope*(1.-aboveTree)*.66);
  trees+=vec3(.059,.057,.024)*sunStand*(.42+.58*canopy);
  // Original modelled leaf-crown recesses remain discernible across
  // the middle slopes. No extra trees, no height-map or river change.
  trees*=crownRelief(canopyShape,canopyDetail*(1.-openAnbo),strike);
  float greenContrast=smoothstep(.17,.69,vegetation)*textureFade*(1.-aboveTree);
  trees=mix(trees,trees*vec3(.88+micro*.28,.96+micro*.17,1.035-.138*micro),greenContrast*.81);
  float midAir=ridgeAirFill(dist,strike)*(1.-openAnbo)*smoothstep(490.,533.,eye.z);
  if(midAir>.002){
    float gorge=smoothstep(.18,.79,(1.-slope.y)*.46+cloudShade*.29+standPatch*.25);
    float shadedSlope=.41+.59*(1.-reliefLight);
    trees=ridgeReliefTint(trees,midAir*shadedSlope,gorge,standPatch,incident);
  }
  float aerial=1.-exp(-dist*.00106);
  float below=smoothstep(135.,590.,dist)*(1.-smoothstep(-49.,67.,p.y));
  float hazeRay=.85+.18*smoothstep(-.28,.14,dir.y);
  float ridgeFog=clamp(aerial*hazeRay + below*.083,0.,.92);

  if(kind==46&&lightness>0.&&abs(uv.y)<18.){
    float spine=abs(uv.y+.61*sin(.16*p.x+.23*p.z));
    float wet=lightness*(1.-smoothstep(1.70,8.65,spine));
    float pools=n(p.xz*vec2(.082,.284)+vec2(.17,.51));
    float ripples=n(p.xz*vec2(.46,.70)+vec2(time*.014,-time*.009));
    float shine=smoothstep(.37,.73,.58*pools+.42*ripples)+.17*(1.-smoothstep(1.8,4.3,spine));
    vec3 river=mix(vec3(.101,.205,.193),vec3(.516,.659,.693),clamp(shine,0.,1.));
    trees=mix(trees,river,wet*(.46+.43*shine)*(1.-ridgeFog*.44)*(1.-.84*scan));
  }
  if(kind==46&&openAnbo>.005){
    float current=n(p.xz*vec2(.35,.51)+vec2(time*.012,-time*.007));
    vec3 shallows=mix(vec3(.272,.353,.352),vec3(.702,.724,.665),smoothstep(.29,.75,current));
    trees=mix(trees,shallows,openAnbo*(.68+.14*(1.-ridgeFog)));
  }
  // The first few DEM rings blend into the outcrop below the lip.
  // On the visible steep faces of that join, stone breaks through the
  // canopy rather than stretching the forest texture down a wall.
  if(kind==46&&dist>12.&&dist<70.&&p.y<61.&&slope.y<.78&&dir.z>.11){
    float wall=(1.-smoothstep(.35,.77,slope.y))*(1.-smoothstep(40.,69.,dist))
       *smoothstep(12.,19.,dist)*(1.-smoothstep(51.,61.,p.y));
    vec2 faultPlane=vec2(p.x*.73+p.z*.35-p.y*.21,p.y+p.x*.22-p.z*.17);
    vec2 plate=faultPlane*vec2(.052,.084);
    float boulder=n(plate+vec2(.25,.65));
    float joints=n(vec2(.170,.438)*faultPlane+vec2(.26*boulder,.38*forestPatch));
    float slab=smoothstep(.26,.71,.66*boulder+.34*joints);
    float porous=smoothstep(.29,.74,.42*boulder+.58*forestPatch);
    float grooves=(1.-smoothstep(.027,.113,abs(joints-.523)))*(.52+.48*porous);
    vec3 granite=mix(vec3(.141,.158,.161),vec3(.423,.418,.371),slab);
    granite*=mix(vec3(.75,.82,.88),layer,.68)*cloudLight*(.67+.33*reliefLight);
    granite=mix(granite,granite*vec3(.53,.67,.69),grooves*.61);
    vec3 seamMoss=mix(vec3(.040,.064,.038),vec3(.179,.224,.139),porous);
    granite=mix(granite,seamMoss*(.58+.42*reliefLight),grooves*porous*.72);
    trees=mix(trees,granite,wall*(.54+.46*smoothstep(.21,.71,boulder)));
  }
  // Wet shoulders reflect neutral sky between the varied green tree
  // species. Keep the sunny face warm but lift deep greens toward the
  // blue canopy shadows visible from Taikoiwa.
  float gorgeShade=(1.-smoothstep(.25,.72,strike))*.59+.24*cloudShade;
  float forestTone=dot(trees,vec3(.214,.714,.072));
  vec3 greenCast=mix(vec3(.76,1.00,.89),vec3(.642,.886,1.045),gorgeShade);
  trees=mix(trees,forestTone*greenCast,.40+.23*gorgeShade);
  if(altitude<.0025)trees=mix(vec3(.081,.196,.251),trees,smoothstep(.0002,.0025,altitude));
  return ridgeClouds(overGorge(airThroughSummit(trees,p,dir,dist,cloudShade),dir,dist),dir,dist);
}

vec3 opaqueGroveFog(float humid,float lee,float ravineAir,float facing){
  vec3 fog=mix(mix(vec3(.477,.564,.574),vec3(.427,.561,.581),humid),vec3(.70,.819,.905),openness);
  vec3 groveAir=mix(vec3(.313,.438,.368),vec3(.414,.526,.426),1.-humid);
  fog=mix(fog,groveAir,max(forestMood*.81,riverAir*.19)*(1.-openness));
  vec3 ravineTint=mix(vec3(.411,.498,.528),vec3(.537,.56,.531),lee);
  fog=mix(fog,ravineTint,ravineAir*.39);
  fog+=pow(facing,6.)*mix(vec3(.38,.335,.173),vec3(.46,.425,.232),forestMood);
  return fog;
}

${treeLeafTissueGLSL}
${evergreenSurfaceGLSL}
${bridgeWireGLSL}
void main(){
  vec3 p=world,N=normalize(normal);
  vec3 ray=p-eye;
  float dist=length(ray);
  vec3 dir=ray/max(dist,.001);
  if(kind==46){
    pixel=vec4(taikoiwaTerrain(p,N,dir,dist),1.);
    return;
  }
  if(kind==48){
    vec3 canopyNormal=normalize(mix(vec3(0.,1.,0.),N,.34));
    pixel=vec4(taikoiwaTerrain(p,canopyNormal,dir,dist),1.);
    return;
  }
  if(kind==9){
    pixel=vec4(mountains(p,N,dir,dist),1.);
    return;
  }
  if(kind==34){
    float d=n(vec2(uv.y*3.7,time*.012));
    vec3 water=mix(vec3(.128,.265,.29),vec3(.398,.485,.484),smoothstep(.18,.80,d));
    float haze=1.-exp(-dist*.0017);
    pixel=vec4(mix(water,vec3(.433,.557,.625),haze*.60),1.);
    return;
  }
  bool underside=dot(N,dir)>0.;
  bool cutout=kind==5||kind==6||kind==13||kind==25||kind==40;
  bool leaf=cutout||kind==19||kind==49||kind==50||kind==54||kind==58;
  float leafCoverage=1.,crownOptics=1.,fernOptics=.80;
  if(cutout){
    vec4 stamp=leafSurface(uv,kind);
    float mask=stamp.a;
    if(kind==6)crownOptics=stamp.b;
    if(kind==5)fernOptics=stamp.b;
    if(coverageAA>.5){
      float edge=clamp(fwidth(mask)*.77,.048,.147);
      leafCoverage=smoothstep(.375-edge,.375+edge,mask);
      if(leafCoverage<.026)discard;
    }else if(mask<.375)discard;
  }
  if((kind>=18&&kind<=23)||kind==28||kind==56||kind==57){
    float grainFade=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    if(smoothstep(detailFade.x,detailFade.y,length(ray.xz))>grainFade)discard;
  }
  // In the closed forest, beyond 52 units the final mist blend is
  // exactly one. Preserve all cutout and dither coverage, but skip the
  // shadow and material work that no longer contributes to this pixel.
  if(fineTier<.5&&dist>=52.&&openness==0.&&kind!=4&&kind!=24&&kind!=27&&kind!=75){
    float humid=1.-smoothstep(1.75,12.2,p.y-eye.y);
    float lowBank=1.-smoothstep(2.7,10.2,p.y-eye.y);
    float lee=lowBank*smoothstep(-5.4,5.1,abs(p.x-eye.x)-4.8);
    float facing=max(.0,dot(dir,sun));
    vec3 fog=opaqueGroveFog(humid,lee,riverAir,facing);
    pixel=vec4(fog+vec3(.46,.365,.22)*pow(facing,18.)*(.046+.157),leafCoverage);
    return;
  }
  vec2 st=vec2(p.x+p.y*.59,p.z-p.y*.77);
  // On steep sculpted boulders, a blended vertex normal can select
  // an axis that is edge-on to the actual face. That projection streaks
  // moss horizontally. Correct the texture frame without flattening
  // the directional lighting of neighbouring rounded faces.
  vec3 dpdx=dFdx(p),dpdy=dFdy(p);
  vec3 faceNormal=cross(dpdx,dpdy);
  faceNormal*=inversesqrt(max(dot(faceNormal,faceNormal),1e-12));
  if(dot(faceNormal,N)<0.)faceNormal=-faceNormal;
  bool stoneFace=kind==1||kind==8||kind==10||kind==23||kind==26||
    kind==35||kind==36||kind==41||kind==52||kind==66||kind==72||kind==73||kind==76;
  float misaligned=stoneFace?(1.-smoothstep(.23,.86,dot(N,faceNormal))):0.;
  vec3 planar=mix(N,faceNormal,misaligned*.92);
  vec3 axes=planar*planar;
  axes=axes*axes;
  axes/=max(dot(axes,vec3(1.)),.001);
  vec4 tile=texture(grain,p.zy*.116)*axes.x+texture(grain,p.xz*.116)*axes.y+texture(grain,p.xy*.116)*axes.z;
  vec4 fine=texture(grain,p.zy*.63)*axes.x+texture(grain,p.xz*.63)*axes.y+texture(grain,p.xy*.63)*axes.z;
  float coarse=dot(axes,vec3(n(p.zy*.026),n(p.xz*.026),n(p.xy*.026)));
  float grove=smoothstep(244.,271.,p.z)*(1.-smoothstep(324.,391.,p.z));
  float rockGrove=max(grove,.56*forestMood);
  float breakup=.53*tile.r+.29*fine.r+.18*fine.g;
  float facing=max(.0,dot(dir,sun));
  float gloss=.0,wirePatina=0.;
  vec3 base,windowReflection=vec3(0.);
  float moss=0.,wetness=0.,rough=.74,layer=-1.,scan=.0,scale=.56,opacity=leafCoverage,graniteSeam=1.;
  float bladeRib=0.,bladeWet=0.,bladeAge=0.,leafDew=0.,seamShade=1.,leafTransmission=.52;
  float channel=kind==0?clamp(uv.y,0.,1.):kind==30?1.:0.;
  float strength=kind==0?.036:.071;
  vec3 warp=vec3(tile.r-.5,coarse-.5,tile.b-.5)*strength;
  vec3 warpX=dFdx(warp),warpY=dFdy(warp);
  vec2 du=dFdx(uv),dv=dFdy(uv);
  vec3 original=N;
  if(kind==0||kind==1||kind==8||kind==10||kind==2||kind==14||kind==20||kind==23||kind==26||kind==30||kind==31||kind==35||kind==36||kind==37||kind==38||kind==41||kind==42||kind==44||kind==47||kind==52||kind==66||kind==73||kind==76||kind==79){
    bool trunk=kind==2||kind==14||kind==31||kind==37||kind==38||kind==42||kind==44||kind==47||kind==79;
    bool trail=kind==0;
    float shoulder=(trail&&p.z>545.)?smoothstep(3.0,6.10,-uv.x)*smoothstep(546.,553.,p.z):0.;
    bool summit=kind==10||kind==23||kind==66||trail&&p.z>541.;
    float rockTongue=smoothstep(541.4,549.4,p.z+(tile.r-.5)*2.3)
      *(1.-smoothstep(2.74,5.92,abs(uv.x)+(coarse-.5)*1.27));
    if(trail)rockTongue*=1.-.94*shoulder;
    float rise=trail?smoothstep(${425}.0,443.,p.z)*(1.-smoothstep(538.,${548}.0,p.z)):0.;
    float forestTread=trail?treadAmount(p.z):0.;
    float offset=trail?treadOffset(uv.x,p.z):0.;
    float worn=abs(uv.x-offset)+(.52-.11*rise)*(tile.r-.5)+.87*(coarse-.5);
    float wear=trail?1.-smoothstep(mix(.72-.18*forestTread,.40,rise),mix(1.54-.14*forestTread,.94,rise),worn):0.;
    if(trail&&p.z>212.&&p.z<225.&&uv.x>0.){
      float spur=smoothstep(212.,215.,p.z)*(1.-smoothstep(222.,225.,p.z));
      wear=max(wear,spur*(1.-smoothstep(.24,.69,abs(uv.x-(p.z-213.)*.78))));
    }
    if(trunk){
      layer=2.;scan=.89;scale=.79;
      bool alongWood=kind==14||kind==31||kind==37||kind==42||kind==44||kind==79;
      vec2 trunkUV=alongWood?vec2(uv.x*.53,uv.y*.079):vec2((p.x+p.z*.65)*.43,p.y*.043);
      float fibre=alongWood?n(vec2(uv.x*1.93,uv.y*.055)+.034*tile.r)
        :mix(n(p.zy*vec2(.88,.059)+.028*tile.r),n(p.xy*vec2(.88,.059)+.031*tile.r),N.z*N.z);
      float split=n(trunkUV*vec2(3.8,1.6)+.019*tile.r);
      float ageRidges=n(trunkUV*vec2(2.29,.76)+.038*tile.b);
      float strips=smoothstep(.44,.57,ageRidges)*smoothstep(.26,.56,tile.r);
      float bark=.47*fibre+.32*split+.21*breakup-.16*strips;
      base=mix(vec3(.053,.035,.023),vec3(.61,.464,.35),smoothstep(.18,.78,bark));
      float root=kind==31?.085:kind==14?.113+.114*garden:.28*exp(-uv.y*.65);
      moss=smoothstep(.621,.76,.71*coarse+.29*tile.r+.30*N.y+root+.10*garden);
      if(kind==31)moss*=.48+.29*smoothstep(.43,.68,tile.r);
      if(kind==14)moss*=.58+.42*smoothstep(.15,.67,N.y+.30*coarse);
      if(kind==37){
        float silver=smoothstep(.28,.70,.57*fibre+.43*split);
        base=mix(vec3(.161,.141,.100),vec3(.593,.575,.514),silver);
        moss*=.23;
        if(p.z>557.&&p.z<564.5&&p.x<-6.){
          // Silvered high grain catches the open sky between the deep
          // twists where bark split from the weathered leader.
          float weather=n(vec2(uv.x*5.7+.095*sin(uv.y*11.),p.y*.093));
          float peel=smoothstep(.33,.76,.57*weather+.29*fibre+.14*fine.r);
          vec3 exposed=mix(vec3(.233,.191,.143),vec3(.608,.535,.421),peel);
          base=mix(base,exposed,.57);
        }
        scan=.78;
      }
      if(kind==38){
        float seams=smoothstep(.43,.69,.47*strips+.53*fibre);
        base*=.64+.27*seams;
        base=mix(base,vec3(.276,.185,.101),.32*seams*(1.-moss));
        moss*=.63+.34*smoothstep(.42,.72,.73*tile.r+.27*breakup);
        scale=.69;
      }
      if(kind==79){
        // Torsion across older hardwood makes distinct lighter bark plates.
        // Mineral-grey lichen sits near occluded crevices, not brushed on top.
        vec2 worn=trunkUV*vec2(1.47,.575)+vec2(p.z*.086+p.x*.23,.029);
        float plates=smoothstep(.38,.72,.66*n(worn)+.34*fine.r);
        float cheek=smoothstep(.58,.82,.54*fine.g+.30*tile.b+.16*coarse);
        float furrow=smoothstep(.49,.76,n(vec2(worn.x*1.85+.045*tile.r,worn.y*.75)));
        float collar=smoothstep(.44,.78,.43*plates+.36*ageRidges+.21*tile.b);
        vec3 silver=mix(vec3(.231,.195,.153),vec3(.582,.536,.445),.71*plates+.29*cheek);
        vec3 lichens=vec3(.356,.424,.341)*(.87+.23*fine.g);
        base=mix(silver,lichens,cheek*(.21+.39*collar))*(1.-furrow*.25);
        moss=smoothstep(.52,.765,.52*coarse+.25*tile.g+.12*ageRidges+.17*max(N.y,0.)
          +.12*exp(-uv.y*4.1));
      }
      if(kind==42){
        float splitRun=smoothstep(.48,.74,.64*split+.36*ageRidges);
        base*=.76+.25*splitRun;
        base=mix(base,vec3(.228,.142,.073),splitRun*.26);
        moss*=.40+.29*smoothstep(.30,.82,N.y);
        scan=.83;
      }
      if(kind==44){
        float slit=n(vec2((p.x*.81+p.z*.57)*2.04,p.y*.091)+.058*tile.r);
        float oldWood=smoothstep(.32,.72,.54*slit+.35*fibre+.11*breakup);
        base=mix(vec3(.061,.045,.036),vec3(.332,.245,.171),oldWood);
        moss*=smoothstep(.21,.68,N.y+.28*coarse)*.61;
        scan=.62;scale=1.36;
      }
      if(kind==47){
        float darkFibre=n(vec2((p.x-p.z*.447)*1.9,p.y*.064)+.042*sin(p.y*.82)+.051*tile.r);
        float checks=smoothstep(.41,.68,.51*darkFibre+.32*fibre+.17*split);
        base=mix(vec3(.061,.046,.029),vec3(.326,.247,.177),checks);
        moss*=.66+.31*smoothstep(.23,.76,N.y+.38*coarse);
        scale=1.48;scan=.62;
      }
      if(kind==14||kind==31){
        float nearbyRoot=rootFinishWeight(p.z,dist);
        if(nearbyRoot>.015){
          vec4 rootAccent=mossRootAccent(uv,tile,fine,N.y);
          base*=mix(vec3(1.),rootAccent.xyz,nearbyRoot*.56);
          moss=mix(moss,max(moss,rootAccent.a*.62),.59*nearbyRoot);
        }
      }
      moss*=1.-rockGrove*.22;
      gloss=.15-.09*moss;
      wetness=(kind==31?.39:kind==38?.43:kind==42?.42:kind==44?.61:kind==79?.39:.23)*(1.-moss);
      N=normalize(N+vec3((split-.5)*.43,(coarse-.5)*.08,(ageRidges-.5)*.46));
    }else if(summit){
      // Summit slab, not a flat pale tint: slightly darker mica bands,
      // wet fissures across weathered granite and occasional pale quartz.
      layer=0.;scan=.69;scale=1.06;
      vec2 cut=vec2(p.x*.87+p.z*.49,p.z*.87-p.x*.49);
      float stria=n(cut*vec2(.245,.037)+tile.r*.049);
      float quartz=fine.g;
      float vein=n(st*.091+tile.r*.064+fine.r*.023);
      base=mix(vec3(.203,.175,.168),vec3(.655,.591,.548),.28*stria+.43*breakup+.29*quartz);
      base*=.55+.53*smoothstep(.30,.58,stria)+.16*smoothstep(.41,.54,vein);
      moss=smoothstep(.66,.77,.67*coarse+.31*breakup)*(.70+.30*(1.-smoothstep(.36,.88,N.y)));
      vec2 ridge=cut*vec2(.196,.217);
      float fault=n(ridge*.77+tile.b*.10)+.36*n(ridge*3.84);
      float fracture=(1.-smoothstep(.015,.061,abs(fault-.685)))*smoothstep(.34,.65,coarse);
      float mica=smoothstep(.63,.91,fine.b)*(.40+.60*fine.g);
      float quartzEdge=(1.-smoothstep(.021,.068,abs(vein-.545)))*smoothstep(.44,.69,breakup);
      base=mix(base,vec3(.16,.17,.16),fracture*.62);
      float crystals=smoothstep(.64,.785,n(cut*2.78+.105*fine.g))*mica;
      float edgeChalk=smoothstep(.28,.83,abs(N.z))*(.33+.67*stria);
      base=mix(base,vec3(.828,.805,.747),quartzEdge*.31+mica*.15+crystals*.09);
      base=mix(base,vec3(.417,.403,.390),edgeChalk*.12);
      if(kind==66){
        float oxide=.57*n(cut*vec2(.091,.14)+.049*coarse)+.43*stria;
        base=mix(base*.83,vec3(.452,.369,.373),smoothstep(.41,.70,oxide)*.51);
        if(p.z<32.){
          // The river bench is cool feldspar and charcoal. Weathered
          // water routes follow the rough faces, not a single pink dome.
          float shell=smoothstep(.32,.79,.54*mica+.46*stria);
          float joint=smoothstep(.14,.71,1.-N.y)*smoothstep(.39,.73,oxide+.12*fracture);
          vec3 slate=mix(vec3(.281,.276,.310),vec3(.554,.551,.557),shell);
          base=mix(base,slate,.67-.22*moss);
          base*=1.-.25*joint;
          wetness=max(wetness,.46*joint);
        }
        moss*=.22+.57*(1.-smoothstep(.37,.81,N.y));
        wetness=max(wetness,.16+.42*fracture);
      }
      gloss=.11+.16*mica;
      wetness=max(wetness,fracture*.19);
      if((kind==10||kind==66)&&p.z>544.){
        // Freshly dried feldspar is warmer than damp grey mica. A thin
        // remaining film catches the sky only in the shallow channels.
        float chisel=n(cut*vec2(.091,.39)+vec2(.13*coarse,.025*breakup));
        float basin=smoothstep(.49,.78,.63*chisel+.37*stria);
        float stoneFold=smoothstep(.21,.68,N.y+.38*stria);
        float rainFilm=clamp(.73*fracture+.37*basin*stoneFold,0.,1.);
        float proximity=1.-smoothstep(10.,24.,dist);
        float contrastingGrain=(quartzEdge*.24+mica*.13+crystals*.11)*proximity;
        vec3 dried=base*vec3(.99,.904,.917);
        vec3 settled=dried*vec3(.72,.755,.795);
        base=mix(mix(dried,settled,rainFilm*.61),vec3(.713,.654,.623),contrastingGrain);
        wetness=max(wetness,rainFilm*.69);
        rough=mix(.81,.35,rainFilm);
        gloss+=rainFilm*.20;
        if(proximity>.001){
          float crust,whiteGrain;
          base=summitStoneBed(base,cut,original,fine,breakup,rainFilm,stria,p.z,dist,crust,whiteGrain);
          base=mix(base,vec3(.307,.363,.252),crust*.67);
          rough=min(.87,rough+.10*crust+.036*whiteGrain);
          gloss+=.065*whiteGrain*(.45+.55*rainFilm);
        }
      }
      if(trail){
        vec3 grit=mix(vec3(.114,.102,.078),vec3(.467,.409,.302),breakup);
        vec3 leafSoil=mix(grit,vec3(.179,.244,.102),coarse*.32*smoothstep(.91,3.2,abs(uv.x)));
        base=mix(leafSoil,base,rockTongue);
        moss*=rockTongue;
        gloss*=rockTongue;
        wetness*=rockTongue;
        layer=mix(1.,0.,step(.49,rockTongue));
        scan*=.22+.53*rockTongue;
      }

    }else{
      vec3 granite=mix(vec3(.095,.106,.11),vec3(.5,.498,.463),smoothstep(.14,.88,breakup));
      layer=(kind==26||kind==20||kind==8||kind==30||kind==35||kind==36||kind==41||kind==52||kind==73||kind==76)?0.:1.;
      scan=kind==26?.82:kind==8?.67:.79;scale=kind==8?.99:kind==30?1.87:kind==52?2.4:.56;
      if(kind==26||kind==30)granite=mix(vec3(.131,.171,.175),vec3(.71,.675,.594),smoothstep(.09,.83,breakup));
      if(kind==52){
        // Small submerged quartz and iron-stained faces. The mineral tone
        // follows the actual pebbles, not a printed gravel bed.
        float mineral=n(vec2(uv.x*.23,p.x*.47+p.z*.37));
        float brightness=smoothstep(.21,.81,.55*fine.b+.45*coarse);
        vec3 quartz=mix(vec3(.31,.329,.31),vec3(.81,.769,.657),brightness);
        vec3 oxide=mix(vec3(.29,.224,.152),vec3(.59,.419,.253),brightness);
        granite=mix(oxide,quartz,smoothstep(.32,.69,mineral));
        scan=.31;rough=.71;
      }
      if(kind==35)granite=mix(vec3(.171,.153,.125),vec3(.62,.551,.447),smoothstep(.16,.87,breakup));
      if(kind==41){
        granite=mix(vec3(.074,.101,.107),vec3(.460,.457,.399),smoothstep(.13,.9,breakup));
        granite*=.74+.28*smoothstep(.33,.77,fine.r);
        scan=.82;scale=.79;
      }
      if(kind==36||kind==73){
        float stratum=n(vec2(p.x*.127+p.z*.21,p.y*.93-p.z*.071)+vec2(.046*tile.r,.028*fine.g));
        float cleft=smoothstep(.54,.76,stratum);
        float mica=smoothstep(.53,.74,fine.b);
        granite=mix(vec3(.093,.126,.136),vec3(.487,.478,.414),.31*breakup+.59*cleft+.10*mica);
        granite*=.73+.33*smoothstep(.38,.56,coarse);
        scan=.77;scale=.93;
      }
      if(kind==76){
        // Ford granite is irregularly chipped; never draw a regular
        // horizontal joint at repeated world-space Y bands.
        float sheet=n(vec2(p.x*.37+p.z*.47,p.y*.69-p.z*.15)+vec2(.043*tile.r,.021*fine.g));
        float flake=smoothstep(.32,.75,.50*sheet+.50*breakup);
        float salts=smoothstep(.60,.89,.74*tile.b+.26*fine.r);
        vec3 g=mix(vec3(.128,.154,.146),vec3(.438,.449,.386),flake);
        granite=mix(g,vec3(.538,.531,.46),salts*.26);
        scale=.76;scan=.66;
      }
      if(trail){
        vec3 soil=mix(vec3(.128,.084,.06),vec3(.57,.405,.265),smoothstep(.18,.83,breakup));
        base=mix(granite*.84,soil,.72);
        layer=(wear>.3)?3.:4.;scan=wear>.3?.85:.76;scale=wear>.3?.83:.68;
        float cliff=gorgeGranite(p,uv.x,N);
        if(cliff>.04){
          float pulse=p.y*1.96+p.z*.08+.25*sin(p.z*1.71+p.x*.93);
          float split=(1.-smoothstep(.023,.142,abs(fract(pulse)-.315)))*(.32+.68*coarse);
          vec3 g=mix(vec3(.102,.148,.149),vec3(.421,.416,.353),.58*tile.r+.42*fine.g);
          base=mix(base,g*(1.-.26*split),cliff);
          float cliffRock=cliff+.15*(coarse-.5)+.13*(tile.b-.5);
          layer=cliffRock>.42?0.:1.;scale=.82;scan=.76;
          // Neither scanned material should draw a hard contour where
          // it ends. Unify the transition with the world-space glaze.
          graniteSeam=1.-(1.-smoothstep(.018,.244,abs(cliffRock-.42)))
            *smoothstep(.08,.34,cliff)*.88;
          wetness=max(wetness,.38*cliff+.21*cliff*split);
        }
        if(forestTread>.002){
          float edge=1.-smoothstep(.64,1.65,abs(uv.x-offset));
          float ditch=smoothstep(.11,.46,abs(uv.x-offset))*(1.-smoothstep(.54,1.1,abs(uv.x-offset)));
          float soilNoise=n(p.xz*vec2(.611,.35)+vec2(.034,coarse*.24));
          float rainTrack=(1.-smoothstep(.051,.159,abs(soilNoise-.50)))*ditch*(.36+.64*coarse);
          float scar= .12+.44*smoothstep(.42,.78,.61*tile.r+.39*fine.g);
          vec3 mineral=mix(vec3(.305,.230,.178),vec3(.55,.463,.324),scar);
          vec3 humus=mix(vec3(.13,.113,.077),vec3(.292,.301,.193),scar);
          float damp=smoothstep(.23,.73,.54*tile.b+.46*soilNoise+.28*rainTrack);
          vec3 floorTint=mix(mineral,humus,damp*.86);
          base=mix(base,floorTint,forestTread*edge*(.43+.49*wear));
          wetness=max(wetness,forestTread*edge*rainTrack*.48);
          gloss+=rainTrack*.154*forestTread;
        }
        if(rise>.0){
          float erosion=.48*n(vec2(p.x*.42,p.z*.16)+fine.g*.059)+.35*fine.r+.17*coarse;
          float rut=(.73+.46*smoothstep(.24,.75,erosion))*rise*wear;
          float channel=n(vec2(p.x*.55+p.z*.142,p.z*.043+.076*tile.g));
          float rill=(1.-smoothstep(.013,.069,abs(channel-.489)))
            *smoothstep(.40,.69,.57*coarse+.43*fine.r);
          vec3 wetClay=mix(vec3(.423,.339,.259),vec3(.19,.137,.105),rill*.78);
          base=mix(base,wetClay*(.65+.67*erosion),rut*.785);
          wetness=max(wetness,rise*rill*.51);
          scan*=1.-.24*rise*wear;
        }
      }else base=granite;
      float cover=.39*tile.r+.37*coarse+.24*fine.r+.17*N.y+.055*garden;
      if(kind==8)cover-=.22;
      if(kind==20||kind==30)cover-=.19;
      if(kind==52)cover-=.34;
      if(kind==26)cover-=.079;
      if(kind==36)cover+=.08*uv.y-.077;
      if(kind==76){
        float rain=n(vec2(p.x*.22+p.z*.35,p.y*.057)+vec2(.15,.09));
        float damp=smoothstep(.33,.73,.63*rain+.37*coarse);
        float organic=.22*damp+.18*smoothstep(.23,.91,N.y);
        base=mix(base,base*vec3(.79,.88,.82),damp*.36);
        cover+=organic-.17*smoothstep(.61,.94,uv.y);
        wetness=max(wetness,damp*.42+.18*(1.-uv.y));
      }
      if(kind==73){
        // Exposed Yakushima granite is split by a few broken, inclined
        // fractures. Avoid repeated horizontal levels like laid masonry.
        vec2 face=vec2(.31*p.x+.461*p.z,.47*p.y-.11*p.z+.13*p.x);
        float shear=n(face*vec2(.42,.38)+vec2(.2,1.07));
        float wash=n(vec2(face.x*.73+.17*shear,face.y*.30+.074*coarse));
        float shearEdge=n(face*vec2(1.28,.72)+vec2(.25*shear,.14*tile.g));
        float across=n(vec2(face.x*.93-face.y*.31,face.y*.55+.54*shear+.09*tile.r));
        float fracture=(1.-smoothstep(.019,.106,abs(shearEdge-.523)))
          *smoothstep(.39,.74,across)*smoothstep(.35,.65,shear);
        float seam=(1.-smoothstep(.022,.093,abs(across-.469)))
          *smoothstep(.33,.81,shearEdge)*smoothstep(.42,.71,wash);
        float rain=smoothstep(.35,.76,.69*wash+.22*across+.09*coarse);
        float facets=smoothstep(.18,.81,.57*shear+.31*shearEdge+.12*tile.b);
        vec3 inland=mix(vec3(.122,.154,.159),vec3(.484,.438,.370),facets);
        vec3 salt=mix(vec3(.393,.377,.335),vec3(.572,.556,.492),fine.g);
        base=mix(base,inland,.67);
        base=mix(base,salt,.27*smoothstep(.48,.83,across)*(1.-.63*rain));
        base=mix(base,base*vec3(.60,.71,.71),rain*.38);
        base*=1.-.32*fracture-.24*seam;
        cover+=.22*rain+.24*fracture+.14*seam+.26*smoothstep(.13,.80,N.y)-.285;
        wetness=max(wetness,.38*rain+.22*seam);
        rough=mix(rough,.53,.48*rain);
        scan=.62;
      }
      moss=smoothstep(.55,.677,cover)*(1.-wear);
      if((kind==0||kind==36||kind==73)&&p.z>20.&&p.z<47.){
        // On tall slabs, coherent growth follows damp cracks instead of
        // covering the whole face with equally bright moss speckles.
        float escarpment=kind==0?smoothstep(7.28,9.30,-uv.x):1.;
        float slope=(1.-smoothstep(.38,.86,N.y))*escarpment*
          smoothstep(20.,25.,p.z)*(1.-smoothstep(43.,47.,p.z));
        if(slope>.02){
          vec2 exposed=vec2(.641*p.x+.445*p.z,p.y*.53+.18*p.z);
          float slot=n(exposed*vec2(.51,.245)+vec2(.056,.591));
          float weather=n(exposed*vec2(1.940,.66)+vec2(.351,slot*.17));
          float sponge=smoothstep(.39,.78,.54*slot+.34*weather+.12*tile.b);
          float seep=smoothstep(.42,.74,.78*slot+.22*coarse);
          float green=(.20+.55*sponge)*seep;
          moss=mix(moss,green,slope*.64);
          base=mix(base,base*vec3(.74,.81,.77),slope*seep*.32);
        }
      }
      if(kind==41)moss=max(moss*.35,smoothstep(.225,.759,uv.y+(fine.r-.50)*.26)*.95);
      float byCreek=(1.-smoothstep(89.,111.,p.z))+.7*(smoothstep(123.,130.,p.z)*(1.-smoothstep(138.,146.,p.z)));
      wetness=max(wetness,clamp((.16+.84*byCreek)*smoothstep(.31,.64,tile.b+.17*(1.-original.y)),0.,1.)*(1.-moss));
      if(shoulder>.0){
        // Forest soil/cliff transition on the outside of the exposed shelf.
        float profile=smoothstep(.22,.7,.42*coarse+.24*tile.r+.34*fine.r);
        layer=1.;scale=.64;scan=.56;
        moss=max(moss,shoulder*(.33+profile*.55));
        base=mix(base,vec3(.143,.206,.102),shoulder*.48);
        wetness*=.68;
      }
      if(kind==26||kind==30||kind==52)wetness=max(wetness,(kind==30?.94:kind==52?.52:.57)*(1.-moss));
      wetness=max(wetness,rockGrove*(trail?.36:.29)*smoothstep(.23,.74,tile.b+.17*(1.-original.y))*(1.-moss));
      if(kind==36||kind==73)wetness=max(wetness,(.24+.68*(1.-uv.y))*(1.-moss));
      if(kind==41)wetness=max(wetness,(.20+.61*uv.y)*(1.-moss*.82));
      gloss+=(trail?.11:(kind==20||kind==26)?.42:.37)*(1.-moss);
      moss*=1.-channel*.81;
      wetness=max(wetness,channel*.77);
    }
    vec3 green=mix(vec3(.025,.091,.044),vec3(.51,.578,.201),
      smoothstep(.28,.88,.45*tile.r+.32*fine.r+.23*fine.g));
    vec3 wetMoss=mix(vec3(.023,.099,.063),vec3(.243,.493,.191),
      smoothstep(.24,.77,.44*tile.r+.43*fine.r+.13*fine.g));
    green=mix(green,wetMoss,rockGrove*.86);
    base=mix(base,green,moss)*(.82+.36*fine.b);
    if(dist<13.&&materialMix<.9){
      float pores=smoothstep(.42,.74,fine.b*.8+.2*fine.g);
      base*=mix(1.,.87+.28*pores,(1.-smoothstep(6.,13.,dist))*(trunk?.24:.76));
    }
    N=normalize(N+(fine.rgb-.5)*vec3(.36,.21,.39)*(1.-.59*materialMix)+(tile.rgb-.5)*.17);
  } else if(kind==33){
    // Small shadow notches between broadleaf clusters; near canopy isn't
    // painted onto the distant mountains and doesn't use flat billboards.
    float leaves=.46*n(p.xz*2.8)+.34*n(p.zy*3.37)+.20*n(p.xy*6.4);
    float cavity=smoothstep(.19,.62,leaves);
    base=mix(vec3(.036,.107,.055),vec3(.293,.428,.153),cavity*.79+.21*coarse);
    base=mix(base,vec3(.368,.426,.146),smoothstep(.55,.76,tile.r)*.34);
    float foliageTrace=.58*n(p.xz*vec2(6.1,7.6))+.42*n(p.xy*8.7);
    base*=mix(.63,1.06,smoothstep(-.50,.83,N.y))*(.79+.35*smoothstep(.33,.71,foliageTrace));
    N=normalize(N+vec3(fine.r-.5,leaves-.48,fine.g-.5)*.48);
    gloss=.035+.056*cavity;
  } else if(kind==18||kind==28||kind==43||kind==45||kind==69){
    float tiny=smoothstep(.18,.82,.45*tile.r+.33*fine.b+.22*fine.g);
    base=mix(vec3(.063,.132,.044),vec3(.41,.548,.152),tiny);
    base=mix(base,vec3(.296,.37,.087),.18*smoothstep(.39,.73,coarse));
    vec3 damp=mix(vec3(.036,.153,.088),vec3(.302,.517,.212),tiny);
    base=mix(base,damp,max(rockGrove*.78,kind==45?.88:0.));
    base*=.93+.14*fine.g;
    if(N.y<.28)base*=.72+.2*tile.r;
    gloss=.038+.065*tiny;
    if(kind==28){
      // Fibres lie on a larger colony, not opaque silhouettes of fern
      // leaves. Their olive tips subtly match the moss body behind them.
      float edge=smoothstep(.19,.96,uv.y);
      float small=smoothstep(.32,.79,.59*fine.g+.41*tile.b);
      vec3 felt=mix(vec3(.109,.202,.087),vec3(.385,.464,.192),small);
      base=mix(base,felt,.51+.21*edge)*(1.01+.12*edge);
      gloss=.031+.048*edge;rough=.82;wetness=.31;
    }
    if(kind==43)base*=mix(vec3(.79,.92,.67),vec3(.99,1.07,.96),smoothstep(.26,.81,uv.x));
    if(kind==69){
      base=mix(vec3(.074,.141,.066),vec3(.276,.379,.124),tiny)*
        (.76+.22*smoothstep(.32,.81,uv.x));
      wetness=.33;rough=.87;gloss=.035;
    }
  } else if(kind==50){
    if(dot(N,dir)>0.)N=-N;
    vec2 cell=floor(uv*2.);
    vec2 across=clamp((fract(uv*2.)*384.-8.5)/367.,0.,1.);
    vec3 mapped=leafInk>.001?texture(leafAtlas,uv).rgb:vec3(.37,.54,.49);
    mapped=mix(vec3(.37,.54,.49),mapped,leafInk);
    float breadth=1.-abs(across.x-.5)*2.;
    float mainRib=(1.-smoothstep(.012,.082,abs(across.x-.5)))*(1.-across.y*.68);
    bladeRib=clamp(.75*mainRib+.45*smoothstep(.46,.77,mapped.r),0.,1.);
    bladeAge=clamp(lightness*.83,0.,1.);
    float a=clamp(mapped.b*.82+bladeAge*.34+fine.b*.14-.15,0.,1.);
    vec3 shaded=mix(vec3(.089,.217,.103),vec3(.299,.511,.190),a);
    vec3 fresh=mix(vec3(.106,.279,.093),vec3(.449,.572,.158),a);
    shaded=mix(shaded,fresh,smoothstep(.5,1.,cell.y)*(.39+.49*cell.x));
    if(cell.x>.5&&cell.y<.5)shaded=mix(shaded,vec3(.182,.392,.133),.27*a);
    float rim=smoothstep(.78,.995,1.-breadth)*smoothstep(.48,.87,mapped.b);
    base=shaded*(.82+.26*mapped.b);
    float seam=smoothstep(.39,.65,mapped.r)*leafInk;
    base*=.87+.26*smoothstep(.38,.62,mapped.b);
    vec3 dryRib=vec3(.393,.538,.196);
    base=mix(base,dryRib,max(.28*bladeRib,.47*seam));
    base=mix(base,base*vec3(1.19,.99,.57),rim*.47);
    rough=clamp(mapped.g+.086*fine.b,.22,.79);
    bladeWet=(1.-smoothstep(.28,.57,mapped.g))*(1.-.42*bladeRib);
    wetness=.28*bladeWet+.16;
    gloss=.08+.088*bladeWet;
    float understoryShade=groveShadeLeaf(p.z,dist,bladeAge);
    base*=mix(vec3(1.),vec3(.64,.83,.94),understoryShade*(.77+.23*mapped.b));
    rough=mix(rough,.52,.38*understoryShade);
    gloss*=1.-.22*understoryShade;
    if(dist<9.&&leafInk>.05){
      // A true UV-space bump, on top of the curved, triangulated lamina.
      // Long-range leaves keep the Blender silhouette without extra taps.
      float h=mapped.r;
      float dxLeaf=texture(leafAtlas,uv+vec2(1./768.,0.)).r-h;
      float dyLeaf=texture(leafAtlas,uv+vec2(0.,1./768.)).r-h;
      vec3 T=dpdx*dv.y-dpdy*du.y,B=dpdy*du.x-dpdx*dv.x;
      float signUV=sign(du.x*dv.y-dv.x*du.y);
      vec3 t=T*signUV*inversesqrt(max(1e-12,dot(T,T)));
      vec3 b=B*signUV*inversesqrt(max(1e-12,dot(B,B)));
      float detail=(1.-smoothstep(2.8,9.,dist))*leafInk;
      N=normalize(N-(t*dxLeaf+b*dyLeaf)*detail*1.30);
    }
  } else if(kind==54||kind==58){
    if(dot(N,dir)>0.)N=-N;
    float rib=1.-smoothstep(.014,.052,abs(uv.x-.5));
    float vein=1.-smoothstep(.022,.19,abs(fract(uv.y*10. + abs(uv.x-.5)*2.4)-.5));
    float age=clamp(.61*lightness+.23*tile.g+.16*fine.b,0.,1.);
    vec3 shade=mix(vec3(.055,.159,.081),mix(vec3(.269,.405,.179),vec3(.374,.518,.177),
                   smoothstep(.37,.72,coarse)),smoothstep(.40,.85,age));
    base=shade*(.87+.13*uv.y)+vec3(.041,.062,.013)*vein;
    base=mix(base,vec3(.363,.477,.148),rib*.63);
    if(kind==58){
      float serration=smoothstep(.30,.50,abs(uv.x-.5))*
        smoothstep(.52,.79,fine.b)*smoothstep(.14,.62,uv.y);
      base=mix(base*vec3(1.04,1.09,.81),vec3(.331,.465,.111),serration*.31);
    }
    gloss=.169;rough=(kind==58?.29:.33)+.19*breakup;wetness=.52;
    if(cuticleMix>.002&&dist<26.){
      vec2 leafUV=(vec2(kind==58?260.:4.,4.)+clamp(uv,0.,1.)*248.)/vec2(512.,256.);
      vec4 cuticle=texture(cuticleMap,leafUV);
      float degree=cuticleMix*(1.-smoothstep(16.,26.,dist));
      float cells=smoothstep(.35,.77,cuticle.b+.12*fine.r);
      float branch=smoothstep(.593,.821,cuticle.r);
      float soft=smoothstep(.28,.67,cuticle.b);
      vec3 tissue=mix(vec3(.044,.146,.066),vec3(.325,.436,.119),soft*.79+.19*age);
      tissue=mix(tissue,mix(vec3(.235,.346,.141),vec3(.427,.497,.174),age),branch*.41);
      tissue*=.836+.246*cells;
      base=mix(base,tissue,degree*.88);
      float oily=1.-smoothstep(.29,.52,cuticle.g);
      rough=mix(rough,cuticle.g+(underside?.155:.015),degree*.88);
      wetness=mix(wetness,.18+.52*oily,degree*(underside?.60:.95));
      gloss=mix(gloss,.093+.22*oily,degree*(underside?.46:.94));
      bladeAge=mix(age,soft,degree*.72);
      bladeRib=max(branch,rib*.65);
      leafTransmission=mix(leafTransmission,1.-cuticle.a,degree);
      if(dist<7.2&&fineTier>.5){
        float dxLeaf=texture(cuticleMap,leafUV+vec2(1./512.,0.)).r-cuticle.r;
        float dyLeaf=texture(cuticleMap,leafUV+vec2(0.,1./256.)).r-cuticle.r;
        vec3 T=dpdx*dv.y-dpdy*du.y,B=dpdy*du.x-dpdx*dv.x;
        float signUV=sign(du.x*dv.y-dv.x*du.y);
        vec3 t=T*signUV*inversesqrt(max(1e-12,dot(T,T))),b=B*signUV*inversesqrt(max(1e-12,dot(B,B)));
        float footprint=max(length(du),length(dv));
        float surfaceReliefScale=mix(.38,1.05,1.-smoothstep(.012,.049,footprint));
        N=normalize(N-(t*dxLeaf+b*dyLeaf)*degree*surfaceReliefScale*(1.-smoothstep(3.,7.2,dist)));
      }
    }
    // Glassy film traces short runs along the blade, not white painted
    // dots. When the real highlight is hidden there is no apparent glow.
    if(fineTier>.5&&dist<4.3&&!underside){
      float strands=1.-smoothstep(.025,.091,abs(fract(uv.x*12.4+.26*uv.y)-.5));
      float cluster=smoothstep(.69,.83,n(vec2(uv.y*4.7+.19*fine.r,uv.x*3.6+.49)));
      leafDew=strands*cluster*(1.-smoothstep(1.2,4.3,dist))*(1.-.55*vein)*(1.-rib);
    }
  } else if(kind==74){
    if(dot(dir,N)>0.)N=-N;
    float blade=smoothstep(.10,.83,uv.y);
    float rib=(1.-smoothstep(.03,.22,abs(uv.x-.51)))*blade;
    vec3 low=mix(vec3(.039,.127,.083),vec3(.134,.311,.110),breakup);
    vec3 tip=mix(vec3(.134,.260,.095),vec3(.487,.542,.177),.58*coarse+.42*fine.r);
    base=mix(low,tip,blade*.69)*(1.+rib*.18)*(.63+.37*lightness);
    wetness=.44+.27*blade;rough=.66-.27*rib;gloss=.08+.15*blade;
  } else if(kind==51){
    float stalk=.39*coarse+.36*fine.r+.25*tile.b;
    base=mix(vec3(.059,.068,.036),vec3(.282,.244,.093),smoothstep(.27,.77,stalk));
    gloss=.07;wetness=.19;rough=.79;
  } else if(leaf){
    if(dot(N,dir)>0.)N=-N;
    float variation=.52*tile.r+.3*fine.g+.18*uv.y;
    base=mix(vec3(.052,.146,.058),vec3(.44,.65,.184),variation);
    if(kind==40){
      float lower=.38+.62*smoothstep(.04,.85,uv.y);
      base=mix(vec3(.029,.133,.057),vec3(.394,.552,.208),variation)*(.84+.16*lower);
    }else if(kind==13){
      // Separate muted established foliage from a handful of young leaves.
      // Avoid the alternating neon ribbons that made cards look like cloth.
      float flush=smoothstep(.37,.79,.49*tile.r+.29*fine.b+.22*coarse);
      vec3 old=mix(vec3(.037,.127,.061),vec3(.204,.361,.137),flush);
      vec3 young=mix(vec3(.092,.225,.084),vec3(.421,.508,.173),flush);
      base=mix(old,young,smoothstep(.47,.81,coarse)*smoothstep(.15,.73,uv.y));
    }else if(kind==5){
      // A mature fern has a more subdued leathery green and an
      // irregular midrib, not repeated bright bars along the card.
      float bud=smoothstep(.33,.78,.41*tile.r+.33*fine.r+.26*coarse);
      base=mix(vec3(.042,.135,.065),vec3(.282,.434,.154),bud);
      float rachis=(1.-smoothstep(.015,.049,abs(uv.x-.5)))*(1.-.62*uv.y);
      base=mix(base,vec3(.204,.281,.096),rachis*.44);
      float tissue=smoothstep(.55,.93,fernOptics);
      base*=mix(vec3(.79,.89,.79),vec3(1.17,1.13,1.06),tissue)*(.93+.13*fine.g);
    }else if(kind==6||kind==25)base*=vec3(.73,.81,.88);
    else if(kind==19){
      float rib=(1.-smoothstep(.0,.096,abs(uv.x-.48)))*(1.-smoothstep(.15,1.,uv.y));
      base*=vec3(.83,.92,.78)*(.76+.24*tile.r+.23*fine.r+.19*rib);
    }
    else if(kind==49){
      float rib=(1.-smoothstep(.0,.063,abs(uv.x-.5)))*(1.-smoothstep(.37,1.,uv.y));
      float side=smoothstep(.05,.52,abs(uv.x-.5));
      base=mix(vec3(.041,.151,.063),vec3(.199,.513,.181),variation*.94)*(.99-.22*side);
      base=mix(base,vec3(.255,.401,.184),rib*.37);
    }else base*=.88+.24*cos(uv.y*53.+sin(uv.x*11.));
    base=mix(base,base*vec3(.78,.95,.93),rockGrove*.66);
    gloss=.085+rockGrove*.066*smoothstep(.48,.73,fine.b);
    if((kind==6||kind==25||kind==40)&&dist<38.){
      float tide=(1.-smoothstep(15.,38.,dist));
      float age=smoothstep(.16,.88,.43*tile.r+.23*coarse+.34*lightness);
      float damp=smoothstep(.22,.81,.60*fine.r+.40*tile.b);
      vec3 skin=treeLeafTissue(uv.y,age,damp,underside);
      vec3 pigment=canopyFinish(kind,skin.x,damp,underside);
      base=mix(base,base*pigment,tide*.83);
      if(kind==6){
        float cut=(1.-smoothstep(7.,22.,dist))*smoothstep(.24,.74,1.-crownOptics);
        base=mix(base,base*vec3(.74,.89,.78),cut*.44);
      }
      gloss=mix(gloss,skin.z,tide);
      if(kind==6)gloss*=1.-.37*(1.-smoothstep(7.,22.,dist))*smoothstep(.24,.74,1.-crownOptics);
      wetness=mix(wetness,.17+.31*damp,tide*.56);
      rough=mix(rough,skin.y,tide);
      bladeAge=skin.x*tide;
    }
  } else if(kind==27){
    float fray=texture(grain,vec2(uv.x*1.3+uv.y*.27,uv.y*1.4-time*.38)).r;
    opacity=(1.-smoothstep(.31,1.,abs(uv.x)))*smoothstep(.28,.58,fray)*uv.y*(1.-uv.y)*1.76;
    base=vec3(.746,.795,.774);
  } else if(kind==4||kind==24||kind==75) {
    bool cascade=kind==24&&p.z<61.;
    bool ford=kind==24&&!cascade;
    vec2 at=ford?vec2(uv.x*.21,uv.y*.32):cascade?vec2(uv.x*.47,uv.y*.38):p.xz*vec2(.14,.26);
    float speed=ford?-.27:cascade?.58:.178;
    vec4 flow=texture(grain,at+vec2(.041*time,speed*time));
    vec4 wake=texture(grain,at*vec2(.56,1.55)+vec2(-time*.023,speed*1.45*time));
    float current=n(at*vec2(3.6,.52)+vec2(.02*time,(speed*1.31)*time));
    float gravel=texture(grain,st*.74+flow.b*.022).r;
    float eddy=n(st*.057+vec2(.0,.017*time));
    float whitewater=cascade?.104:ford?-.022:-.03;
    float foam=smoothstep(.573,.715,.31*flow.r+.19*wake.r+.24*current+.26*eddy+.04*abs(uv.x)+whitewater);
    N=normalize(original+vec3((flow.r-.5)*.85,0.,(wake.r-.5)*.74));
    float glint=.025+.975*pow(1.-clamp(dot(-dir,N),.0,1.),4.35);
    opacity=clamp(.274+glint*.62+foam*.43+(cascade?.25:.0),.18,.97);
    opacity*=mix(1.,.065,smoothstep(.76,1.04,abs(uv.x)));
    if(kind==75)opacity*=lightness*.65;
    vec3 shallows=mix(vec3(.043,.175,.16),vec3(.225,.378,.326),gravel);
    vec3 rayReflection=reflect(dir,N);
    vec3 reflected=skyColor(rayReflection)*.69+vec3(.028,.047,.07);
    if(probeMix>.01)reflected=mix(reflected,tone(probe(rayReflection,cascade?2.74:1.73))*.73,probeMix*.82);
    vec3 wet=mix(shallows,reflected,.05+min(.91,glint*.81+current*.093));
    wet+=vec3(.18,.27,.32)*smoothstep(.56,.7,current)*glint*.32;
    wet=mix(wet,vec3(.90,.934,.921),(cascade?.97:.85)*foam);
    wet+=.75*vec3(.69,.84,1.)*pow(max(0.,dot(reflect(dir,N),sun)),35.);
    base=wet;gloss=.24;
  } else if(kind==81){
    float linear=n(vec2(uv.x*5.2+.14*uv.y,uv.y*.69));
    float resin=n(vec2(uv.x*14.2+.35*linear,uv.y*1.17));
    float side=smoothstep(.02,.76,original.y);
    float crack=(1.-smoothstep(.031,.096,abs(linear-.477)))
      *smoothstep(.47,.77,.53*resin+.47*tile.r);
    float joinAxis=uv.y-.145*cos(6.283185*uv.x)-.04*sin(6.283185*uv.x);
    float joint=(1.-smoothstep(.008,.031,abs(fract(.25*joinAxis+.5)-.5)*4.))
      *smoothstep(.24,.80,.64*fine.r+.36*tile.b);
    vec3 wood=mix(vec3(.181,.132,.091),vec3(.514,.429,.332),.50*linear+.34*tile.b+.16*fine.r);
    float wet=smoothstep(.29,.72,.53*resin+.29*coarse+.18*(1.-side));
    base=mix(wood,wood*vec3(.55,.65,.65),wet*.62);
    base=mix(base,vec3(.498,.453,.351),side*smoothstep(.41,.77,.54*tile.r+.46*linear)*.22);
    base*=1.-.32*crack-.33*joint;
    rough=mix(.76,.40,wet);
    wetness=max(wetness,.64*wet);
    gloss=.082+.097*wet;
    layer=5.;scale=.87;scan=.27;
  } else if(kind==80){
    // Real side faces use end-grain coordinates from each cambered plank.
    // Curved growth rings are visible at the edge, not painted across
    // the tread or restarted on individual triangles of the same cap.
    float board=floor(p.z*4.+.51);
    float seed=fract(sin(board*8.482+.95)*3874.521);
    vec2 ring=vec2((uv.x-.42+(seed-.5)*.65)*1.43,uv.y+.31+.59*seed);
    float run=length(ring*vec2(1.27,.76))*11.+.76*tile.r+.31*coarse;
    float calm=1.-smoothstep(.21,.66,fwidth(run));
    float knot=smoothstep(.63,.854,fract(run))*(1.-smoothstep(.875,.98,fract(run)));
    float weather=smoothstep(.51,.81,.64*coarse+.36*fine.r);
    vec3 pale=mix(vec3(.261,.183,.114),vec3(.57,.459,.325),.32+.66*tile.b);
    vec3 bark=mix(vec3(.126,.086,.059),vec3(.314,.258,.189),.67*weather+.15);
    base=mix(pale,bark,.13+.41*weather+.45*knot*calm);
    base*=.75+.24*smoothstep(.02,.79,uv.y);
    rough=.65+.22*weather;wetness=.34+.36*(1.-calm*knot);gloss=.095+.045*fine.g;
  } else if(kind==77){
    if(dot(N,dir)>0.)N=-N;
    // Stony soil caught between exposed roots is matte, unlike the wet bark.
    float grains=smoothstep(.36,.775,.41*fine.g+.37*tile.r+.22*breakup);
    float aggregate=smoothstep(.50,.82,.69*breakup+.31*tile.b);
    float settled=smoothstep(.58,.81,.52*coarse+.31*tile.b+.17*fine.g)
      *smoothstep(-.41,.45,N.y);
    vec3 crumb=mix(vec3(.115,.083,.047),vec3(.321,.257,.174),.38*grains+.49*aggregate);
    base=mix(crumb,vec3(.200,.282,.104)*(.77+.28*tile.g),.85*settled);
    rough=.86+.07*grains;
    moss=.47*settled;
    wetness=.21+.25*(1.-aggregate);
    gloss=.035;
  } else if(kind==55){
    if(dot(N,dir)>0.)N=-N;
    // The nurse log opening is an annular shell; the fitted grain is
    // darkest deeper inside, and lighter along torn fibres on the lip.
    float pore=n(vec2(uv.x*13.8,uv.y*.53)+vec2(.057*tile.r,.13));
    float split=smoothstep(.37,.71,.65*pore+.35*tile.r);
    float depth=smoothstep(.03,.77,uv.y);
    vec3 bark=mix(vec3(.081,.048,.029),vec3(.363,.249,.152),split);
    base=bark*(.91-.59*depth)*(.88+.24*fine.r);
    rough=.76+.12*coarse;
    wetness=.21+.37*split*depth;
    gloss=.046+.08*split;
  } else if(kind==53){
    if(dot(N,dir)>0.)N=-N;
    // Decayed Cryptomeria: narrow raised latewood follows the exposed
    // endgrain rather than the world axes. Sapwood is warm but never polished.
    float f=uv.y*12.9+1.37*(tile.r-.5)+.52*n(st*1.88+vec2(uv.x,.41));
    float cell=fract(f);
    float ring=smoothstep(.70,.84,cell)*(1.-smoothstep(.895,.977,cell));
    float checking=n(vec2(uv.x*7.12,uv.y*.39)+st*.027);
    float rot=smoothstep(.49,.81,.43*coarse+.57*fine.r);
    vec3 heart=mix(vec3(.105,.060,.036),vec3(.433,.246,.123),.44+.39*coarse);
    vec3 sap=mix(vec3(.204,.131,.074),vec3(.60,.389,.206),fine.b*.65+.22);
    base=mix(heart,sap,smoothstep(.46,.95,uv.y)*.79);
    base*=1.-ring*.18-rot*.23-.20*smoothstep(.66,.78,checking);
    // Fissures in the years-old break keep the deep heartwood dark.
    // On old broken wood the damp fibres never look like exposed bone.
    float ruin=smoothstep(.32,.72,.50*checking+.39*tile.r+.11*fine.r);
    if(p.z>270.&&p.z<301.)base*=mix(vec3(.56,.54,.47),vec3(.96,.85,.70),ruin);
    gloss=.063+.084*rot;
    wetness=.23+.19*rot;
    rough=.79;
  } else if(kind==32){
    float cracks=n(st*vec2(.37,1.9)+vec2(fine.r*.058,tile.r*.012));
    float knots=n(p.xy*.63+fine.r*.11);
    base=mix(vec3(.097,.054,.027),vec3(.534,.377,.205),smoothstep(.16,.79,knots));
    float latewood=smoothstep(.38,.63,cracks);
    base*=.63+.48*latewood+.19*tile.g;
    base=mix(base,base*vec3(.51,.57,.57),smoothstep(.63,.76,fine.r)*.77);
    gloss=.073;
  } else if(kind==84){
    // Tight growth rings on the leathery fan, the light underside and
    // a thin newer edge. Stable world material; no emissive spots.
    if(dot(N,dir)>0.)N=-N;
    float top=smoothstep(.22,.79,normal.y);
    float warp=.46*n(vec2(uv.x*.74,p.z*.23))+.54*fine.r;
    float rings=uv.y*42.+uv.x*3.72+(warp-.5)*3.8;
    float stripes=.57+.26*sin(rings)+.17*sin(rings*2.69+.39*uv.x);
    float mature=smoothstep(.17,.77,uv.y);
    float rim=smoothstep(.85,.98,uv.y+.07*warp);
    vec3 chestnut=mix(vec3(.140,.086,.051),vec3(.412,.288,.178),.29*stripes+.54*warp+.17*mature);
    vec3 edge=mix(vec3(.371,.292,.198),vec3(.550,.446,.307),warp);
    base=mix(vec3(.276,.215,.145)*(.80+.29*fine.r),mix(chestnut,edge,rim*.78),top);
    wetness=.33+.16*mature;
    gloss=.112+.075*rim;
    rough=.64+.11*warp;
  } else if(kind==56||kind==57){
    float vein=(1.-smoothstep(.016,.10,abs(uv.x-.50)))*(1.-.47*uv.y);
    float lace=(1.-smoothstep(.05,.20,abs(fract(uv.y*8.+abs(uv.x-.5)*2.05)-.50)));
    float rot=smoothstep(.35,.78,.54*tile.r+.46*fine.g);
    float edge=smoothstep(.43,.90,abs(uv.x-.5)*1.93+.24*fine.b);
    vec3 umber=mix(vec3(.105,.057,.030),vec3(.451,.287,.107),.48*lightness+.52*rot);
    vec3 faded=mix(vec3(.154,.080,.035),vec3(.608,.399,.148),.62*lightness+.38*fine.g);
    base=(kind==56?umber:faded)*(.97+.13*lace+.20*vein-.20*edge);
    float wet=1.-smoothstep(.34,.71,fine.b+.14*vein);
    wetness=.15+.47*wet;rough=.57+.23*rot;gloss=.076+.082*wet;
  } else if(kind==17||kind==21){
    float autumn=.8*coarse+.2*tile.r;
    base=mix(vec3(.153,.064,.029),vec3(.613,.393,.170),smoothstep(.24,.72,autumn));
    base=mix(base,vec3(.24,.327,.112),.54*smoothstep(.57,.76,tile.r));
    gloss=.046;
  } else if(kind==70||kind==71){
    if(dot(N,dir)>0.)N=-N;
    vec2 at=vec2(uv.x*3.7+p.z*.034,uv.y*.87+p.x*.14);
    float orange=smoothstep(.21,.74,.58*n(at*.58)+.27*n(at*2.48)+.15*fine.b);
    float grain=smoothstep(.51,.79,n(at*vec2(3.8,1.56)));
    vec3 under=mix(vec3(.289,.141,.083),vec3(.584,.309,.172),orange);
    vec3 peel=mix(vec3(.160,.088,.057),vec3(.474,.311,.225),fine.r);
    base=mix(under,peel,kind==71?.77:grain*.43);
    float mossLine=smoothstep(.67,.87,coarse+.096*tile.b)*(1.-smoothstep(.55,3.2,p.y-eye.y));
    base=mix(base,vec3(.143,.242,.097),mossLine*.37);
    gloss=kind==71?.086:.36;
    wetness=kind==71?.23:.43;
    rough=kind==71?.78:.47+.18*grain;
  } else if(kind==64){
    if(dot(N,dir)>0.)N=-N;
    // Amber-red cavities and old ruptures where the root arches over
    // the trail. Unlike the log's cut end, grain runs along the split.
    float rasp=n(vec2(uv.x*8.3+.077*tile.b,uv.y*1.65));
    float checks=smoothstep(.34,.72,.44*rasp+.31*fine.r+.25*tile.g);
    float heart=smoothstep(.30,.79,.68*coarse+.32*fine.b);
    vec3 cedar=mix(vec3(.124,.055,.039),vec3(.452,.255,.151),checks);
    base=mix(cedar,vec3(.548,.377,.226),.31*heart);
    base*=1.-.22*smoothstep(.559,.69,rasp);
    gloss=.064;wetness=.42;rough=.80;
  } else if(kind==78){
    // Alternating intact lime finish and rough concrete where rain works
    // back under the projecting eaves. The chips have non-regular fronts.
    vec2 at=vec2(p.x*.68+p.z*.31,p.x*-.323+p.z*.65);
    float coarseFlake=.68*n(at*.25+vec2(.42,.65))+.32*n(at*.88);
    float fineEdge=n(at*2.66+vec2(.08,.71));
    float lost=smoothstep(.520,.646,coarseFlake+.26*(fineEdge-.5));
    float lip=smoothstep(.478,.521,coarseFlake+.21*(fineEdge-.5))*(1.-lost);
    vec3 finish=mix(vec3(.651,.618,.551),vec3(.782,.739,.647),coarse);
    vec3 exposed=mix(vec3(.335,.323,.294),vec3(.52,.492,.435),breakup);
    base=mix(finish,exposed,lost)*(1.-.21*lip);
    rough=.80+.15*lost;wetness=.17+.21*lost;gloss=.043;
  } else if(kind==61){
    // Limewashed cement: rain runs under the eaves, beads at the sill
    // and then fans out on the lower splash skirt. Work in house space,
    // so thin runs align instead of jumping at each wall panel.
    vec2 q=p.xz-vec2(12.26036,222.75);
    vec2 horizontal=vec2(dot(q,vec2(.5224,-.8527)),dot(q,vec2(.8527,.5224)));
    float h=p.y-15.945;
    float front=1.-smoothstep(.073,.186,abs(horizontal.y+2.165));
    float along=mix(horizontal.y,horizontal.x,smoothstep(.19,.82,abs(dot(N.xz,vec2(.8527,.5224)))));
    float longGrain=n(vec2(along*.57+.22,h*.70+1.80));
    float run=n(vec2(along*10.1+.049*(fine.g-.5),h*.41+.19));
    float thin=n(vec2(along*25.7,h*.29+longGrain*.50));
    float wash=smoothstep(.46,.77,.40*run+.60*longGrain);
    float splash=(1.-smoothstep(.28,.78+.088*sin(along*3.71),h))*(.50+.50*wash);
    float algae=smoothstep(.31,.68,.41*tile.g+.47*wash+.12*thin)*splash;
    float roof=smoothstep(2.24,2.63,h)*smoothstep(.32,.70,.55*longGrain+.45*run);
    float sill=min(abs(horizontal.x+.105),abs(horizontal.x-2.245));
    float drips=(1.-smoothstep(.022,.21+.061*longGrain,sill+.028*(thin-.5)))
      *front*smoothstep(.30,.75,h)*(1.-smoothstep(.927,1.007,h));
    float mortar=smoothstep(.26,.77,.59*fine.r+.41*tile.g);
    base=mix(vec3(.647,.621,.554),vec3(.772,.739,.650),mortar);
    base*=1.-.095*wash-.222*splash-.18*roof;
    base=mix(base,vec3(.254,.302,.163),.53*algae);
    base=mix(base,vec3(.459,.359,.269),.55*drips);
    base+=vec3(.078,.071,.051)*smoothstep(.65,.83,thin)*wash*(1.-splash)*.42;
    wetness=.17+.39*splash+.20*drips;rough=.86;gloss=.039;
  } else if(kind==72){
    vec2 cut=vec2(p.x*.76+p.z*.49,p.z*.84-p.x*.41);
    float grainBand=n(cut*vec2(1.61,.46)+p.y*.59);
    float damp=smoothstep(.34,.79,.48*tile.r+.35*coarse+.17*grainBand);
    float oxide=smoothstep(.41,.77,.57*grainBand+.43*n(cut*.91));
    float edge=1.-smoothstep(.4,.98,N.y);
    float mica=smoothstep(.54,.88,.63*fine.g+.37*tile.b);
    base=mix(vec3(.242,.231,.203),vec3(.467,.455,.397),.39*breakup+.34*grainBand+.27*oxide);
    base=mix(base,vec3(.553,.515,.458),mica*.18);
    moss=smoothstep(.51,.78,.62*damp+.22*edge+.16*n(st*.34))*(.42+.58*edge);
    base=mix(base,vec3(.204,.273,.126),.63*moss);
    wetness=.20+.39*damp;rough=.65-.12*damp-.14*mica;gloss=.10+.14*mica;
    layer=0.;scale=.71;scan=.49;
  } else if(kind==62){
    float facingGlass=clamp(abs(dot(dir,N)),0.,1.);
    vec2 w=vec2(dot(p.xz-vec2(12.26036,222.75),vec2(.5224,-.8527)),p.y-15.945);
    float drip=smoothstep(.50,.79,n(w*vec2(18.1,.83)+vec2(.032*tile.g,.15)));
    float haze=smoothstep(.31,.78,.46*tile.r+.37*fine.r+.17*coarse);
    float veil=haze*.63+.37*drip;
    vec3 R=reflect(dir,N);
    vec3 transmitted=mix(vec3(.022,.030,.021),vec3(.089,.115,.093),.36*veil+.28*lightness);
    vec3 capture=probe(R,1.62+veil*2.3);
    vec3 reflected=capture/(.98+.81*capture);
    // Dark wired glazing, not an open rectangle. Only very low-contrast
    // foliage and sky appear in the glass. The crossed embedded wire
    // fades when it is too small to reproduce, rather than shimmering.
    float glancing=.084+.52*pow(1.-facingGlass,4.1);
    vec3 darkGlass=transmitted*(1.-.32*drip);
    vec3 forest=mix(vec3(.108,.143,.131)*(.61+.39*max(R.y,0.)),reflected,probeMix*.64);
    base=mix(darkGlass,forest,glancing);
    float down=(.32+.68*smoothstep(.05,.46,R.y));
    float leafLine=n(R.xz*7.2+vec2(.06,.54));
    float crown=.45+.55*smoothstep(.35,.65,leafLine+.24*R.y);
    windowReflection=forest*forest*down*crown*(.045+.27*glancing)*(1.-.37*veil);
    windowReflection+=vec3(.010,.015,.012)*smoothstep(.15,.62,R.y)*(.31+.69*crown)*glancing;
    // Windows have real faces and aluminum dividers. Add only a soft,
    // angle-dependent echo of nearby forest; the door stays subdued.
    float pane=smoothstep(-.22,-.002,w.x)*(1.-smoothstep(14.,26.,dist));
    if(pane>.003)windowReflection+=reflectHutForest(p,R,veil,glancing,capture)*pane;
    vec2 lattice=vec2(w.x+w.y,w.x-w.y)*24.61;
    vec2 cell=abs(fract(lattice)-.5),px=fwidth(lattice);
    vec2 wires=(vec2(1.)-smoothstep(vec2(.036),vec2(.036)+min(vec2(.34),px*.54),cell))
      *(vec2(1.)-smoothstep(vec2(.19),vec2(.53),px));
    base+=mix(vec3(.018,.024,.022),vec3(.057,.065,.061),veil)*.58*max(wires.x,wires.y);
    gloss=.31+.17*glancing;wetness=.19+.16*drip;rough=.34+.24*veil;
  } else if(kind==81){
    // Slim, oxidized aluminum glazing bead. It sits proud of the
    // dark rubber stops, keeping the pane readable from the trail.
    float abrasion=smoothstep(.31,.74,.62*tile.g+.38*fine.r);
    float oxide=smoothstep(.47,.82,.51*coarse+.49*n(vec2(p.z*2.5,p.y*.84)));
    vec3 metal=mix(vec3(.374,.399,.367),vec3(.651,.704,.667),abrasion);
    base=mix(metal,vec3(.332,.346,.296),oxide*.55);
    gloss=.47;wetness=.10+.27*oxide;rough=.34+.25*oxide;
  } else if(kind==63||kind==65||kind==67||kind==68){
    float slot=kind==63?2.:kind==65?3.:kind==67?4.:5.;
    float label=texture(lettering,vec2(kind==63?1.-uv.x:uv.x,(slot+1.-uv.y)/6.)).a;
    base=mix(vec3(.177,.135,.096)*(.79+.33*fine.r),vec3(.82,.767,.60),label);
    rough=.70;gloss=.067;
  } else if(kind==59){
    // Galvanized steel holds a cool broad highlight and restrained zinc
    // mottling, not the same warm wood or near-black handrail material.
    vec2 at=vec2(p.x*.54+p.z*.71,p.y*.48);
    float patina=smoothstep(.27,.77,.55*n(at*.48)+.32*fine.r+.13*coarse);
    float waterTrack=n(vec2(at.x*2.87,at.y*.36)+vec2(.17*coarse,.26));
    float oxide=smoothstep(.67,.88,waterTrack)*smoothstep(.48,.72,coarse);
    base=mix(vec3(.218,.265,.253),vec3(.54,.579,.544),patina);
    base=mix(base,vec3(.228,.218,.157),oxide*.51);
    rough=.385+.24*patina;wetness=.21+.19*waterTrack;gloss=.43;
  } else if(kind==60){
    float sand=smoothstep(.32,.66,.56*fine.r+.44*tile.g);
    float pores=smoothstep(.56,.75,n(p.xz*3.18+p.y*.87));
    // White-grey face grit stays fine when close; most of the green
    // rain spatter belongs to the lower shaded skirt, not a tiled pattern.
    vec2 q=p.xz-vec2(12.26036,222.75);
    float crossSlope=dot(q,vec2(.8527,.5224));
    float h=p.y-15.945;
    float slope=(1.-smoothstep(-2.97,-2.14,crossSlope))*smoothstep(.88,.99,N.y);
    float spill=smoothstep(.39,.76,.61*pores+.27*coarse+.12*tile.g);
    float capillary=(1.-smoothstep(.23,.72,h))*smoothstep(.39,.82,.62*coarse+.38*tile.g);
    base=mix(vec3(.312,.310,.283),vec3(.547,.530,.493),.69*sand+.31*coarse);
    base*=1.-.13*pores;
    base=mix(base,vec3(.224,.259,.187),.48*capillary);
    base=mix(base,base*vec3(.72,.78,.81),slope*spill*.54);
    rough=mix(.89,.58,slope*spill);
    wetness=.15+.28*capillary+.38*spill*slope;
    gloss=.045+.15*slope*spill;
  } else if(kind==22){
    base=mix(vec3(.14,.151,.155),vec3(.355,.271,.179),smoothstep(.34,.74,tile.r));
    gloss=.34;
  } else if(kind==7) {
    // Rounded rope strands, not a broad bright tube. The circumferential
    // coordinate is seamed on the mesh; world distance keeps each twisted
    // run coherent when the camera crosses a length joint or looks back.
    vec3 tangent=dpdy*du.x-dpdx*dv.x;
    float hand=sign(du.x*dv.y-dv.x*du.y);
    tangent*=hand*inversesqrt(max(1e-12,dot(tangent,tangent)));
    vec3 around=normalize(cross(tangent,N)+vec3(0.,1e-5,0.));
    float along=abs(tangent.y)>.88?p.y*.98:p.z;
    float strand=uv.x*6.+along*11.36;
    float fibre=uv.x*18.-along*38.14;
    float roll=.5+.5*cos(6.283185*strand);
    float trench=1.-smoothstep(.085,.262,abs(fract(strand+.50)-.5));
    float anti=1.-smoothstep(.102,.73,fwidth(strand));
    float hair=cos(6.283185*fibre)*(1.-smoothstep(.086,.56,fwidth(fibre)));
    float zinc=smoothstep(.28,.82,.57*fine.r+.43*tile.r);
    float damp=smoothstep(.35,.73,n(vec2(p.z*.297,p.y*.54)+vec2(.3,.913)));
    float oxide=smoothstep(.65,.86,.40*fine.g+.44*tile.r+.16*coarse);
    vec3 steel=mix(vec3(.105,.136,.142),vec3(.298,.382,.391),zinc*.84+.081);
    steel=mix(steel,vec3(.269,.218,.161),oxide*.44*(.64+.36*damp));
    base=steel*(.87+.31*roll*anti-.36*trench*anti+.11*fine.b+.057*hair);
    wirePatina=weatherBridgeWire(roll,dist,.61*fine.r+.39*tile.b,damp);
    N=normalize(N+around*sin(strand*6.283185)*anti*(.30-.17*wirePatina));
    rough=.40+.19*zinc-.12*roll*anti;wetness=.31+.26*damp*(1.-oxide);
    gloss=.254+.161*roll*anti;
    if(wirePatina>.001){
      vec3 coolGrey=mix(vec3(.085,.102,.100),vec3(.224,.267,.258),zinc);
      base=mix(base,coolGrey*(.78+.25*roll*anti+.19*fine.b),wirePatina*.88);
      rough=mix(rough,.55+.17*tile.b,wirePatina*.79);
      gloss*=1.-.62*wirePatina;
    }
  } else if(kind==11)base=vec3(.275,.19,.156)*(.75+.48*tile.r);
  else if(kind==15){base=vec3(.102,.194,.217);gloss=.4;}
  else {
    vec2 grainUV=vec2((p.z+p.y)*.485,p.x*.079);
    float lines=n(grainUV*vec2(4.82,.6)+vec2(.034*tile.r,.032*coarse));
    float timber=smoothstep(.16,.83,.41*n(grainUV)+.23*tile.r+.19*fine.g+.17*lines);
    float grainFissure=smoothstep(.575,.71,lines)*smoothstep(.32,.67,fine.r);
    base=mix(vec3(.167,.125,.085),vec3(.604,.514,.394),timber);
    if(kind==12)base=vec3(.678,.643,.53)*(.82+tile.r*.28);
    if(kind==16){
      float stamp=texture(lettering,vec2(uv.x,(uv.y+step(lightness,.7))/6.)).a;
      base=mix(base*.74,vec3(1.28),stamp);
    }
    if(kind==3||kind==29){
      layer=5.;scan=kind==29?.55:.33;scale=.75;wetness=smoothstep(.46,.72,.68*tile.r+.4*coarse)*.51;
      base*=.88+.18*fine.b;
      base=mix(base,base*.48,grainFissure*.43);
      base=mix(base,vec3(.209,.283,.128),smoothstep(.62,.76,.7*coarse+.22*tile.r)*.79);
    }
    gloss=.095;
  }
  if(layer>=0.&&materialMix>.01&&dist<50.){
    vec3 weights=axes;
    // Bark photo grain follows the dominant axis. Raised moss reduces the
    // photographed substrate rather than ink-painting the same moss everywhere.
    float alive=materialMix*(1.-smoothstep(27.,50.,dist))*(1.-.68*moss)*graniteSeam;
    if(fineTier<.5&&max(weights.x,max(weights.y,weights.z))>.83)
      weights=step(vec3(.78),weights);
    Surface mat;
    if(kind==29){
      // The planks span the bridge. Restart the grain for each board so
      // the photo's seams cannot run along its entire length.
      float board=floor(p.z*4.+.51);
      float season=fract(sin(board*.918+9.69)*4372.183);
      vec3 site=p.zyx*scale+vec3(season*.729,0.,season*.339);
      mat=sampledSurface(site,weights.zyx,dpdx.zyx*scale,dpdy.zyx*scale,layer,dir.zyx,0.);
      mat.slope=mat.slope.zyx;
      float gray=dot(mat.tint,vec3(.3,.59,.11));
      mat.tint=mix(vec3(gray)*vec3(1.09,1.034,.937),mat.tint,.16+.43*wetness);
      mat.tint*=.81+.24*season;
      // Cedar grain is visible at walking distance, but filters away
      // toward the other bank. Fine cracks follow rather than cross it.
      float id=floor(p.z*4.+.51),crosscut=uv.y;
      float grainAmp=1.-smoothstep(.017,.076,length(fwidth(p.xz)));
      float knots=n(vec2(p.x*.78+id*.13,id*.113+2.));
      float seam=smoothstep(.22,.78,crosscut)*smoothstep(.19,.61,1.-crosscut);
      float fibre=n(vec2(p.x*2.1+season*3.,(crosscut+.098*knots)*5.9+id*.386));
      float crack=smoothstep(.54,.83,fibre)*smoothstep(.45,.71,knots)*seam;
      float patina=smoothstep(.45,.75,n(vec2(p.x*1.9,p.z*.54+id*.021)));
      mat.tint*=mix(vec3(1.),vec3(.73,.79,.74),.70*patina+.28*(1.-seam));
      mat.tint*=1.-crack*.45*grainAmp;
      float edge=(1.-smoothstep(.065,.235,abs(crosscut-.042)))+
        smoothstep(.83,.985,crosscut);
      float lowGrain=smoothstep(.42,.76,.45*patina+.55*n(vec2(p.x*.941+id*.151,p.z*.842)));
      float rain=clamp(edge*.39+lowGrain*.61,0.,1.);
      mat.tint*=mix(vec3(1.022,.971,.884),vec3(.552,.611,.606),rain*.68);
      mat.rough=mix(mat.rough,.38,rain*.38);
      wetness=max(wetness,rain*.66);
      if(original.y>.71&&dist<12.){
        float endSide=abs(uv.x-.5);
        float pooled=smoothstep(.48,.735,.69*patina+.31*fibre)*(1.-smoothstep(.10,.28,abs(uv.y-.48)));
        float nailSite=(1.-smoothstep(.011,.047,abs(endSide-.42)))*(1.-smoothstep(.13,.29,abs(uv.y-.513)));
        float toneDown=(1.-smoothstep(5.,12.,dist))*pooled;
        mat.tint=mix(mat.tint,mat.tint*vec3(.671,.757,.743),toneDown*.42);
        float nail=1.-step(.1,mod(board+8.,3.));
        mat.tint=mix(mat.tint,mat.tint*vec3(.614,.504,.394),nailSite*nail*.414);
        wetness=max(wetness,toneDown*.81);
        gloss+=.116*toneDown;
      }
    }else if(kind==14||kind==31||kind==37||kind==42||kind==44){
      // Along-axis UVs are transported by the rings of limbs and logs.
      // Derivatives keep the photographed relief in that same tangent frame.
      vec2 grainUV=vec2(uv.x,uv.y*.81);
      vec2 dx=vec2(du.x,du.y*.81),dy=vec2(dv.x,dv.y*.81);
      vec3 tint=mapped(surfaceColor,grainUV,dx,dy,layer).rgb;
      vec3 relief=mapped(surfaceRelief,grainUV,dx,dy,layer).rgb;
      float handed=sign(dx.x*dy.y-dy.x*dx.y);
      vec3 x=(dpdx*dy.y-dpdy*dx.y)*handed,y=(dpdy*dx.x-dpdx*dy.x)*handed;
      x*=inversesqrt(max(1e-12,dot(x,x)));
      y*=inversesqrt(max(1e-12,dot(y,y)));
      if(kind==37){
        float gray=dot(tint,vec3(.296,.611,.093));
        tint=mix(vec3(gray*.97+.074)*vec3(1.058,1.013,.921),tint,.23);
      }
      mat=Surface(tint*(kind==31?.79:kind==42?.84:1.),x*(.5-relief.r)+y*(relief.g-.5),relief.b,1.);
    }else{
      // Unique material phases on neighbouring stones, with a gentle
      // domain warp that avoids obvious straight texture repeats.
      vec3 drift=warp;
      if(kind==1||kind==8||kind==20||kind==23||kind==26||kind==35||kind==41)
        drift+=vec3(.133,.049,.089)*uv.x;
      float nearRelief=(1.-smoothstep(4.2,11.5,dist))*surfaceDetail;
      float relief=(kind==0?.059:kind==35?.042:kind==1||kind==26||kind==36?.075:.051)*
        scale*nearRelief*(.54+.46*fineTier)*(1.-.55*moss);
      mat=sampledSurface(p*scale+drift,weights,dpdx*scale+warpX,dpdy*scale+warpY,layer,dir,relief);
    }
    vec3 tint=mat.tint;
    if(kind==10||kind==23||kind==66||(kind==0&&p.z>545.&&layer<.5)){
      float value=dot(tint,vec3(.29,.61,.10));
      tint=mix(tint*.73,vec3(value*.71+.132)*vec3(1.040,.980,.944),.88);
      if(kind==66&&p.z<32.)tint=mix(tint*.80,vec3(.897,.903,.973)*(value*.70+.11),.72);
    }else if(layer<1.5){
      tint*=1.-wetness*.34;
      if(kind==35)tint=mix(tint,vec3(.343,.283,.202),.31);
      if(kind==36)tint*=.77+.24*smoothstep(.15,.75,uv.y);
      if(kind==41)tint*=.662+.23*smoothstep(.31,.70,coarse);
      if(kind==8)tint*=.72+.21*coarse+.04*step(p.z,149.);
      if(kind==26)tint*=mix(vec3(1.),vec3(.76,.86,.89),rockGrove*.63);
    }else if(layer>2.5&&layer<4.5){
      tint*=1.-wetness*.22;
    }
    base=mix(base,tint,scan*alive);
    if(kind==44||kind==47)base*=.49+.34*smoothstep(.24,.83,breakup);
    if(kind==44&&dist<22.){
      float skin=boughSkinWeight(p.z,dist,moss);
      vec3 fibres=boughBarkFibre(uv,tile,fine);
      // The raised bark receives broad diffuse light through crevices;
      // the original baked occlusion still darkens where branches join.
      base=mix(base,max(base*1.23,fibres+vec3(.083,.063,.039)),skin*.72);
      rough=mix(rough,.76,skin*.39);
    }
    if(kind==31||kind==38)base*=mix(1.,.81+.13*smoothstep(.28,.73,tile.r),rockGrove);
    if(kind==0){
      vec3 sediment=vec3(.282,.337,.319)*(1.+.42*(fine.b-.54));
      base=mix(base,sediment,channel*.38);
      if(p.z>541.&&p.z<551.){
        // Carry moss and loose earth into the weathered edges rather
        // than switching to stone at a straight route coordinate.
        float fade=smoothstep(541.,543.,p.z)*(1.-smoothstep(549.7,551.,p.z));
        float edge=smoothstep(1.13,3.7,abs(uv.x)+.81*(tile.r-.5));
        vec3 shoreMoss=mix(base,vec3(.199,.293,.126)*(1.+.30*(fine.b-.5)),fade*edge*.50);
        base=mix(shoreMoss,base,smoothstep(.36,.93,breakup));
      }
      vec3 rainClay=base*vec3(.84,.79,.71)+vec3(.022,.009,.008);
      base=mix(base,rainClay,grove*.51);
    }
    vec3 tangent=mat.slope-N*dot(N,mat.slope);
    float tactile=surfaceDetail*(1.-smoothstep(9.,22.,dist))*(1.-.5*moss);
    float reliefPower=(kind==3||kind==29)?.68:kind==2?.89:kind==14?.69:1.02;
    N=normalize(N+tangent*reliefPower*alive*(1.+.32*tactile));
    if(kind==1||kind==26||kind==36||kind==41)wetness=max(wetness,
      tactile*.57*smoothstep(.28,.71,1.-mat.rough)*(.44+.56*riverAir)*(1.-.68*moss));
    seamShade=mix(1.,mat.cavity,alive);
    rough=mix(rough,mat.rough,alive);
  }
  if((kind==10||kind==23||kind==66)&&p.z>547.){
    // Water tracks start at real seams over the lip; lichen only takes
    // hold on quiet mineral patches, not along a painted terrain band.
    vec2 lip=p.xz-vec2(0.,552.);
    float rise=n(lip*vec2(.18,.27)+vec2(.56,.11));
    float staining=n(lip*.14+vec2(.14,.58));
    float track=(1.-smoothstep(.025,.133,abs(fract(p.x*.38+p.z*.22+.43*rise)-.52)))
       *smoothstep(.36,.73,.64*rise+.36*coarse);
    float clot=smoothstep(.47,.82,.45*tile.g+.35*fine.r+.20*staining)
       *(1.-smoothstep(.04,.54,track))*smoothstep(.25,.57,1.-abs(N.y-.68));
    float shellWet=track*smoothstep(.09,.58,1.-N.y);
    float ore=smoothstep(.39,.73,.54*staining+.46*breakup);
    vec3 stain=mix(vec3(.452,.403,.323),vec3(.529,.529,.51),ore);
    vec3 mineral=mix(vec3(.537,.557,.415),vec3(.661,.672,.552),fine.r);
    base=mix(base,stain,.42*ore+.17*shellWet);
    base=mix(base,mineral,.59*clot);
    base*=1.-.23*shellWet;
    wetness=max(wetness,.67*shellWet);
    rough=mix(rough,.38,.58*shellWet);
  }
  if(kind==10&&p.z>549.){
    float trace=abs((p.z-552.)-(p.x*.391-.86+.16*sin(p.x*1.57+.11*p.z)));
    float split=(1.-smoothstep(.032,.104,trace))*smoothstep(-4.62,-3.87,p.x)*(1.-smoothstep(1.94,2.59,p.x));
    float quartz=smoothstep(.64,.89,n(p.xz*2.40+.037*tile.r));
    base=mix(base,base*.49,split*.54);
    base=mix(base,vec3(.848,.817,.734),quartz*.084);
    float stratum=n(vec2(p.x*.21+p.z*.34,p.y*.39-p.z*.102)+vec2(.049*tile.r,.018*fine.g));
    float rusty=n(p.xz*.33+.032*tile.b);
    float iron=smoothstep(.43,.77,rusty)*smoothstep(.11,.64,1.-N.y);
    base=mix(base,base*vec3(1.01,.81,.65),iron*.27);
    float darkBand=smoothstep(.58,.77,stratum)*smoothstep(.29,.60,coarse);
    base*=1.-.17*darkBand;
    // The old slab is pale only on its high, dry faces. Dark pools
    // collect in shallow depressions and continue into the worn split.
    float eroded=n(p.xz*vec2(.15,.23)+vec2(1.74,-.068)+.061*tile.b);
    float dryRim=smoothstep(.09,.76,.72*N.y+.28*coarse);
    float puddle=smoothstep(.49,.77,.68*eroded+.32*coarse+.18*split)*dryRim;
    float seam=smoothstep(.42,.79,n(vec2((p.x+p.z*.61)*.79,p.y*1.42-p.z*.20))
      +.15*tile.b-.06)*smoothstep(.30,.63,eroded);
    base=mix(base,base*vec3(.55,.65,.64),max(.34*puddle,.37*seam));
    float lichen=smoothstep(.62,.86,.53*tile.g+.31*fine.b+.16*eroded)
      *smoothstep(.30,.68,coarse)*(1.-smoothstep(.26,.58,puddle));
    base=mix(base,vec3(.335,.389,.246),lichen*.52);
    wetness=max(wetness,puddle*.72);
    rough=mix(rough,.29,puddle*.65);
    // Granite is a collection of grains and slightly different sheets.
    // In particular the lip faces turn cold rather than reflecting the
    // same pale light as the flat face next to the player's feet.
    float cutAxis=(p.z-552.)+p.x*.329+.13*sin(p.x*1.13+(p.z-552.)*.67);
    float plates=smoothstep(-.66,-.48,cutAxis)*(1.-smoothstep(.04,.23,cutAxis));
    float lower=smoothstep(.71,.87,cutAxis)*(1.-smoothstep(1.15,1.38,cutAxis));
    float shell=plates*smoothstep(.12,.78,eroded)+lower*.69;
    float pits=smoothstep(.56,.88,.52*fine.r+.48*fine.b);
    float faceAge=(1.-smoothstep(.23,.91,N.y))*.68+.32*shell;
    base*=mix(vec3(1.039,1.005,1.016),vec3(.70,.769,.804),faceAge);
    float silver=smoothstep(.25,.76,.52*breakup+.48*fine.r);
    float cloudy=smoothstep(.32,.76,.57*coarse+.43*eroded);
    vec3 feldspar=mix(vec3(.224,.224,.259),vec3(.617,.589,.609),silver);
    base=mix(base,feldspar*(.86+.26*cloudy),openness*.50*(1.-.46*shell));
    base=mix(base,vec3(.29,.33,.233),lichen*.49+shell*pits*.16);
    base*=1.-pits*.18*(.26+.74*shell);
    gloss+=.10*quartz*(1.-darkBand)+.12*puddle+.079*shell;
    // Mineral transitions follow the shallow joint modelled in the slab.
    // Soft broken edges along the dry uphill side expose blonder feldspar.
    float joint=(p.z-552.)-(p.x*.391-.86+.16*sin(p.x*1.57+.11*p.z));
    float fractured=(1.-smoothstep(.085,.295,abs(joint-.045-.137*(eroded-.46))))
      *smoothstep(-4.80,-3.94,p.x)*(1.-smoothstep(2.07,2.74,p.x));
    float band=smoothstep(.31,.68,.50*rusty+.31*stratum+.19*fine.b);
    float oxidation=smoothstep(.17,.59,N.y)*band*(1.-.74*split);
    float lime=smoothstep(.35,.66,.65*breakup+.35*stratum)*pow(max(0.,N.y),.60);
    vec3 eig=mix(vec3(.391,.379,.388),vec3(.683,.653,.579),lime);
    base=mix(base,eig,.35*fractured*(.40+.60*band));
    base=mix(base,base*vec3(.77,.79,.82),.30*fractured*puddle);
    // Warm granular islands stop around the wetter, darker mica seam.
    // Filter to the existing texture bands to avoid sparkle while moving.
    float flake=smoothstep(.63,.82,.37*tile.b+.34*fine.r+.29*fine.g);
    float discoloured=smoothstep(.46,.74,.47*eroded+.38*rusty+.15*coarse);
    float film=oxidation*discoloured*(1.-.78*puddle);
    base=mix(base,base*vec3(1.067,1.034,.921)+vec3(.014,.009,.001),film*.60);
    base*=1.-.31*flake*(1.-.45*shell);
    rough=mix(rough,.43,.38*fractured*puddle);
  }
  if((kind==0||kind==1||kind==26||kind==36||kind==41||kind==52||kind==73||kind==76)&&p.z<46.&&dist<31.){
    // Deepening the actual wet seam brings the near boulders forward.
    // Rain reads as a dark mineral skin, not as a glossy painted stripe.
    float stain,run;
    float bed=entryRockWetness(p,.65*tile.r+.35*fine.g,N,stain,run);
    float front=(1.-smoothstep(16.,31.,dist))*(kind==0?.76:1.);
    float wet=clamp(bed+run*.37,0.,1.)*front;
    vec3 stone=mix(vec3(.235,.279,.254),vec3(.445,.427,.355),.49*coarse+.51*tile.g);
    float profile=(1.-.48*moss);
    base=mix(base,base*vec3(.59,.72,.75),wet*.64*profile);
    base=mix(base,stone*(.79+.21*fine.r),stain*.35*front*profile);
    base*=1.-run*front*.146;
    wetness=max(wetness,wet*(.64+.19*run));
    rough=mix(rough,.40,wet*.55);
    gloss=max(gloss,wet*(.18+.10*stain)*profile);
  }
  if(kind==0&&p.z>225.&&p.z<265.&&dist<23.&&uv.x>-6.59&&uv.x<1.49){
    float rain,local;
    vec3 loam=sevenLoam(p,uv.x,fine,tile,coarse,dist,rain,local);
    float detail=local*(1.-.88*moss)*smoothstep(.07,.81,N.y);
    base=mix(base,loam,.73*detail);
    rough=mix(rough,.58,rain*detail*.36);
    wetness=max(wetness,.44*rain*detail);
  }
  if(kind==44&&p.z>241.61&&p.z<246.28&&p.y<18.99&&p.x<-.84&&dist<17.){
    // The dark lower woods are shaded in their moister contact zone,
    // without painting the young higher bark or the actual seven leaders.
    float contact=(1.-smoothstep(17.20,19.0,p.y))*(1.-smoothstep(9.,17.,dist));
    float grain=smoothstep(.24,.72,.54*tile.b+.46*fine.r);
    base=mix(base,base*vec3(.59,.71,.68),(.33+.43*grain)*contact);
    wetness=max(wetness,.29*grain*contact);
    rough=mix(rough,.62,.43*grain*contact);
  }
  if(kind==0&&p.z>237.&&p.z<338.&&dist<31.){
    float d=uv.x;
    float shade=shadedDirt(d,p.z)*(1.-smoothstep(17.,31.,dist));
    float damp,detail;
    vec3 loam=wetMulch(p,d,fine,tile,coarse,damp,detail);
    float cover=shade*(1.-.84*moss);
    base=mix(base,loam,.63*cover*(.83+.17*coarse));
    base*=1.-.19*cover*detail*damp;
    wetness=max(wetness,.52*cover*damp);
    rough=mix(rough,.44,cover*damp*.35);
    gloss=max(gloss,.08*cover*detail*damp);
    if(p.z>267.3&&p.z<315.9&&abs(d)<1.2&&dist<29.){
      float channel=oldGroveWetTrace(d,p.z)*(1.-smoothstep(12.,29.,dist));
      vec2 sedimentUV=vec2(p.x*.567+p.z*.188,p.z*.247-p.x*.469);
      float silt=.69*n(sedimentUV+vec2(.173,.087))+.31*fine.r;
      float wash=channel*mix(.49,.94,smoothstep(.30,.73,silt))*(1.-.82*moss);
      float heightBreak=smoothstep(.27,.78,silt);
      vec3 fresh=mix(vec3(.112,.109,.096),vec3(.283,.242,.176),heightBreak);
      base=mix(base,fresh,wash*.78);
      float lip=(1.-smoothstep(.07,.38,abs(channel-.39)))*smoothstep(.44,.83,silt)*cover;
      base=mix(base,vec3(.419,.332,.225)*(.72+.40*fine.r),lip*.53);
      wetness=max(wetness,wash*.73);
      gloss+=.14*wash;
      rough=mix(rough,.43,wash*.53);
    }
  }
  if(kind==0&&p.z>250.&&p.z<335.&&dist<27.&&abs(uv.x)<1.82){
    float weight=treadEarthWeight(uv.x,p.z,dist)*(1.-.78*moss);
    float groundDamp,mossTongue;
    vec3 earth=wetForestEarth(p,uv.x,tile,fine,coarse,groundDamp,mossTongue);
    base=mix(base,base*vec3(.76,.78,.70),weight*groundDamp*.46);
    base=mix(base,earth,weight*(.15+.49*groundDamp));
    vec3 mossDust=mix(vec3(.096,.181,.087),vec3(.262,.299,.151),fine.b);
    base=mix(base,mossDust,weight*mossTongue*.74);
    moss=max(moss,weight*mossTongue*.60);
    wetness=max(wetness,weight*groundDamp*.63);
    rough=mix(rough,.48,weight*groundDamp*.44);
    gloss+=.083*weight*groundDamp;
  }
  if(dist<34.&&p.z>449.&&p.z<540.){
    float visible=scrambleRain(p.z)*(1.-smoothstep(20.,34.,dist));
    if(kind==0){
      float d=abs(uv.x),rim=(1.-smoothstep(1.05,1.87,d));
      float runnel=washGroove(uv.x,p.z)*(.64+.36*coarse)*rim;
      float shoulder=smoothstep(.41,.94,d)*(1.-smoothstep(1.16,2.51,d));
      float bed=n(vec2(p.x*.89+.23*p.z,p.z*.124-.15*p.x)+.12*tile.b);
      float aggregate=smoothstep(.34,.72,.46*bed+.39*fine.b+.15*tile.r);
      float exposed=smoothstep(.46,.83,.54*bed+.46*coarse)*rim;
      vec3 gravel=mix(vec3(.259,.205,.166),vec3(.563,.492,.386),aggregate);
      vec3 bedHue=mix(vec3(.234,.151,.104),vec3(.436,.321,.211),aggregate);
      float damp=visible*(.53*runnel+.24*shoulder*smoothstep(.22,.69,bed));
      base=mix(base,bedHue,visible*rim*.37*(1.-.66*moss));
      base=mix(base,gravel,exposed*visible*.26*(1.-moss));
      base*=mix(vec3(1.),vec3(.46,.61,.63),damp);
      wetness=max(wetness,runnel*.69);
      rough=mix(rough,.47,damp);
      gloss=max(gloss,.24*runnel*visible);
    }else if(kind==1||kind==35||kind==36){
      vec2 fracture=tiltedGraniteJoints(p,N,.61*tile.r+.39*fine.b);
      float skin=smoothstep(.17,.78,.58*coarse+.42*tile.r);
      float inner=fracture.x*visible*(1.-.57*moss);
      float crystal=fracture.y*visible*(1.-moss);
      float sand=smoothstep(.36,.90,skin+.16*N.y);
      vec3 mineral=mix(vec3(.216,.240,.229),vec3(.587,.516,.398),sand);
      base=mix(base,mineral,.25*visible*(1.-moss)*(1.-.39*skin));
      base=mix(base,base*vec3(.48,.58,.57),inner*.55);
      base=mix(base,vec3(.742,.694,.579),crystal*.21);
      rough=mix(rough,.39,inner*.58);
      gloss+=.10*inner+.13*crystal;
    }
  }
  if((kind==0||kind==31)&&p.z>409.&&p.z<425.&&dist<18.){
    // Compact soil around the rest clearing lets the older root ribs
    // show through. Feather uncrossed moss and earth between the roots.
    float feather=smoothstep(409.4,412.2,p.z)*(1.-smoothstep(420.5,425.,p.z));
    float edge=smoothstep(1.03,1.37,abs(uv.x))*(1.-smoothstep(3.27,5.93,abs(uv.x)));
    float swept=n(p.xz*vec2(.32,.238)+vec2(p.y*.053,.14));
    float crushed=smoothstep(.21,.79,.46*swept+.36*coarse+.18*fine.r);
    float floorLight=.26+.30*smoothstep(.40,.75,breakup);
    vec3 crumb=mix(vec3(.281,.238,.182),vec3(.511,.456,.347),crushed);
    if(kind==0){
      float place=feather*edge*floorLight*(1.-smoothstep(10.,18.,dist));
      base=mix(base,crumb*(.82+.29*fine.g),place*.90);
      moss*=1.-place*.77;wetness*=1.-place*.53;
    }else if(kind==31){
      float top=smoothstep(.04,.87,N.y+.17*tile.r)*feather;
      base=mix(base,vec3(.491,.428,.326)*(.72+.39*crushed),.32*top);
      gloss*=1.-top*.54;
    }
  }
  if(dist<36.&&p.z>120.&&p.z<151.&&
    (kind==0||kind==1||kind==8||kind==18||kind==26||kind==30||kind==43||kind==52||kind==73||kind==76)){
    // The capillary band follows the crossing's river cut, rather than
    // painting every rock beside the trail equally. Water geometry and
    // transparency are unchanged.
    float pathX=(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034))*smoothstep(90.,123.,p.z);
    float shoreX=p.x-pathX;
    float centre=134.1+1.34*sin(.206*shoreX)+.133*shoreX+.3*sin(.73*shoreX);
    float breadth=1.56+.38*sin(.26*shoreX+.41)+.10*cos(1.14*shoreX);
    float freeboard=p.y-(6.25-.056*shoreX+.022*sin(.38*shoreX));
    float flood=(1.-smoothstep(.50,2.20,abs(p.z-centre)-breadth))
        *(1.-smoothstep(.21,1.06,freeboard+.21*(tile.r-.5)));
    float rockSkin=kind==26||kind==30||kind==52||kind==1||kind==73||kind==76?1.:.63;
    float edge=(1.-smoothstep(.052,.186,abs(freeboard-.16+.19*(coarse-.5))))*flood;
    base=mix(base,base*vec3(.67,.815,.85),flood*.52*rockSkin);
    base=mix(base,base*vec3(.66,.75,.56),edge*.41*rockSkin);
    rough=mix(rough,.31,flood*.76*rockSkin);
    gloss=max(gloss,.27*flood*rockSkin);
    wetness=max(wetness,.83*flood*rockSkin);
    if(dist<28.&&p.z>123.&&p.z<143.&&(kind==1||kind==8||kind==26||kind==76)){
      float here=fordStoneWeight(p.z,dist)*(1.-.84*moss);
      float chips,pores;
      vec3 mineral=mineralFord(p,N,fine,tile,coarse,freeboard,chips,pores);
      float ledge=smoothstep(.18,.91,N.y);
      base=mix(base,mineral,here*(.62-.23*ledge));
      base*=1.-chips*.136*here;
      gloss*=1.-here*(.32+.22*pores)*(1.-chips*.5);
      rough=mix(rough,.66+.17*pores,here*.27*(1.-chips));
    }
  }
  // In drizzle the shaded south of a woody root reads as rich humus and
  // oxidized bark, not the saturated green of the exposed leaf above.
  float groveShade=rockGrove*(1.-smoothstep(10.,33.,dist));
  if(groveShade>.006&&(kind==0||kind==1||kind==18||kind==28||kind==31||kind==36||kind==43||kind==45||kind==44||kind==52)){
    vec2 stainAt=vec2(p.x*.19+p.z*.22,p.y*.34-p.z*.046);
    float stainSpread=n(stainAt+vec2(.051*coarse,.025*fine.g));
    float matt=smoothstep(.39,.75,.52*stainSpread+.31*tile.b+.17*fine.b);
    float shroom=smoothstep(.61,.83,fine.g)*smoothstep(.40,.65,coarse);
    float plantLike=kind==18||kind==28||kind==43||kind==45?1.:moss;
    float slate=(1.-smoothstep(.18,.61,plantLike))*matt;
    vec3 stoneDust=mix(vec3(.287,.303,.28),vec3(.409,.383,.298),stainSpread);
    base=mix(base,stoneDust,groveShade*slate*.265);
    vec3 foliage=mix(vec3(.10,.228,.121),vec3(.288,.368,.153),matt);
    float trampling=kind==0?smoothstep(1.0,3.3,abs(uv.x)):1.;
    base=mix(base,foliage*(.79+.36*shroom),groveShade*plantLike*trampling*(.28+.32*stainSpread));
    wetness*=1.-groveShade*plantLike*.29*matt;
    rough=mix(rough,.79,groveShade*plantLike*matt*.43);
  }
  float pebblePatina=kind==20?grovePebblePatina(p.z,dist,uv.y,.53*tile.r+.47*fine.g):0.;
  if(pebblePatina>.002){
    // Darkened, earth-stained footing. Light chips at the crown remain.
    base*=mix(vec3(1.),vec3(.53,.61,.55),pebblePatina);
    rough=mix(rough,.77,pebblePatina*.57);
    gloss*=1.-.47*pebblePatina;
  }
  vec4 bridgeFinish=kind==29?satsukiDeck(p,uv,original,dist,fine,tile):vec4(0.);
  if(bridgeFinish.w>.002){
    float damp=bridgeFinish.x*bridgeFinish.w;
    float puddle=bridgeFinish.y*bridgeFinish.w;
    float scuff=bridgeFinish.z*bridgeFinish.w;
    vec3 washed=vec3(dot(base,vec3(.295,.599,.106)))*vec3(.891,.941,.897);
    base=mix(base,washed,.30*bridgeFinish.w);
    base*=mix(vec3(1.),vec3(.51,.61,.58),.55*damp+.24*puddle);
    base=mix(base,base*vec3(1.22,1.13,.95),.32*scuff);
    rough=mix(rough,.36,.60*puddle);
    wetness=max(wetness,.70*damp+.18*puddle);
    gloss+=.11*puddle;
  }
  vec3 deckRain=kind==29?entryDeckRain(p,uv,original.y,dist):vec3(0.);
  deckRain=max(deckRain,vec3(.13*bridgeFinish.x,.38*bridgeFinish.y,.10*bridgeFinish.z)*bridgeFinish.w);
  if(deckRain.x>.006||deckRain.y>.006){
    // Capillary darkening remains in the wood; only shallow pools
    // reflect the broken canopy. Both effects stay on each board.
    base*=mix(vec3(1.),vec3(.661,.723,.705),.42*deckRain.x+.22*deckRain.y);
    wetness=max(wetness,deckRain.x*.77+deckRain.y*.12);
    rough=mix(rough,.29,.59*deckRain.y);
  }
  // Long cedar bark fissures continue across more than one texture tile.
  // The vertical trunk gets readable macro relief; do not tint the moss,
  // upward-facing roots, landmark wood, or other materials.
  if((kind==2||kind==38||kind==47)&&moss<.89&&dist<32.){
    float u=.83*p.x+.557*p.z;
    float curl=n(vec2(u*.28,p.y*.073)+.033*tile.g);
    float longitudinal=n(vec2(u*2.87+.39*curl,p.y*.094+.031*coarse));
    float fiber=n(vec2(u*6.74+.32*curl,p.y*.297+.03*tile.b));
    vec3 bark=cedarBarkFinish(longitudinal,fiber,coarse,tile.r,moss,abs(original.y),dist);
    vec3 oldFibre=base*vec3(.58,.62,.59);
    vec3 raised=base*vec3(1.14,1.10,1.025)+vec3(.065,.054,.041);
    base=mix(base,oldFibre,.69*bark.x);
    base=mix(base,raised,(.46*bark.y+.15*bark.z)*(1.-.61*bark.x));
    seamShade*=1.-.20*bark.x;
    rough=mix(rough,.86,.28*bark.y);
  }
  float mossResponse=kind==18||kind==28||kind==43||kind==45?1.:moss;
  float dew=.0,mossFiberTexture=.55,mossFiberWeight=.0;
  if(mossResponse>.075&&dist<20.&&kind!=9){
    vec2 uv,dx,dy;
    vec3 blend=abs(N);
    int tangent=blend.x>blend.y&&blend.x>blend.z?0:blend.y>blend.z?1:2;
    if(tangent==0){uv=p.zy;dx=dpdx.zy;dy=dpdy.zy;}
    else if(tangent==1){uv=p.xz;dx=dpdx.xz;dy=dpdy.xz;}
    else{uv=p.xy;dx=dpdx.xy;dy=dpdy.xy;}
    float scale=mix(.83,1.41,bakedMoss);
    vec4 micro=textureGrad(mossMicro,uv*scale,dx*scale,dy*scale);
    float rim=(1.-smoothstep(8.,20.,dist))*smoothstep(.075,.91,mossResponse);
    float tint=smoothstep(.15,.75,micro.b);
    vec3 tip=mix(vec3(.59,.715,.55),vec3(1.33,1.21,.956),tint);
    tip=mix(tip,mix(vec3(.60,.75,.68),vec3(1.17,1.22,1.05),tint),rockGrove);
    float grainBend=kind==28?.42:1.15;
    vec2 flex=(micro.rg-.5)*grainBend*rim;
    vec3 slope=tangent==0?vec3(0.,flex.y,flex.x):
      tangent==1?vec3(flex.x,0.,flex.y):vec3(flex.x,flex.y,0.);
    if(bakedMoss>.04&&dist<12.&&max(blend.x,max(blend.y,blend.z))<.94){
      // Blend the neighboring projection only at a close fold; changing
      // from top to side never leaves a rectangular seam in the moss.
      vec3 w=blend*blend;
      int secondary=tangent==0?(w.y>w.z?1:2):tangent==1?(w.x>w.z?0:2):(w.x>w.y?0:1);
      vec2 uvB=secondary==0?p.zy:secondary==1?p.xz:p.xy;
      vec2 dxB=secondary==0?dpdx.zy:secondary==1?dpdx.xz:dpdx.xy;
      vec2 dyB=secondary==0?dpdy.zy:secondary==1?dpdy.xz:dpdy.xy;
      vec4 second=textureGrad(mossMicro,uvB*scale+vec2(.19,.37),dxB*scale,dyB*scale);
      vec2 b=(second.rg-.5)*grainBend*rim;
      vec3 normalB=secondary==0?vec3(0.,b.y,b.x):secondary==1?vec3(b.x,0.,b.y):vec3(b.x,b.y,0.);
      float wB=(secondary==0?w.x:secondary==1?w.y:w.z)/max(.01,w.x+w.y+w.z);
      slope=mix(slope,normalB,wB*bakedMoss);
      micro=mix(micro,second,wB*bakedMoss*.77);
    }
    float fineGreen=smoothstep(.32,.66,micro.b);
    mossFiberTexture=.24+.76*micro.b;
    mossFiberWeight=.84*rim*bakedMoss;
    vec3 leafDark=vec3(.64,.79,.64),leafVeil=vec3(1.27,1.18,.91);
    tip=mix(tip,mix(leafDark,leafVeil,fineGreen),bakedMoss*.69);
    base*=mix(vec3(1.),tip,(kind==28?.46:.90)*rim);
    N=normalize(N+(slope-N*dot(slope,N)));
    dew=mix(micro.a,max(0.,micro.a-.168)*1.36,bakedMoss)*rim;
  }
  if(underside&&(kind==49||kind==50||kind==54||kind==58)){
    base*=vec3(.91,1.02,.88);
    wetness*=.48;rough=max(.49,rough);
    gloss*=.70;
  }
  float broadFloor=grovePenumbra(p,original,kind,uv);
  float beam=visibleSun(p,N,broadFloor);
  const vec3 skylightDirection=normalize(vec3(-.37,.71,-.58));
  float treeGap=dist<58.?lightPools(p.xz+vec2(.41,.35)*min(6.,dist*.12)*(1.-broadFloor)):0.;
  // Leaves retain the good bright edge response; exposed mineral and
  // earth receive the softer average through the upper canopy openings.
  float indirectFloor=0.;
  if(broadFloor>.012){
    float width=kind==0?uv.x:p.x-(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034));
    indirectFloor=groveFloorBounce(p.z,width,(coarse-.5)*2.);
  }
  float gladeFill=.15*smoothstep(.15,.74,treeGap)+.044;
  beam=mix(beam,beam*.64+gladeFill*.33+indirectFloor*.145,broadFloor*.78);
  float skyBounce=max(0.,dot(N,skylightDirection));
  float face=leaf?.095+.905*abs(dot(N,sun)):max(0.,dot(N,sun));
  float top=.5+.5*N.y,canopy=(.59+.41*beam)*(1.-openness)+openness;
  vec3 sky=mix(vec3(.234,.299,.353),vec3(.72,.825,.927),top);
  if(probeMix>.01)sky=mix(sky,forestFill(N),probeMix*(1.-openness)*.71);
  vec3 bounce=mix(vec3(.157,.198,.064),vec3(.183,.188,.085),rockGrove*.72)
    *(1.-top*.62)*(.51+garden*.43);
  vec3 fill=(sky+bounce)*(.77+.29*coarse)*(.75+.25*canopy);
  // Shaded wood has green-blue diffuse fill only; sunlight through the
  // broken upper canopy brings back the crisp chartreuse at leaf edges.
  fill*=mix(vec3(1.),vec3(.79,.885,.886)+vec3(.157,.104,.044)*beam,rockGrove*.77);
  // Soft opposing sky windows interrupt the wall of uniform shadow.
  // Blend in world coordinates so they are stable through a camera turn.
  float pocketLight=0.;
  if(grove>.03){
    vec2 w0=(p.xz-vec2(-6.1,292.5))*vec2(.118,.09);
    vec2 w1=(p.xz-vec2(4.1,281.9))*vec2(.146,.126);
    float lowLight=(1.-smoothstep(16.,35.,dist))*.48+.52;
    pocketLight=max(.86*exp(-dot(w0,w0)),exp(-dot(w1,w1)))*grove*lowLight;
    // The damp glade is cool, but bounced earth and leaf litter warm the
    // underside of low branches. Dapple still comes from the shadow map.
    float lo=1.-smoothstep(1.1,6.1,p.y-eye.y);
    fill+=pocketLight*mix(vec3(.12,.245,.221),vec3(.197,.221,.133),lo)*(.40+.60*top);
  }
  // Keep the bright patches associated with actual mesh shadows. Cool
  // diffuse sky fills the back of each object, not its specular layer.
  fill*=1.-.17*(1.-beam)*(1.-openness)*(.26+.74*(1.-top));
  fill+=vec3(.18,.39,.42)*treeGap*(.20+.80*skyBounce)*(1.-openness);
  if(diffuseMix>.007&&dist<52.&&p.z>12.&&p.z<546.){
    // Fold dynamic direct light over the baked skylight access. The
    // bake can color the shade but never moves a cast shadow or a beam.
    bool woodWall=kind==2||kind==14||kind==37||kind==38||kind==42||kind==44||kind==47||kind==64||kind==70||kind==71||kind==79;
    float upper=leaf?.81:woodWall?.48+.43*smoothstep(.13,.62,uv.y):.16+.17*(1.-top);
    float influence=smoothstep(12.,23.,p.z)*(1.-smoothstep(528.,546.,p.z));
    influence*=(1.-openness)*(1.-smoothstep(38.,52.,dist));
    vec3 room=diffuseField(p,N,upper);
    fill*=mix(vec3(1.),room,influence);
  }

  vec3 daylight=mix(vec3(2.94,2.417,1.64),vec3(3.24,2.57,1.694),rockGrove*.71);
  daylight=mix(daylight,vec3(2.73,2.675,2.492),openness*.74);
  daylight=mix(daylight,vec3(2.73,2.486,1.985),broadFloor*(.71-.20*indirectFloor));
  fill+=vec3(.093,.105,.084)*broadFloor*(1.-beam*.71)*(.37+.37*treeGap+.19*indirectFloor);
  vec3 direct=daylight*face*beam;
  direct*=1.+treeGap*(.40+.15*(leaf?1.:0.))*(1.-openness);
  vec2 nearWindow=(p.xz-vec2(1.12,296.4))*vec2(.245,.16);
  vec2 farWindow=(p.xz-vec2(-3.23,312.5))*vec2(.185,.115);
  float windows=max(exp(-dot(nearWindow,nearWindow)),.76*exp(-dot(farWindow,farWindow)));
  float falling=smoothstep(22.,31.,p.y)*(1.-smoothstep(35.,43.,p.y));
  vec3 reflectedLeaves=vec3(.26,.34,.176)*grove*windows*falling*(.39+.61*top);
  if(kind==61||kind==78||kind==81)fill+=vec3(.17,.162,.115)*(.63+.37*top);
  // Side-facing old wood gets a neutral reflected tone rather than
  // borrowing the saturated green coat of ground moss or young needles.
  bool timberWall=kind==2||kind==14||kind==37||kind==38||kind==42||kind==44||kind==47||kind==64||kind==70||kind==71||kind==79;
  if(timberWall&&dist<29.){
    float graphite=(1.-moss)*smoothstep(.32,.76,.65*coarse+.35*tile.r);
    float ash=.15+.22*smoothstep(.27,.79,breakup);
    float side=1.-smoothstep(.10,.71,max(N.y,0.));
    vec3 reflectedWood=mix(vec3(.31,.26,.19),vec3(.47,.42,.32),ash);
    base=mix(base,reflectedWood,graphite*side*(.18+.25*rockGrove)*(1.-smoothstep(17.,29.,dist)));
  }
  // In contact shadow, ambient bounce from the real earth is still
  // present on the exposed wooden crown. Avoid a pitch-black ribbon.
  if(kind==31&&dist<16.){
    float crown=rootSkinWeight(p.z,dist,original.y,moss);
    vec3 wood=wornRootSkin(uv,fine.r,coarse,tile.g);
    base=mix(base,max(wood,base*.97),crown*.81);
    fill+=vec3(.184,.156,.120)*crown*(.70+.30*top)*(1.-.45*beam);
    rough=mix(rough,.78,crown*.44);
  }
  float gradeLight=kind==24&&lightness>1.10?.99:lightness;
  vec3 c=base*base*(fill*(.90+.10*seamShade)+direct*(.64+.36*seamShade)+reflectedLeaves)*gradeLight*gradeLight+windowReflection;
  bool porous=kind==18||kind==28||kind==43||kind==45||kind==69;
  // Porous moss: an optical fiber layer, not wet plastic or self-luminous paint.
  // Respect actual sun visibility, coarse surface normal and underlying color.
  float carpet=porous?1.:smoothstep(.12,.90,moss);
  if(!leaf&&carpet>.015&&dist<31.&&kind!=52&&kind!=24&&kind!=27&&kind!=4){
    float textureLight=mix(.57*tile.r+.29*fine.g+.14*coarse,mossFiberTexture,mossFiberWeight);
    float macroFacing=max(0.,dot(original,-dir));
    float macroSun=dot(original,sun);
    vec3 fiber=mossFiberResponse(carpet,dist,macroFacing,macroSun,beam,textureLight,max(wetness,.22));
    vec3 pigment=base*base*gradeLight*gradeLight;
    c=(c-windowReflection)*fiber.x+windowReflection;
    c+=pigment*(daylight*vec3(.78,1.14,.65)*fiber.y+
                vec3(1.51,1.66,.67)*fiber.z);
  }
  float coat=wetness*(1.-moss*.89);
  float r=mix(max(.43,rough),.217,coat*.94);
  r=max(r,moss*.78+.07);
  if(leaf)r=(kind==54||kind==58)?rough:kind==50?max(.243,rough-.094*bladeWet):kind==49?.296+.30*fine.r:.37+.30*fine.r;
  if((kind==6||kind==25||kind==40)&&dist<38.)
    r=mix(r,rough,(1.-smoothstep(15.,38.,dist))*.84);
  bool mature=kind==44||kind==47||kind==79;
  float barkWet=smoothstep(.52,.77,coarse*.57+.43*tile.b);
  if(mature)r=max(r,.77-.22*barkWet);
  if(porous)r=.82+.13*fine.r;
  vec3 f0=mix(vec3(.033,.036,.032),vec3(.022,.025,.025),coat);
  if(kind==59)f0=mix(vec3(.17,.21,.19),vec3(.41,.45,.42),smoothstep(.27,.73,.52*tile.r+.48*fine.r));
  if(kind==7)f0=mix(mix(vec3(.128,.164,.173),vec3(.304,.341,.348),fine.b),
                    vec3(.099,.115,.106),wirePatina*.73);
  if(leaf)f0=kind==50?vec3(.024,.028,.022)+vec3(.007)*bladeWet:vec3(.025,.031,.018);
  float facingView=clamp(dot(N,-dir),0.,1.);
  vec3 reflected=reflect(dir,N);
  vec3 spec=ggxSun(N,-dir,sun,r,f0);
  vec3 incoming=mix(vec3(.081,.145,.207),vec3(.41,.53,.63),top);
  if(probeMix>.01&&dist<22.&&((leaf&&dist<10.)||coat>.27)){
    vec3 capture=probe(reflected,1.6+5.4*r);
    incoming=mix(incoming,capture/(1.+.55*capture),probeMix*.71*(1.-openness));
  }
  float exposed=clamp((.17+.83*gloss)*(1.-moss*.71)+coat*.61+(leaf?.21:0.),.02,1.);
  if(mature)exposed*=.26+.22*barkWet;
  if(kind==50)exposed*=.54+.43*bladeWet;
  if(leaf)exposed*=1.+treeGap*max(0.,skyBounce)*.23;
  if(kind==26||kind==41||kind==36)exposed*=1.+treeGap*coat*.48;
  c+=exposed*beam*seamShade*min(vec3(1.29),spec*vec3(2.91,2.37,1.69));
  if(leafDew>.01){
    float glint=pow(max(0.,dot(reflected,sun)),79.);
    c+=leafDew*glint*beam*vec3(.195,.24,.221);
  }
  if(dew>.01){
    float glisten=pow(max(0.,dot(reflected,sun)),42.);
    c+=dew*glisten*beam*vec3(.19,.251,.221);
  }
  c+=exposed*schlick(f0,facingView)*incoming*(.48+.52*canopy)*(1.-r*.56)*.90;
  if(deckRain.y>.004||deckRain.z>.01){
    float glance=pow(1.-facingView,2.55);
    float lacquer=.27+.73*glance;
    // Directions come from the same existing probe. Display does not
    // depend on a new texture or widen screen-space post effects.
    vec3 skyLacquer=mix(vec3(.112,.170,.174),incoming,.58);
    float patina=.18+.28*deckRain.z;
    float puddleMask=deckRain.y*lacquer*(.77+.46*beam);
    c=mix(c,c*.72+skyLacquer*(.44+.36*canopy),min(.62,puddleMask*1.29));
    c+=patina*deckRain.y*vec3(.202,.182,.119)*pow(max(0.,dot(reflected,sun)),46.)*beam;
  }
  if(leaf){
    float back=max(0.,dot(-N,sun)),through=pow(facing,2.1);
    if(kind==50){
      float tissue=(1.-.62*bladeRib)*(.34+.66*bladeAge);
      vec3 transmission=vec3(.115,.230,.042);
      c+=transmission*(.043+.072*top+(pow(back,1.61)*beam*(.14+.32*through)))*tissue;
    }else if(kind==54||kind==58){
      vec3 transmission=mix(vec3(.103,.216,.070),vec3(.31,.388,.081),bladeAge*.61);
      float tissue=(.51+.53*leafTransmission)*(1.-.31*bladeRib);
      c+=transmission*tissue*beam*(.073+.62*pow(back,1.50))*(.39+.61*through)*(1.-.39*top);
    }else if((kind==6||kind==25||kind==40)&&dist<38.){
      vec3 neutral=vec3(.171,.299,.054);
      vec3 tissue=mix(vec3(.089,.164,.044),vec3(.229,.297,.078),bladeAge);
      float vein=kind==6?mix(.37+.79*crownOptics,1.,smoothstep(9.,24.,dist)):1.;
      c+=mix(neutral,tissue,1.-smoothstep(15.,38.,dist))*beam*(.13+back*.57)*(.38+.62*through)*(1.-.39*top)*vein;
    }else c+=vec3(.171,.299,.054)*beam*(.13+back*.57)*(.38+.62*through)*(1.-.39*top)*(kind==13?.67:1.);
  }
  if(channel>.05){
    float ripple=n(p.xz*vec2(.37,.82)+vec2(.026*time,-.19*time));
    c+=vec3(.024,.042,.036)*smoothstep(.58,.74,ripple)*(.25+.75*beam)*channel;
  }
  // A slight cold response in the darkest exposed mineral light; warm
  // directional highlights remain legible against the shaded ravine.
  float shadowTone=1.-smoothstep(.18,.70,beam);
  if((kind==1||kind==41||kind==36||kind==26||kind==73||kind==76)&&dist<26.){
    float mineralPatch=smoothstep(.35,.75,.54*coarse+.46*tile.g);
    c*=mix(vec3(1.),vec3(.76,.91,1.05),shadowTone*mineralPatch*.21);
  }
  if(kind==4||kind==24||kind==27)c=mix(c,base*base,(kind==24||kind==27)?.79:.67);
  if(kind==15)c+=vec3(.1,.17,.16)*(.23+.54*(1.-tile.r));
  vec3 col=tone(c);
  if(dist<25.&&forestMood>.04&&(kind==18||kind==43||kind==49||kind==54||kind==58||kind==69)){
    // Cool reflected light in the near shadows; preserve the contrast
    // between leaf surfaces, deep hollows and rain-dark wood.
    float pocket=1.-smoothstep(.13,.51,col.g);
    float growth=.49+.51*smoothstep(.24,.73,breakup);
    col+=vec3(.025,.040,.025)*growth*pocket*forestMood*(1.-smoothstep(8.,25.,dist));
  }
  float humid=1.-smoothstep(1.75,12.2,p.y-eye.y);
  // Moisture sits under the crowns and in open pockets of the ravine.
  // The camera never carries a uniform veil over nearby hard surfaces.
  float ravineAir=riverAir*(1.-openness);
  float lowBank=(1.-smoothstep(2.7,10.2,p.y-eye.y));
  float lee=lowBank*smoothstep(-5.4,5.1,abs(p.x-eye.x)-4.8);
  float fogScale=(.0168+.0085*garden)*(.68+.43*humid)*(1.-.92*openness);
  fogScale*=1.-ravineAir*(.24-.075*lee);
  fogScale*=mix(1.,.88,forestMood);
  fogScale*=layeredAirScale(dist,p.y-eye.y,ravineAir,lee,openness);
  // Give the near trunks true contrast; light from gaps is visible only
  // across the middle of the forest, not as a milky camera overlay.
  fogScale*=1.+pocketLight*.37*smoothstep(7.,19.,dist);

  float mist=1.-exp(-pow(max(0.,dist-1.75*ravineAir)*fogScale,1.47));
  if(kind==7||kind==59||kind==60)mist*=1.-.41*(1.-smoothstep(2.,17.,dist))*ravineAir;
  mist=mix(mist,1.,smoothstep(37.5,52.,dist)*(1.-openness));
  vec3 fog=opaqueGroveFog(humid,lee,ravineAir,facing);
  col=mix(col,fog,mist);
  col+=vec3(.46,.365,.22)*pow(facing,18.)*(.046+.157*mist);
  pixel=vec4(col,opacity);
}`,waterFragment=`#version 300 es
precision highp float;
in vec3 world,normal;
in vec2 uv;
in float lightness;
flat in int kind;
out vec4 pixel;
${camera}${light}${textureFunctions}${waterOptics}
`,forestVolumeFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec2 xy;
out vec4 pixel;
uniform highp sampler2D zBuffer;
uniform sampler2DShadow shade;
uniform vec2 texel;
uniform float garden,lowCost;
${camera}${light}${contactLight}${sceneLight}${beamPathGLSL}${beamIntegrationGLSL}${forestVolumeGLSL}
void main(){
  vec2 p=.5+.5*xy;
  float z=cameraDepth(p);
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  pixel=vec4(forestVolume(ray,z,jitter,lowCost,true),volumeDepth(z));
}`,finishFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec2 xy;
out vec4 pixel;
uniform sampler2D colorBuffer;
uniform highp sampler2D zBuffer;
uniform sampler2DShadow shade;
uniform vec2 texel;
uniform float garden, lowCost;
${camera}${light}${contactLight}${sceneLight}${silhouetteGLSL}${beamPathGLSL}${beamIntegrationGLSL}${fieldGradeGLSL}${shadowToeGLSL}${riverMistGLSL}${forestVolumeGLSL}${volumeUpsampleGLSL}
void main(){
  vec2 p=.5+.5*xy;
  vec3 centre=texture(colorBuffer,p).rgb;
  float z=cameraDepth(p);
  vec3 l=texture(colorBuffer,p-vec2(texel.x,0.)).rgb;
  vec3 r=texture(colorBuffer,p+vec2(texel.x,0.)).rgb;
  vec3 d=texture(colorBuffer,p-vec2(0.,texel.y)).rgb;
  vec3 u=texture(colorBuffer,p+vec2(0.,texel.y)).rgb;
  vec3 close=(l+r+d+u)*.25;
  float resolvedEdge;
  vec3 c=settleSilhouette(p,centre,l,r,d,u,z,lowCost,resolvedEdge);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(z<24.){
    float near=contactOcclusion(p,z,lowCost)*(1.-smoothstep(11.,24.,z));
    c*=1.-vec3(.49,.43,.35)*pow(near,.89);
  }
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  vec3 shafts=volumeAvailable>.5?sampleVolume(p,z):forestVolume(ray,z,jitter,lowCost,false);
  c+=shafts;
  float moisture=riverMoisture(ray,min(37.,z/max(.31,dot(ray,forward))));
  if(moisture>.001){
    float luminance=.22+.52*smoothstep(.12,.84,max(c.r,max(c.g,c.b)));
    vec3 whiten=mix(vec3(.49,.61,.58),vec3(.87,.91,.835),luminance);
    c=mix(c,whiten,moisture*(.65+.35*smoothstep(-.50,.41,dot(ray,sun))));
  }
  vec3 edges=centre-close;
  c+=clamp(edges,vec3(-.049),vec3(.049))*(lowCost>.5?.095:.185)*(1.-resolvedEdge*1.51);
  float glow=max(0.,max(close.r,max(close.g,close.b))-.81);
  c+=glow*glow*vec3(.170,.121,.064);
  // Soft rolloff protects sky and wet-rock highlights; the black
  // point stays low rather than adding a green haze across the picture.
  c=forestShadowToe(c,forestMood,openness);
  vec3 shoulder=max(vec3(0.),c-.69);
  c-=.19*shoulder*shoulder;
  float photographic=clamp(.16+.51*forestMood+.257*riverAir+.18*garden,0.,.81)*(1.-openness);
  c=fieldGrade(c,photographic);
  c*=1.-.091*dot(xy,xy);
  pixel=vec4(c+(jitter-.5)/238.,1.);
}`;var SHEETS=["base.webp","relief.webp"];function image(url){return new Promise((resolve,reject)=>{let img=new Image;img.onload=()=>resolve(img),img.onerror=reject,img.src=new URL(url,import.meta.url).href})}var surfaceSourceSize=672,surfaceAtlasSize=low=>low?384:768;var surfaceDetailNear=z=>z>=21,DETAILS=["surface-hd.webp","relief-hd.webp"];function loadMaterials(gl3,low){let target=gl3.TEXTURE_2D_ARRAY;function reserve(tile){return SHEETS.map((_,i)=>{let texture=gl3.createTexture();gl3.activeTexture(gl3.TEXTURE0+6+i),gl3.bindTexture(target,texture),gl3.texStorage3D(target,1+Math.floor(Math.log2(tile)),gl3.RGBA8,tile,tile,6),gl3.texParameteri(target,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(target,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(target,gl3.TEXTURE_WRAP_S,gl3.REPEAT),gl3.texParameteri(target,gl3.TEXTURE_WRAP_T,gl3.REPEAT);let aniso=gl3.getExtension("EXT_texture_filter_anisotropic");return aniso&&gl3.texParameterf(target,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(low?2:6,gl3.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),{tex:texture,usable:!!texture&&gl3.getError()===gl3.NO_ERROR}})}let initial=low?256:512,textures=reserve(initial);function mount(img,id,group,tile,from){if(!group[id].usable||gl3.isContextLost()||img.naturalWidth!==from*3||img.naturalHeight!==from*2)return!1;let scaling=document.createElement("canvas");scaling.width=scaling.height=tile;let ctx=scaling.getContext("2d",{willReadFrequently:!0});if(!ctx)return!1;ctx.globalCompositeOperation="copy",gl3.activeTexture(gl3.TEXTURE0+6+id),gl3.bindTexture(target,group[id].tex);for(let i=0;i<6;i++){ctx.drawImage(img,i%3*from,Math.floor(i/3)*from,from,from,0,0,tile,tile);let data=ctx.getImageData(0,0,tile,tile).data;gl3.texSubImage3D(target,0,0,0,i,tile,tile,1,gl3.RGBA,gl3.UNSIGNED_BYTE,data)}return gl3.generateMipmap(target),!gl3.isContextLost()&&gl3.getError()===gl3.NO_ERROR}let enhanced=null;function details(){return enhanced||(enhanced=Promise.all([surfaces2,...DETAILS.map(n=>image("./materials/"+n+(n==="relief-hd.webp"?"?v=2":"?v=1")))]).then(result=>{if(!result[0]||gl3.isContextLost()||result.slice(1).some(img=>img.naturalWidth!==3*surfaceSourceSize||img.naturalHeight!==2*surfaceSourceSize))return!1;let tile=surfaceAtlasSize(low),next=reserve(tile),ok=!1;try{ok=next.every((_,i)=>mount(result[i+1],i,next,tile,surfaceSourceSize))}catch{}if(ok){for(let entry of textures)gl3.deleteTexture(entry.tex);textures=next}else{for(let i=0;i<textures.length;i++)gl3.activeTexture(gl3.TEXTURE0+6+i),gl3.bindTexture(target,textures[i].tex);for(let entry of next)gl3.deleteTexture(entry.tex)}return ok}).catch(()=>!1)),enhanced}let lighting=gl3.createTexture(),target2=gl3.TEXTURE_2D;gl3.activeTexture(gl3.TEXTURE8),gl3.bindTexture(target2,lighting),gl3.texImage2D(target2,0,gl3.RGBA,1,1,0,gl3.RGBA,gl3.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),gl3.texParameteri(target2,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(target2,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE);let probe=!!lighting&&gl3.getError()===gl3.NO_ERROR?image("./materials/forest-probe.webp").then(img=>gl3.isContextLost()||img.naturalWidth!==256||img.naturalHeight!==128?!1:(gl3.activeTexture(gl3.TEXTURE8),gl3.bindTexture(target2,lighting),gl3.texImage2D(target2,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,img),gl3.texParameteri(target2,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.generateMipmap(target2),gl3.getError()===gl3.NO_ERROR)).catch(()=>!1):Promise.resolve(!1),surfaces2=Promise.all(SHEETS.map((name,i)=>image("./materials/"+name).then(img=>mount(img,i,textures,initial,448)))).then(v=>v.every(Boolean),()=>!1);return{surfaces:surfaces2,probe,details}}function mossMicroTile(n=128){let s=5421371,R=()=>(s=Math.imul(s,1664525)+1013904223>>>0,s*23283064365e-20),sites3=Array.from({length:256},()=>[.14+.72*R(),.14+.72*R(),.39+.48*R(),Math.PI*2*R(),.72+.56*R(),.3+.7*R(),R()]),heights=new Float32Array(n*n),colour=new Float32Array(n*n),water=new Uint8Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let sx=(x+.5)*16/n,sy=(y+.5)*16/n,ix=Math.floor(sx),iy=Math.floor(sy),relief=0,hue=.153,w=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let k=sites3[(iy+j&15)*16+(ix+i&15)],a2=(sx-ix-i-k[0])*k[4],b=(sy-iy-j-k[1])/k[4],r=Math.hypot(a2,b)/k[2];if(r>1.075)continue;let theta=Math.atan2(b,a2)+k[3],arc=.86+.173*Math.cos(7*theta+4.41*r)+.085*Math.sin(11*theta-r*4.1),q=Math.max(0,1-r/arc),h=q**.62*(.73+.24*Math.cos(theta*3-r*13.9));h>relief&&(relief=h,hue=.205+k[5]*.28+h*.44+.16*Math.cos(theta*7+r*16)*q,w=k[6]>.55&&q>.27&&q<.87&&Math.cos(theta*13.7+r*16.4)>.72?(.28+.72*k[6])*h:0)}let p=y*n+x,fine=(Math.sin(x/n*113.0973+y/n*169.646)+Math.cos(x/n*188.496-y/n*144.513))*.016;heights[p]=relief+fine,colour[p]=hue+fine,water[p]=Math.min(255,w*255)}let a=new Uint8Array(n*n*4),byte=v=>Math.max(0,Math.min(255,Math.round(v)));for(let y=0;y<n;y++)for(let x=0;x<n;x++){let p=y*n+x,dx=heights[y*n+(x+n-1)%n]-heights[y*n+(x+1)%n],dy=heights[(y+n-1)%n*n+x]-heights[(y+1)%n*n+x];a[p*4]=byte(127+dx*99),a[p*4+1]=byte(127+dy*99),a[p*4+2]=byte(colour[p]*255),a[p*4+3]=water[p]}return a}var HERO_Z=285.16,heroSite=[path(HERO_Z)-3.26,floor(HERO_Z)-.19,HERO_Z],heroNear=z=>z>=244&&z<=324,STRIDE16=10,record=18,header=16,magic=1498105905;function decodeHero(buffer,position=heroSite){if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<header||buffer.byteLength>2e5)throw Error("YKH1 byte size");let data=new DataView(buffer);if(data.getUint32(0)!==magic||data.getUint16(4,!0)!==record||data.getUint16(6,!0)!==1)throw Error("YKH1 format");let count=data.getUint32(8,!0),indicesCount=data.getUint32(12,!0);if(!count||count>12e3||indicesCount<3||indicesCount%3!==0||indicesCount>27e3||header+count*record+indicesCount*2!==buffer.byteLength)throw Error("YKH1 counts");let vertices=new Float32Array(count*STRIDE16),indices=new Uint32Array(indicesCount);for(let i=0;i<count;i++){let p=header+i*record,k=i*STRIDE16,x=data.getInt16(p,!0)*.001,y=data.getInt16(p+2,!0)*.001,z=data.getInt16(p+4,!0)*.001;if(Math.abs(x)>3||Math.abs(z)>3||y<-.9||y>3.3)throw Error("YKH1 bounds");vertices[k]=x+position[0],vertices[k+1]=y+position[1],vertices[k+2]=z+position[2];let a=data.getInt16(p+6,!0),b=data.getInt16(p+8,!0),c=data.getInt16(p+10,!0),mag=Math.hypot(a,b,c);if(mag<1e4)throw Error("YKH1 normal");vertices[k+3]=a/mag,vertices[k+4]=b/mag,vertices[k+5]=c/mag;let kind=data.getUint8(p+12);if(kind!==41&&kind!==42&&kind!==43)throw Error("YKH1 material");vertices[k+6]=kind,vertices[k+7]=data.getUint8(p+13)/255,vertices[k+8]=data.getUint16(p+14,!0)/65535,vertices[k+9]=data.getUint16(p+16,!0)/65535}for(let i=0,p=header+count*record;i<indicesCount;i++,p+=2){let j=data.getUint16(p,!0);if(j>=count)throw Error("YKH1 index");indices[i]=j}return{vertices,indices}}async function loadHero(){try{let r=await fetch(new URL("./hero/moss-roots.ykm?v=1",import.meta.url));return r.ok?decodeHero(await r.arrayBuffer()):null}catch{return null}}function program(gl3,vert,frag){let p=gl3.createProgram();for(let[type,source]of[[gl3.VERTEX_SHADER,vert],[gl3.FRAGMENT_SHADER,frag]]){let shader=gl3.createShader(type);if(gl3.shaderSource(shader,source),gl3.compileShader(shader),!gl3.getShaderParameter(shader,gl3.COMPILE_STATUS))throw new Error(gl3.getShaderInfoLog(shader));gl3.attachShader(p,shader),gl3.deleteShader(shader)}if(gl3.linkProgram(p),!gl3.getProgramParameter(p,gl3.LINK_STATUS))throw new Error(gl3.getProgramInfoLog(p));let u2={};for(let i=0;i<gl3.getProgramParameter(p,gl3.ACTIVE_UNIFORMS);i++){let name=gl3.getActiveUniform(p,i).name;u2[name]=gl3.getUniformLocation(p,name)}return{p,u:u2}}function deferredProgram(gl3,extension,vert,frag){let queued=!1,temp=null,value=null,done=!1;function start(){if(!(queued||done||gl3.isContextLost())){if(queued=!0,!extension){try{value=program(gl3,vert,frag)}catch{}done=!0;return}if(temp=gl3.createProgram(),!temp){done=!0;return}for(let[type,source]of[[gl3.VERTEX_SHADER,vert],[gl3.FRAGMENT_SHADER,frag]]){let shader=gl3.createShader(type);if(!shader){gl3.deleteProgram(temp),temp=null,done=!0;return}gl3.shaderSource(shader,source),gl3.compileShader(shader),gl3.attachShader(temp,shader),gl3.deleteShader(shader)}gl3.linkProgram(temp)}}function get(){if(!queued&&!done&&start(),done)return value;if(!temp||!gl3.getProgramParameter(temp,extension.COMPLETION_STATUS_KHR))return null;if(done=!0,!gl3.getProgramParameter(temp,gl3.LINK_STATUS))return gl3.deleteProgram(temp),temp=null,null;let u2={};for(let i=0;i<gl3.getProgramParameter(temp,gl3.ACTIVE_UNIFORMS);i++){let key=gl3.getActiveUniform(temp,i).name;u2[key]=gl3.getUniformLocation(temp,key)}return value={p:temp,u:u2},temp=null,value}return{start,get}}function texels(n){let rgba=new Uint8Array(n*n*4),R=random(93931),sum2=new Float32Array(n*n);for(let cells=8;cells<=n;cells*=2){let LUT=Float32Array.from({length:cells*cells},()=>R()-.5),mask=cells-1,weight=.96/(cells/8)**.53;for(let j=0;j<n;j++){let y=j*cells/n,i=Math.floor(y),a=i*cells,b=(i+1&mask)*cells,t=smooth(0,1,y-i);for(let x=0;x<n;x++){let q=x*cells/n,l=Math.floor(q),r=l+1&mask,k=j*n+x,f4=smooth(0,1,q-l),value=mix(mix(LUT[a+l],LUT[a+r],f4),mix(LUT[b+l],LUT[b+r],f4),t);sum2[k]+=value*weight,cells===128&&(rgba[k*4+2]=(value+.5)*255)}}}for(let i=0;i<n*n;i++)rgba[i*4]=Math.min(255,Math.max(0,127+sum2[i]*133)),rgba[i*4+1]=255*R(),rgba[i*4+3]=255;return rgba}function plants(){let c=document.createElement("canvas");c.width=1024,c.height=1024;let ctx=c.getContext("2d"),R=random(304);ctx.fillStyle=ctx.strokeStyle="white",ctx.lineCap="round";function stroke(x,y,a,b,w){ctx.beginPath(),ctx.moveTo(x,y),ctx.lineTo(a,b),ctx.lineWidth=w,ctx.stroke()}function petal(x,y,a,b,w){let dx=a-x,dy=b-y;ctx.beginPath(),ctx.moveTo(x,y),ctx.quadraticCurveTo(x+dx*.54-w*dy,y+dy*.54+w*dx,a,b),ctx.quadraticCurveTo(x+dx*.38+w*dy,y+dy*.38-w*dx,x,y),ctx.fill()}paintFernFrond(ctx,304);for(let i=0;i<50;i++)R();ctx.save(),ctx.translate(512,0),paintCedarNeedles(ctx,73819),ctx.restore();for(let i=0;i<348;i++)R();let shrub=random(17411);ctx.save(),ctx.translate(6,518),ctx.scale(500/512,500/512),stroke(255,0,254,485,5.3);let limb=(x,y,dx,dy,t)=>[x+dx*t,y+dy*(.42*t+.58*t*t)];for(let j=0;j<9;j++){let y=27+41.9*j+(shrub()-.5)*13,s=j%2?1:-1,dx=s*(126+107*shrub())*(.76+.24*Math.sin((j+.2)*Math.PI/9.4)),dy=39+shrub()*49,end=limb(255,y,dx,dy,1);ctx.beginPath(),ctx.moveTo(255,y),ctx.quadraticCurveTo(255+dx*.5,y+dy*.29,...end),ctx.lineWidth=4.5-.24*j,ctx.stroke();for(let i=0;i<7;i++){let t=(i+.68)/7.55,[x,y0]=limb(255,y,dx,dy,t),side2=i%2?-1:1,L=(42+29*shrub())*(.67+.36*Math.sin(t*Math.PI)),bend2=.43+shrub()*.6,u2=x+s*L*.143,v=y0+side2*L*.255;stroke(x,y0,u2,v,2.1),petal(u2,v,Math.max(9,Math.min(501,u2+s*L*bend2)),Math.max(8,Math.min(505,v+side2*L*(.78-bend2*.36))),.21+shrub()*.077)}petal(end[0],end[1],Math.max(8,Math.min(501,end[0]+s*31)),Math.min(503,end[1]+24),.31)}return petal(254,435,251,505,.25),ctx.restore(),ctx.save(),ctx.translate(512,512),paintTreeSpray(ctx,48317),ctx.restore(),c}function crownPattern(){let c=document.createElement("canvas");c.width=c.height=256;let g=c.getContext("2d");return g.fillStyle=g.strokeStyle="#fff",g.lineCap="round",paintBroadleafCrown(g,798152,1),c}function createRenderer(canvas2){let gl3=canvas2.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!gl3)throw Error("WebGL 2");let sky=program(gl3,skyVertex,skyFragment),terrain2=program(gl3,vertex(),fragment),depth=program(gl3,vertex(!0),depthFragment),finish=program(gl3,skyVertex,finishFragment),optics=null,spray=null,drops=null,coatTier=null,warmStep=!1,parallelShaders=gl3.getExtension("KHR_parallel_shader_compile"),volumePipeline=deferredProgram(gl3,parallelShaders,skyVertex,forestVolumeFragment),airPipeline=deferredProgram(gl3,parallelShaders,airVertex,airFragment),sprayPipeline=deferredProgram(gl3,parallelShaders,sprayVertex,sprayFragment);try{optics=program(gl3,vertex(),waterFragment)}catch{}let phone=matchMedia("(pointer: coarse)").matches||innerWidth<700,edge=phone?1024:2048,maxArea=phone?96e4:198e4,textureLimit=gl3.getParameter(gl3.MAX_TEXTURE_SIZE),developed=1/0,lit=1/0,surfaceDetailed=1/0,detailJob=null,loaded=loadMaterials(gl3,phone),surfaces2=loaded.surfaces.then(ok=>(ok&&(developed=performance.now()),ok)),env=loaded.probe.then(ok=>(ok&&(lit=performance.now()),ok)),T=gl3.TEXTURE_2D,texture=unit13=>{gl3.activeTexture(gl3.TEXTURE0+unit13);let t=gl3.createTexture();return gl3.bindTexture(T,t),t},motion=texture(15),clockGL=()=>performance.now(),riverAt=1/0;gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.texImage2D(T,0,gl3.RGBA,1,1,0,gl3.RGBA,gl3.UNSIGNED_BYTE,new Uint8Array([128,128,0,0]));let currentReady=optics?loadCurrent().then(data=>!data||gl3.isContextLost()||(gl3.activeTexture(gl3.TEXTURE0+15),gl3.bindTexture(T,motion),gl3.texImage2D(T,0,gl3.RGBA,208,641,0,gl3.RGBA,gl3.UNSIGNED_BYTE,data),gl3.getError()!==gl3.NO_ERROR)?!1:(riverAt=clockGL(),!0)).catch(()=>!1):Promise.resolve(!1),ready=Promise.all([surfaces2,env,currentReady]).then(args=>args.every(Boolean));texture(0),gl3.texImage2D(T,0,gl3.RGBA,512,512,0,gl3.RGBA,gl3.UNSIGNED_BYTE,texels(512)),gl3.generateMipmap(T);let mossMap=texture(11),mossJob=null,mossAt=1/0,mossSize=128;gl3.texImage2D(T,0,gl3.RGBA,mossSize,mossSize,0,gl3.RGBA,gl3.UNSIGNED_BYTE,mossMicroTile(mossSize)),gl3.generateMipmap(T);function uploadFoliage(unit13,canvas3,grid){let tex=texture(unit13);try{let pixels=canvas3.getContext("2d").getImageData(0,0,canvas3.width,canvas3.height).data,levels=alphaMipmaps(pixels,canvas3.width,grid,unit13===1);for(let[level,{size,data}]of levels.entries())gl3.texImage2D(T,level,gl3.RGBA,size,size,0,gl3.RGBA,gl3.UNSIGNED_BYTE,data);if(gl3.getError()!==gl3.NO_ERROR)throw Error("Canopy mips")}catch{gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,canvas3),gl3.generateMipmap(T)}return gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),tex}uploadFoliage(1,plants(),2),uploadFoliage(12,crownPattern(),1),texture(3);let sign=document.createElement("canvas");sign.width=512,sign.height=768;let s=sign.getContext("2d");s.fillStyle="white",s.textAlign="center",s.textBaseline="middle",s.font="600 76px serif",s.fillText("太 鼓 岩 →",256,66),s.fillText("← 白谷小屋",256,194),s.font="600 68px serif",s.fillText("白谷小屋",256,322),s.fillText("辻 峠",256,450),s.font="600 64px serif",s.fillText("武家杉・公家杉",256,578),s.fillText("かみなりおんじ",256,706),gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,sign),gl3.generateMipmap(T);let shadow=texture(2);gl3.texImage2D(T,0,gl3.DEPTH_COMPONENT24,edge,edge,0,gl3.DEPTH_COMPONENT,gl3.UNSIGNED_INT,null),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_COMPARE_MODE,gl3.COMPARE_REF_TO_TEXTURE),gl3.texParameteri(T,gl3.TEXTURE_COMPARE_FUNC,gl3.LEQUAL);let target=gl3.createFramebuffer();if(gl3.bindFramebuffer(gl3.FRAMEBUFFER,target),gl3.framebufferTexture2D(gl3.FRAMEBUFFER,gl3.DEPTH_ATTACHMENT,T,shadow,0),gl3.drawBuffers([gl3.NONE]),gl3.readBuffer(gl3.NONE),gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE)throw Error("Depth texture");gl3.bindFramebuffer(gl3.FRAMEBUFFER,null);let scene=gl3.createFramebuffer(),colors=texture(4),distances=texture(5),prevW=0,prevH=0;function frame2(w,h){if(gl3.bindFramebuffer(gl3.FRAMEBUFFER,scene),!(prevW===w&&prevH===h)){for(let n=0;n<2;n++){let id=n?distances:colors;gl3.activeTexture(gl3.TEXTURE4+n),gl3.bindTexture(T,id),n?gl3.texImage2D(T,0,gl3.DEPTH_COMPONENT24,w,h,0,gl3.DEPTH_COMPONENT,gl3.UNSIGNED_INT,null):gl3.texImage2D(T,0,gl3.RGBA8,w,h,0,gl3.RGBA,gl3.UNSIGNED_BYTE,null),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,n?gl3.NEAREST:gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,n?gl3.NEAREST:gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.framebufferTexture2D(gl3.FRAMEBUFFER,n?gl3.DEPTH_ATTACHMENT:gl3.COLOR_ATTACHMENT0,T,id,0)}if(gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE)throw prevW=prevH=0,Error("Scene buffer");prevW=w,prevH=h}}let ms=null,blockedMS=!1,formats=[gl3.RGBA8,gl3.DEPTH_COMPONENT24];function dropMS(){if(ms){gl3.deleteFramebuffer(ms.target);for(let it of ms.buffers)gl3.deleteRenderbuffer(it);ms=null}}function beginMS(w,h,low){if(blockedMS||!fullSampleSurface(w,h,low,scale2))return dropMS(),!1;if(ms?.w===w&&ms?.h===h)return gl3.bindFramebuffer(gl3.FRAMEBUFFER,ms.target),!0;dropMS();try{let count=formats.map(f4=>gl3.getInternalformatParameter(gl3.RENDERBUFFER,f4,gl3.SAMPLES)).every(a=>Array.from(a).includes(2))?2:0;if(!count)throw Error("No supported sample count");ms={target:gl3.createFramebuffer(),buffers:[],w,h,checked:!1},gl3.bindFramebuffer(gl3.FRAMEBUFFER,ms.target);for(let i=0;i<formats.length;i++){let b=gl3.createRenderbuffer();ms.buffers.push(b),gl3.bindRenderbuffer(gl3.RENDERBUFFER,b),gl3.renderbufferStorageMultisample(gl3.RENDERBUFFER,count,formats[i],w,h),gl3.framebufferRenderbuffer(gl3.FRAMEBUFFER,i===0?gl3.COLOR_ATTACHMENT0:gl3.DEPTH_ATTACHMENT,gl3.RENDERBUFFER,b)}if(gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE||gl3.getError())throw Error("Multisample unavailable");return!0}catch{return blockedMS=!0,dropMS(),gl3.bindFramebuffer(gl3.FRAMEBUFFER,scene),!1}}function resolveMS(w,h){if(gl3.bindFramebuffer(gl3.READ_FRAMEBUFFER,ms.target),gl3.bindFramebuffer(gl3.DRAW_FRAMEBUFFER,scene),gl3.blitFramebuffer(0,0,w,h,0,0,w,h,gl3.COLOR_BUFFER_BIT|gl3.DEPTH_BUFFER_BIT,gl3.NEAREST),gl3.bindFramebuffer(gl3.FRAMEBUFFER,scene),!ms.checked){if(gl3.getError())return blockedMS=!0,dropMS(),!1;ms.checked=!0}return!0}let backdrop=null,lastWaterAt=-1/0,rillInView=!1;function releaseBackdrop(){backdrop&&(gl3.deleteFramebuffer(backdrop.buffer),gl3.deleteTexture(backdrop.base),gl3.deleteTexture(backdrop.depth),backdrop=null)}function captureWater(w,h){if(!optics)return!1;try{let resize=!backdrop||backdrop.w!==w||backdrop.h!==h;if(resize){releaseBackdrop();let buffer=gl3.createFramebuffer(),base=texture(9),depth2=texture(10);backdrop={buffer,base,depth:depth2,w,h},gl3.bindFramebuffer(gl3.FRAMEBUFFER,buffer);for(let[unit13,id,format,storage,kind,filter]of[[9,base,gl3.RGBA,gl3.RGBA8,gl3.UNSIGNED_BYTE,gl3.LINEAR],[10,depth2,gl3.DEPTH_COMPONENT,gl3.DEPTH_COMPONENT24,gl3.UNSIGNED_INT,gl3.NEAREST]])gl3.activeTexture(gl3.TEXTURE0+unit13),gl3.bindTexture(T,id),gl3.texImage2D(T,0,storage,w,h,0,format,kind,null),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,filter),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,filter),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.framebufferTexture2D(gl3.FRAMEBUFFER,unit13===9?gl3.COLOR_ATTACHMENT0:gl3.DEPTH_ATTACHMENT,T,id,0);if(gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE)throw Error("Water capture unavailable")}if(gl3.bindFramebuffer(gl3.READ_FRAMEBUFFER,scene),gl3.bindFramebuffer(gl3.DRAW_FRAMEBUFFER,backdrop.buffer),gl3.blitFramebuffer(0,0,w,h,0,0,w,h,gl3.COLOR_BUFFER_BIT|gl3.DEPTH_BUFFER_BIT,gl3.NEAREST),resize&&gl3.getError()!==gl3.NO_ERROR)throw Error("Water capture unsupported");return!0}catch{return releaseBackdrop(),optics=null,!1}finally{gl3.bindFramebuffer(gl3.FRAMEBUFFER,scene)}}function upload({vertices,indices,sections,opaqueCuts,cutOpaque}){let{ordered,opaque}=opaqueCuts?{ordered:indices,opaque:cutOpaque}:packLayers(vertices,indices),vao=gl3.createVertexArray(),v=gl3.createBuffer(),e=gl3.createBuffer();gl3.bindVertexArray(vao),gl3.bindBuffer(gl3.ARRAY_BUFFER,v),gl3.bufferData(gl3.ARRAY_BUFFER,vertices,gl3.STATIC_DRAW),gl3.bindBuffer(gl3.ELEMENT_ARRAY_BUFFER,e),gl3.bufferData(gl3.ELEMENT_ARRAY_BUFFER,ordered,gl3.STATIC_DRAW);for(let i=0;i<3;i++)gl3.enableVertexAttribArray(i),gl3.vertexAttribPointer(i,i===2?4:3,gl3.FLOAT,!1,STRIDE4*4,i*12);let water=indices.length-opaque;return{vao,v,e,opaque,water,sections,opaqueCuts,waterBounds:water?indexedBounds(vertices,ordered,opaque,STRIDE4,.24):null}}function paint(mesh,water=!1){let length=water?mesh.water:mesh.opaque;length&&(gl3.bindVertexArray(mesh.vao),gl3.drawElements(gl3.TRIANGLES,length,gl3.UNSIGNED_INT,water?mesh.opaque*4:0))}function paintVisibleTerrain(mesh,eye,F,R,U,lx,ly){if(!mesh.opaqueCuts){paint(mesh);return}gl3.bindVertexArray(mesh.vao);let first=0,count=0;for(let cut of mesh.opaqueCuts)if(visibleBounds(cut.bounds,eye,F,R,U,lx,ly)){if(count&&cut.first===first+count){count+=cut.count;continue}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*first),first=cut.first,count=cut.count}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*first)}let cache=new Map,detail=new Map,forest2=new Map,mountains=null,anchor=null,scale2=1,lowest=null,summitTask=null,summitData=null,summitIsTerrain=!1,canopyTexture=null,summitCrownData=null,summitTrees=null,diffuseTexture=null,diffuseTask=null,diffuseAt=1/0;function diffuseReady(){return diffuseTask||(diffuseTask=loadDiffuse().then(data=>{if(!data||gl3.isContextLost())return!1;let id=texture(15);return gl3.texImage2D(T,0,gl3.RGBA8,64,277,0,gl3.RGBA,gl3.UNSIGNED_BYTE,data),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.getError()!==gl3.NO_ERROR?(gl3.deleteTexture(id),!1):(diffuseTexture=id,diffuseAt=performance.now(),!0)})),diffuseTask}let scanTexture=null,scanTask=null,scanAt=1/0;function valleyReady(){return scanTask||(scanTask=new Promise(resolve=>{let img=new Image;img.onerror=()=>resolve(!1),img.onload=()=>{if(img.naturalWidth!==LAND_SIZE||img.naturalHeight!==LAND_SIZE||gl3.isContextLost())return resolve(!1);let tex=null;try{tex=texture(10);let colour=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL),premul=gl3.getParameter(gl3.UNPACK_PREMULTIPLY_ALPHA_WEBGL);try{gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),gl3.pixelStorei(gl3.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),gl3.texImage2D(T,0,gl3.RGBA8,gl3.RGBA,gl3.UNSIGNED_BYTE,img)}finally{gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,colour),gl3.pixelStorei(gl3.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premul)}if(gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.generateMipmap(T),gl3.getError()!==gl3.NO_ERROR)throw Error("Summit color upload failed");scanTexture=tex,scanAt=performance.now(),resolve(!0)}catch{tex&&gl3.deleteTexture(tex),resolve(!1)}},img.src=new URL("./terrain/valley-land-scan.webp?v=20261218.3",import.meta.url)})),scanTask}let putCanopy=pixels=>{let mode=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL),last2=canopyTexture;canopyTexture=texture(13);try{if(gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),pixels instanceof Uint8Array?gl3.texImage2D(T,0,gl3.RGBA,256,256,0,gl3.RGBA,gl3.UNSIGNED_BYTE,pixels):gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,pixels),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.generateMipmap(T),gl3.getError()!==gl3.NO_ERROR)throw Error("Canopy texture upload");return last2&&gl3.deleteTexture(last2),!0}catch{return gl3.deleteTexture(canopyTexture),canopyTexture=last2,gl3.bindTexture(T,last2),!1}finally{gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,mode)}},crownsTask=null;function summitReady(){return summitTask||(summitTask=import("./walk-part-G2GKUF27.js").then(api=>api.loadRealSummit()).then(data=>(summitData=data,!!data),()=>!1),crownsTask=summitTask.then(ok=>{if(!ok)return!1;let mesh=summitData,texture2=new Promise(resolve=>{let baked=new Image,fallback=()=>import("./walk-part-NC4VA57T.js").then(api=>gl3.isContextLost()?!1:putCanopy(api.canopyTile(256))).then(resolve,()=>resolve(!1));baked.onerror=fallback,baked.onload=()=>{if(baked.width!==576||baked.height!==576||gl3.isContextLost())return fallback();putCanopy(baked)?resolve(!0):fallback()},baked.fetchPriority="low",baked.src=new URL("./terrain/summit-crowns.webp?v=20261218.3",import.meta.url)}),relief=import("./walk-part-2HZEGLFO.js").then(api=>(summitCrownData=api.summitCanopy(mesh),!0),()=>!1).catch(()=>!1);return Promise.all([texture2,relief])})),summitTask}let horizonWorker=null,horizonData=null,requestedHorizon=!1,hero=null,heroData=null,heroSupport=null,wantHero=null;function heroReady(){return wantHero||(wantHero=loadHero().then(data=>(heroData=data,heroSupport=data,data&&flora.has(28)&&(dispose(flora.get(28)?.mesh),flora.delete(28),anchor=null),!!data))),wantHero}let flora=new Map,floraPack=null,floraTask=null,floraApplied=!1,leafTexture=null,leafBuildAt=1/0,cuticleTexture=null,cuticleAt=1/0,cuticleTask=null;function cuticleReady(){return cuticleTask||(cuticleTask=new Promise(resolve=>{let image2=new Image;image2.onerror=()=>resolve(!1),image2.onload=()=>{if(image2.width!==512||image2.height!==256||gl3.isContextLost())return resolve(!1);let tmp=texture(9),flip=gl3.getParameter(gl3.UNPACK_FLIP_Y_WEBGL),conversion=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL);try{gl3.pixelStorei(gl3.UNPACK_FLIP_Y_WEBGL,!0),gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,image2),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.generateMipmap(T),cuticleTexture=tmp,cuticleAt=performance.now(),resolve(!0)}catch{gl3.deleteTexture(tmp),resolve(!1)}finally{gl3.pixelStorei(gl3.UNPACK_FLIP_Y_WEBGL,flip),gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,conversion)}},image2.src=new URL("./flora/evergreen-cuticle.webp?v=20261220.1",import.meta.url)})),cuticleTask}function loadLeafAtlas(){return new Promise(resolve=>{let img=new Image;img.onload=()=>{if(img.width!==768||img.height!==768){resolve(!1);return}let flip=gl3.getParameter(gl3.UNPACK_FLIP_Y_WEBGL),colour=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL);try{leafTexture=texture(14),gl3.pixelStorei(gl3.UNPACK_FLIP_Y_WEBGL,!0),gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,img),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.generateMipmap(T),leafBuildAt=performance.now(),resolve(!0)}catch{leafTexture=null,resolve(!1)}finally{gl3.pixelStorei(gl3.UNPACK_FLIP_Y_WEBGL,flip),gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,colour)}},img.onerror=()=>resolve(!1),img.src=new URL("./flora/leaf-relief.webp?v=1",import.meta.url)})}function floraReady(){return floraTask||(floraTask=Promise.all([loadFlora(),loadLeafAtlas()]).then(([pack,atlas])=>!pack||!atlas?!1:(floraPack=pack,!0)).catch(()=>!1)),floraTask}function prepareFlora(z,low){if(floraNear(z)&&(floraReady(),cuticleReady()),floraPack&&!floraApplied){for(let[i,m]of cache)(bedding(i*SPAN+.001)||bedding(i*SPAN+SPAN-.001)||bedding(i*SPAN+SPAN*.5))&&(dispose(m),cache.delete(i));for(let m of detail.values())dispose(m);detail.clear(),anchor=null,floraApplied=!0}let k=Math.floor(z/FLORA_SPAN),see=floraApplied&&floraNear(z),margin=low?2:3;for(let[i,o]of flora)(!see||Math.abs(i-k)>margin)&&(dispose(o.mesh),flora.delete(i));if(see)for(let i=k-margin;i<=k+margin;i++){let cheap=Math.abs(i-k)>(low?1:2),entry=flora.get(i);if(entry?.coarse===cheap)continue;entry&&(dispose(entry.mesh),flora.delete(i));let shapes2=packFloraTile(floraPack,i,cheap,groundY,heroSupport);flora.set(i,{coarse:cheap,mesh:shapes2.indices.length?upload(shapes2):null}),anchor=null}}function dispose(mesh){mesh&&(gl3.deleteVertexArray(mesh.vao),gl3.deleteBuffer(mesh.v),gl3.deleteBuffer(mesh.e))}function prefetchHorizon(){if(!(requestedHorizon||typeof Worker!="function")){requestedHorizon=!0;try{let worker2=new Worker(new URL("./horizon-worker.js?v=20261221.2",import.meta.url),{type:"module"});horizonWorker=worker2;let finish2=()=>{worker2.terminate(),horizonWorker===worker2&&(horizonWorker=null)};worker2.onmessage=e=>{mountains||(horizonData=e.data),finish2()},worker2.onerror=finish2,worker2.onmessageerror=finish2}catch{}}}let deadwoodTask=null,deadwoodData=null,deadwood=new Map;function deadwoodReady(){return deadwoodTask||(deadwoodTask=loadDeadwood().then(data=>(deadwoodData=data,!!data))),deadwoodTask}function prepareDeadwood(z){if(deadwoodNear(z)&&deadwoodReady(),!!deadwoodData){for(let[site,part]of deadwood)Math.abs(site.z-z)>31&&(dispose(part),deadwood.delete(site),anchor=null);for(let site of deadwoodSites)if(Math.abs(site.z-z)<29&&!deadwood.has(site)){let mesh=bedDeadwood(deadwoodData,site,groundY);deadwood.set(site,upload(mesh)),anchor=null}}}function plantLayer(sites3,near2,load,place,span){let task=null,geometry=null,tiles=new Map;function ready2(){return task||(task=load().then(data=>(geometry=data,!!data))),task}function prepare2(z){if(near2(z)&&ready2(),!geometry)return;let center=Math.floor(z/span);for(let[tile,parts]of tiles)if(Math.abs(tile-center)>3){for(let part of parts)dispose(part);tiles.delete(tile),anchor=null}for(let tile=center-2;tile<=center+2;tile++){if(tiles.has(tile))continue;let tagged=sites3.filter(site=>Math.floor(site.z/span)===tile),parts=[];for(let side2 of[-1,1]){let shapes2=tagged.filter(site=>Math.sign(site.d)===side2).map(site=>place(geometry,site,groundY));if(!shapes2.length)continue;let vertices=new Float32Array(shapes2.reduce((a,b)=>a+b.vertices.length,0)),indices=new Uint32Array(shapes2.reduce((a,b)=>a+b.indices.length,0)),v=0,i=0;for(let part of shapes2){vertices.set(part.vertices,v);for(let index of part.indices)indices[i++]=index+v/STRIDE4;v+=part.vertices.length}parts.push({...upload({vertices,indices}),bounds:meshBounds(vertices,STRIDE4,.28)})}tiles.set(tile,parts),parts.length&&(anchor=null)}}return{tiles,ready:ready2,prepare:prepare2,span}}let understory2=plantLayer(understorySites,understoryNear,loadUnderstory,placeUnderstory,8),midstory=plantLayer(sites2,midstoryNear,loadMidstory,placeMidstory,11),living=plantLayer(livingSites,livingNear,loadLivingWood,placeLivingWood,12),stone=plantLayer(rockSites,rockNear,loadSculptedRocks,placeSculptedRock,9),evergreen=plantLayer(evergreenSites,evergreenNear,loadEvergreen,placeEvergreen,8),arches=plantLayer(mossBoughSites,mossBoughNear,loadMossBoughs,placeMossBough,14),firstGranite=plantLayer(ikoiwaSites,ikoiwaNear,loadIkoiwa,placeIkoiwa,14),copperTree=plantLayer(himesharaSites,himesharaNear,loadHimeshara,placeHimeshara,13),shelves=plantLayer(canopyBankSites,canopyBankNear,loadCanopyBank,placeCanopyBank,11),wetFerns=plantLayer(wetFernSites,wetFernNear,loadWetFern,placeWetFern,9),creekWood=plantLayer(creekWoodSites,creekWoodNear,loadCreekWood,placeCreekWood,12),windTree=plantLayer(windTreeSites,windTreeNear,loadWindTree,placeWindTree,14),summitSnag=plantLayer(snagSites,snagNear,loadSnag,placeSnag,14),ravineBough=plantLayer(ravineBoughSites,ravineBoughNear,loadRavineBough,placeRavineBough,13),plantLayers=[understory2,midstory,living,stone,evergreen,arches,firstGranite,copperTree,shelves,wetFerns,creekWood,windTree,summitSnag,ravineBough],rootedTrees=null,treeTask=null;function landmarkTreesReady(){return treeTask||(treeTask=loadYakusugi().then(p=>{if(p){rootedTrees=p;for(let[i,m]of cache)if(yakusugiChunk(i,SPAN)){dispose(m),cache.delete(i);let tiles=forest2.get(i)||[];for(let{mesh,shadow:shadow2}of tiles)dispose(mesh),shadow2&&dispose(shadow2);forest2.delete(i)}anchor=null}return!!p})),treeTask}let lateTrees=null,lateTask=null;function namedTreesReady(){return lateTask||(lateTask=loadNamedTrees().then(p=>{if(p){lateTrees=p;for(let[i,m]of cache)if(namedTreesChunk(i,SPAN)){dispose(m),cache.delete(i);for(let{mesh,shadow:shadow2}of forest2.get(i)||[])dispose(mesh),shadow2&&dispose(shadow2);forest2.delete(i)}anchor=null}return!!p})),lateTask}let queuedTiles=new Map,worker=null,workerTried=!1,pendingTile=null,walkZ=null,epoch=0,workerEpoch=-1,readyConfig=[null,null,null];function prebuild(z,center){if(z<17||z>=543||typeof Worker!="function")return;if(!workerTried){workerTried=!0;try{worker=new Worker(new URL("./route-worker.js?v=20261221.2",import.meta.url),{type:"module"}),worker.onmessage=({data})=>{if(pendingTile?.i===data.i&&pendingTile?.epoch===data.epoch&&(pendingTile=null),!(!data.mesh||data.epoch!==epoch||cache.has(data.i)||walkZ===null||Math.abs(data.i-Math.floor(walkZ/SPAN))>3)){for(let i of queuedTiles.keys())Math.abs(i-Math.floor(walkZ/SPAN))>3&&queuedTiles.delete(i);queuedTiles.size>=2&&queuedTiles.delete(queuedTiles.keys().next().value),queuedTiles.set(data.i,data.mesh)}},worker.onerror=()=>{worker?.terminate(),worker=null,pendingTile=null,queuedTiles.clear()}}catch{worker=null}}if(!worker)return;let config=[floraPack,rootedTrees,lateTrees];if(config.some((it,i)=>it!==readyConfig[i])&&(readyConfig=config,epoch++,queuedTiles.clear(),pendingTile=null),workerEpoch!==epoch&&(worker.postMessage({type:"set",epoch,flora:config[0],rooted:config[1],named:config[2]}),workerEpoch=epoch),!pendingTile){let next=preloadNext(center,z,walkZ,cache).find(i=>!queuedTiles.has(i));next!==void 0&&(pendingTile={i:next,epoch},worker.postMessage({type:"tile",...pendingTile}))}walkZ=z}function prepare(z,low){yakusugiNear(z)&&landmarkTreesReady(),namedTreesNear(z)&&namedTreesReady(),prepareDeadwood(z);for(let layer of plantLayers)layer.prepare(z);heroNear(z)&&heroReady(),!hero&&heroData&&heroNear(z)&&(hero=upload(heroData),heroData=null,anchor=null),prepareFlora(z,low);let center=Math.floor(z/SPAN);for(let[i,mesh]of cache)Math.abs(i-center)>2&&(dispose(mesh),cache.delete(i));for(let[i,tiles2]of forest2)if(!cache.has(i)||Math.abs(i-center)>2){for(let{mesh,shadow:shadow2}of tiles2)dispose(mesh),shadow2&&dispose(shadow2);forest2.delete(i)}prebuild(z,center);for(let i=center-2;i<=Math.min(23,center+2);i++)if(!cache.has(i)){let tile=queuedTiles.get(i)||buildRouteTile(i,floraPack,rootedTrees,lateTrees);queuedTiles.delete(i),cache.set(i,upload(tile.solid));let sides2=[];for(let side2 of tile.sides)sides2.push({bounds:side2.bounds,mesh:upload(side2),shadow:side2.shadow.indices.length?upload(side2.shadow):null});forest2.set(i,sides2)}z>450&&!summitIsTerrain&&summitReady(),ridgePrep(z)&&!mountains&&!summitData&&prefetchHorizon();let realPreview=readyRidge(z)&&summitData;if((realPreview||fallbackRidge(z))&&(!mountains||realPreview&&!summitIsTerrain)){horizonWorker&&(horizonWorker.terminate(),horizonWorker=null);let detail2=summitData;dispose(mountains),mountains=upload(detail2?partitionRelief(detail2):horizonData||landscape()),summitIsTerrain=!!detail2,horizonData=null,summitData=null}if(readyRidge(z)&&summitIsTerrain&&summitCrownData&&(summitTrees&&dispose(summitTrees),summitTrees=upload(summitCrownData),summitCrownData=null),low!==lowest){for(let mesh of detail.values())dispose(mesh);detail.clear(),lowest=low}let tiles=detailWindow(z,low);for(let[i,mesh]of detail)tiles.includes(i)||(dispose(mesh),detail.delete(i));for(let i of tiles)if(!detail.has(i)){let shapes2=addPathLeafDrift(addDuff(closeDetail(i,low,floraPack),i,low),i,low);if(shapes2.indices.length){let mesh=upload(shapes2);mesh.bounds=meshBounds(shapes2.vertices,STRIDE4,.64),detail.set(i,mesh)}else detail.set(i,null)}}let wired=new WeakSet,samplerLayout=[["grain",0],["foliage",1],["shade",2],["lettering",3],["colorBuffer",4],["zBuffer",5],["surfaceColor",6],["surfaceRelief",7],["probeMap",8],["beforeColor",9],["cuticleMap",9],["volumeMap",9],["beforeDepth",10],["valleyLand",10],["mossMicro",11],["crownAlpha",12],["canopyMap",13],["leafAtlas",14],["skyAccess",15],["motionMap",15]];function use({p,u:u2},time,still=!1){if(gl3.useProgram(p),!wired.has(p)){for(let[name,unit13]of samplerLayout)u2[name]&&gl3.uniform1i(u2[name],unit13);wired.add(p)}u2.time&&gl3.uniform1f(u2.time,time),u2.canopyAvailable&&gl3.uniform1f(u2.canopyAvailable,canopyTexture?1:0),u2.leafInk&&gl3.uniform1f(u2.leafInk,leafTexture?still?1:smooth(0,230,performance.now()-leafBuildAt):0),u2.anchor&&gl3.uniform3fv(u2.anchor,anchor)}function shadows(z,time){let local=Math.round(z/6)*6;if(!(anchor&&anchor[2]===local)){anchor=[path(local),floor(local)+3,local],gl3.bindFramebuffer(gl3.FRAMEBUFFER,target),gl3.viewport(0,0,edge,edge),gl3.clear(gl3.DEPTH_BUFFER_BIT),use(depth,time),gl3.enable(gl3.POLYGON_OFFSET_FILL),gl3.polygonOffset(1.1,2);for(let[i,mesh]of cache)Math.abs(i*SPAN+SPAN/2-local)<46&&paint(mesh);for(let[i,tiles]of forest2)if(Math.abs(i*SPAN+SPAN/2-local)<32)for(let{shadow:shadow2}of tiles)shadow2&&paint(shadow2);for(let[i,mesh]of detail)mesh&&Math.abs(DETAIL_SPAN*(i+.5)-local)<(lowest?10:17)&&paint(mesh);hero&&Math.abs(HERO_Z-local)<31&&paint(hero);for(let layer of plantLayers)for(let[tile,parts]of layer.tiles)if(Math.abs(layer.span*(tile+.5)-local)<18)for(let mesh of parts)paint(mesh);for(let[site,mesh]of deadwood)Math.abs(site.z-local)<28&&paint(mesh);for(let[i,o]of flora)o.mesh&&Math.abs(FLORA_SPAN*(i+.5)-local)<(lowest?16:24)&&paint(o.mesh);gl3.disable(gl3.POLYGON_OFFSET_FILL),gl3.bindFramebuffer(gl3.FRAMEBUFFER,null)}}function mossReady(){return mossJob||(mossJob=new Promise(resolve=>{let img=new Image;img.onerror=()=>resolve(!1),img.onload=()=>{if(img.naturalWidth!==512||img.naturalHeight!==512||gl3.isContextLost())return resolve(!1);let last2=mossMap,mode=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL),next=texture(11);try{if(gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,img),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.REPEAT),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.REPEAT),gl3.generateMipmap(T),gl3.getError()!==gl3.NO_ERROR)throw Error("Moss texture decode");mossMap=next,gl3.deleteTexture(last2),mossAt=performance.now(),resolve(!0)}catch{gl3.deleteTexture(next),gl3.bindTexture(T,last2),resolve(!1)}finally{gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,mode)}},img.src=new URL("./materials/moss-stems.png?v=20261224.2",import.meta.url)})),mossJob}function detailsReady(){return detailJob||(detailJob=loaded.details().then(ok=>(ok&&(surfaceDetailed=performance.now()),ok))),detailJob}let air=null,airMesh=null,airKey="";function drawForestAir(z,eye,low,uniforms){let rooms=airRoomAt(z);if(!rooms.length){airMesh&&dispose(airMesh),airMesh=null,airKey="";return}if(air||(air=airPipeline.get()),!air)return;let key=rooms.map(r=>r[0]).join(":")+(low?"L":"H");key!==airKey&&(airMesh&&dispose(airMesh),airMesh=upload(packAir(rooms,groundY,random,!low)),airKey=key),uniforms(air),gl3.uniform3fv(air.u.eye,eye),gl3.enable(gl3.BLEND),gl3.blendFuncSeparate(gl3.SRC_ALPHA,gl3.ONE_MINUS_SRC_ALPHA,gl3.ONE,gl3.ONE_MINUS_SRC_ALPHA),gl3.depthMask(!1),paint(airMesh),gl3.depthMask(!0),gl3.disable(gl3.BLEND)}let volumeRenderer=null,volumeSurface=null,volumeTried=!1;function drawVolume(z,eye,low,opened,w,h,moss,applyView){if(!(z>21&&z<533&&opened<.99)||(!volumeTried&&!volumeRenderer&&(volumeRenderer=volumePipeline.get()),!volumeRenderer))return null;let ratio=low?.42:.51,W=Math.max(2,Math.floor(w*ratio)),H=Math.max(2,Math.floor(h*ratio));if(!volumeSurface||volumeSurface.w!==W||volumeSurface.h!==H){volumeSurface&&(gl3.deleteFramebuffer(volumeSurface.buffer),gl3.deleteTexture(volumeSurface.image));let image2=texture(9),buffer=gl3.createFramebuffer();if(volumeSurface={buffer,image:image2,w:W,h:H},gl3.texImage2D(T,0,gl3.RGBA8,W,H,0,gl3.RGBA,gl3.UNSIGNED_BYTE,null),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.NEAREST),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.NEAREST),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.bindFramebuffer(gl3.FRAMEBUFFER,buffer),gl3.framebufferTexture2D(gl3.FRAMEBUFFER,gl3.COLOR_ATTACHMENT0,T,image2,0),gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE)return gl3.bindFramebuffer(gl3.FRAMEBUFFER,null),gl3.deleteFramebuffer(buffer),gl3.deleteTexture(image2),volumeSurface=null,volumeRenderer=null,volumeTried=!0,null}return gl3.bindFramebuffer(gl3.FRAMEBUFFER,volumeSurface.buffer),gl3.bindVertexArray(null),gl3.viewport(0,0,W,H),gl3.disable(gl3.DEPTH_TEST),applyView(volumeRenderer),gl3.uniform3fv(volumeRenderer.u.eye,eye),gl3.uniform1f(volumeRenderer.u.garden,moss),gl3.uniform1f(volumeRenderer.u.lowCost,low?1:0),gl3.drawArrays(gl3.TRIANGLES,0,3),volumeSurface}function draw(view3,time){let{z,offset,step,yaw,pitch,still=!1}=view3,assetFade=(at,duration,now=performance.now())=>Number.isFinite(at)?still?1:smooth(0,duration,now-at):0;if(!warmStep&&time>0&&z>=.08){warmStep=!0;let jobs=[airPipeline,sprayPipeline,volumePipeline],idle=fn=>typeof requestIdleCallback=="function"?requestIdleCallback(fn,{timeout:620}):setTimeout(fn,120);if(parallelShaders)for(let job of jobs)job.start();else jobs.forEach((job,i)=>setTimeout(()=>idle(job.start),i*180))}surfaceDetailNear(z)&&detailsReady(),diffuseNear(z)&&diffuseReady(),mossBakeNear(z)&&mossReady(),valleyLandNear(z)&&(summitData||summitIsTerrain)&&valleyReady();let low=phone||scale2<.735;prepare(z,low);let w=Math.max(1,canvas2.clientWidth),h=Math.max(1,canvas2.clientHeight),d=Math.min(devicePixelRatio,Math.sqrt(maxArea/(w*h)))*scale2,{width,height}=view3.capture?photoSurface(w,h,phone,textureLimit):{width:Math.max(1,Math.round(w*d)),height:Math.max(1,Math.round(h*d))};(canvas2.width!==width||canvas2.height!==height)&&(canvas2.width=width,canvas2.height=height),gl3.enable(gl3.DEPTH_TEST),shadows(z,time),frame2(width,height);let msaa=beginMS(width,height,low);msaa&&gl3.enable(gl3.SAMPLE_ALPHA_TO_COVERAGE),gl3.viewport(0,0,width,height),gl3.clear(gl3.DEPTH_BUFFER_BIT);let opened=smooth(534,550,z),moss=band(246,282,365,405,z),a=heading(z)+yaw,tilt=Math.max(-1.42,Math.min(1.42,pitch+cameraRise(z))),[sa,ca,st,ct]=[Math.sin(a),Math.cos(a),Math.sin(tilt),Math.cos(tilt)],F=[sa*ct,st,ca*ct],R=[ca,0,-sa],U=[-sa*st,ct,-ca*st],eye=[path(z)+offset,floor(z)+1.56+step,z],focal=focalFor(w,h,view3.zoom);function viewUniforms(shader){use(shader,time,still);let u2=shader.u;gl3.uniform3fv(u2.forward,F),gl3.uniform3fv(u2.rightDir,R),gl3.uniform3fv(u2.upDir,U),gl3.uniform2f(u2.lens,focal*h/w,focal),gl3.uniform1f(u2.openness,opened),u2.forestMood&&gl3.uniform1f(u2.forestMood,band(239,269,326,391,z)),u2.riverAir&&gl3.uniform1f(u2.riverAir,band(14,29,77,114,z))}gl3.bindVertexArray(null),viewUniforms(terrain2),gl3.uniform3fv(terrain2.u.eye,eye),gl3.uniform1f(terrain2.u.cuticleMix,cuticleTexture?assetFade(cuticleAt,360):0),gl3.activeTexture(gl3.TEXTURE9),gl3.bindTexture(T,cuticleTexture),gl3.uniform1f(terrain2.u.coverageAA,msaa?1:0),gl3.uniform1f(terrain2.u.diffuseMix,diffuseTexture?assetFade(diffuseAt,780):0),gl3.activeTexture(gl3.TEXTURE15),gl3.bindTexture(T,diffuseTexture||motion),gl3.uniform1f(terrain2.u.valleyMix,summitIsTerrain&&scanTexture?assetFade(scanAt,620):0),scanTexture&&(gl3.activeTexture(gl3.TEXTURE10),gl3.bindTexture(T,scanTexture)),gl3.uniform1f(terrain2.u.shadowStep,1/edge),gl3.uniform1f(terrain2.u.garden,moss),gl3.uniform2f(terrain2.u.detailFade,low?7:11,low?10:20),gl3.uniform1f(terrain2.u.materialMix,assetFade(developed,410)),gl3.uniform1f(terrain2.u.fineTier,low?0:1),gl3.uniform1f(terrain2.u.bakedMoss,assetFade(mossAt,630)),gl3.uniform1f(terrain2.u.surfaceDetail,assetFade(surfaceDetailed,510)),gl3.uniform1f(terrain2.u.probeMix,assetFade(lit,410));let sorted=[...cache.keys()].sort((x,y)=>Math.abs(SPAN*x+SPAN/2-z)-Math.abs(SPAN*y+SPAN/2-z)),water=[];for(let i of sorted){let dz=i*SPAN+SPAN*.5-z;if(Math.abs(dz)>61||dz*ca<-19-Math.abs(sa)*34)continue;let m=cache.get(i);z>224&&z<326?paintVisibleTerrain(m,eye,F,R,U,focal*h/w,focal):paint(m),m.water&&visibleBounds(m.waterBounds,eye,F,R,U,focal*h/w,focal)&&water.push(m);for(let tile of forest2.get(i)??[])canopyVisible(tile.bounds,eye,F,R,U,focal*h/w,focal)&&paint(tile.mesh)}let nearest=[...detail.keys()].sort((x,y)=>Math.abs(DETAIL_SPAN*(x+.5)-z)-Math.abs(DETAIL_SPAN*(y+.5)-z));for(let i of nearest){if((DETAIL_SPAN*(i+.5)-z)*ca<-8-Math.abs(sa)*11)continue;let near2=detail.get(i);near2&&visibleBounds(near2.bounds,eye,F,R,U,focal*h/w,focal)&&paint(near2)}for(let layer of plantLayers)for(let parts of layer.tiles.values())for(let mesh of parts)visibleBounds(mesh.bounds,eye,F,R,U,focal*h/w,focal)&&paint(mesh);hero&&Math.abs(HERO_Z-z)<29&&(HERO_Z-z)*ca>-9-Math.abs(sa)*6&&paint(hero);for(let[site,mesh]of deadwood)(site.z-z)*ca>-6-Math.abs(sa)*5&&paint(mesh);for(let[i,o]of flora)o.mesh&&(FLORA_SPAN*(i+.5)-z)*ca>-9-Math.abs(sa)*12&&paint(o.mesh);if(mountains&&(summitIsTerrain?readyRidge(z):fallbackRidge(z))){if(mountains.sections){gl3.bindVertexArray(mountains.vao);let start=0,count=0;for(let range3 of mountains.sections)if(visibleRelief(range3,eye,F,R,U,focal*h/w,focal)){if(count&&range3.first===start+count){count+=range3.count;continue}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*start),start=range3.first,count=range3.count}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*start)}else paint(mountains);summitTrees&&paint(summitTrees)}if(gl3.bindVertexArray(null),gl3.depthFunc(gl3.LEQUAL),gl3.depthMask(!1),viewUniforms(sky),gl3.uniform3fv(sky.u.eye,eye),gl3.uniform1f(sky.u.lowSky,low?1:0),gl3.drawArrays(gl3.TRIANGLES,0,3),gl3.depthMask(!0),gl3.depthFunc(gl3.LESS),msaa&&(gl3.disable(gl3.SAMPLE_ALPHA_TO_COVERAGE),!resolveMS(width,height))){draw(view3,time);return}if(rillInView=z>256&&z<294&&water.length>0,water.length){lastWaterAt=performance.now(),captureWater(width,height)?(gl3.activeTexture(gl3.TEXTURE9),gl3.bindTexture(T,backdrop.base),gl3.activeTexture(gl3.TEXTURE10),gl3.bindTexture(T,backdrop.depth),viewUniforms(optics),gl3.uniform3fv(optics.u.eye,eye),gl3.uniform1f(optics.u.reflectionTier,low?0:1),gl3.activeTexture(gl3.TEXTURE15),gl3.bindTexture(T,motion),gl3.uniform1f(optics.u.motionMix,assetFade(riverAt,220,clockGL())),gl3.uniform1f(optics.u.probeMix,assetFade(lit,410))):(gl3.useProgram(terrain2.p),gl3.activeTexture(gl3.TEXTURE9),gl3.bindTexture(T,cuticleTexture)),gl3.enable(gl3.BLEND),gl3.blendFuncSeparate(gl3.SRC_ALPHA,gl3.ONE_MINUS_SRC_ALPHA,gl3.ONE,gl3.ONE_MINUS_SRC_ALPHA),gl3.depthMask(!1);for(let i=water.length-1;i>=0;i--)paint(water[i],!0);gl3.depthMask(!0),gl3.disable(gl3.BLEND)}else z>182&&backdrop&&performance.now()-lastWaterAt>10500&&releaseBackdrop();nearCascadeSpray(z)?(spray||(spray=sprayPipeline.get()),spray&&((!drops||coatTier!==low)&&(drops&&dispose(drops),drops=upload(cascadeSpray(!low)),coatTier=low),viewUniforms(spray),gl3.uniform3fv(spray.u.eye,eye),gl3.enable(gl3.BLEND),gl3.blendFuncSeparate(gl3.SRC_ALPHA,gl3.ONE_MINUS_SRC_ALPHA,gl3.ONE,gl3.ONE_MINUS_SRC_ALPHA),gl3.depthMask(!1),paint(drops),gl3.depthMask(!0),gl3.disable(gl3.BLEND))):drops&&(dispose(drops),drops=null),drawForestAir(z,eye,low,viewUniforms);let volume2=drawVolume(z,eye,low,opened,width,height,moss,viewUniforms);gl3.bindFramebuffer(gl3.FRAMEBUFFER,null),gl3.bindVertexArray(null),gl3.disable(gl3.DEPTH_TEST),gl3.viewport(0,0,width,height),viewUniforms(finish),gl3.uniform3fv(finish.u.eye,eye),gl3.uniform2f(finish.u.texel,1/width,1/height),gl3.uniform1f(finish.u.garden,moss),gl3.uniform1f(finish.u.lowCost,low?1:0),gl3.uniform1f(finish.u.volumeAvailable,volume2?1:0),gl3.uniform2f(finish.u.volumeSize,volume2?.w??1,volume2?.h??1),gl3.activeTexture(gl3.TEXTURE9),gl3.bindTexture(T,volume2?.image??null),gl3.drawArrays(gl3.TRIANGLES,0,3)}function preparePhoto(z){let tasks=[];z>21&&tasks.push(detailsReady()),diffuseNear(z)&&tasks.push(diffuseReady()),readyRidge(z)&&tasks.push(summitReady().then(ok=>ok?valleyReady():!1),crownsTask),heroNear(z)&&tasks.push(heroReady()),(floraNear(z)||evergreenNear(z))&&tasks.push(floraReady(),cuticleReady()),mossBakeNear(z)&&tasks.push(mossReady()),yakusugiNear(z)&&tasks.push(landmarkTreesReady()),namedTreesNear(z)&&tasks.push(namedTreesReady()),deadwoodNear(z)&&tasks.push(deadwoodReady());for(let[near2,part]of[[understoryNear,understory2],[midstoryNear,midstory],[livingNear,living],[rockNear,stone],[evergreenNear,evergreen],[mossBoughNear,arches],[ikoiwaNear,firstGranite],[himesharaNear,copperTree],[canopyBankNear,shelves],[wetFernNear,wetFerns],[creekWoodNear,creekWood],[windTreeNear,windTree],[snagNear,summitSnag],[ravineBoughNear,ravineBough]])near2(z)&&tasks.push(part.ready());return Promise.allSettled(tasks)}return{draw,ready,preparePhoto,activeRill:()=>rillInView,waterOptics:()=>!!(optics&&backdrop),volumeLight:()=>!!(volumeRenderer&&volumeSurface),antialiasSamples:()=>ms?.checked?2:0,detailsReady,mossReady,diffuseReady,currentReady,heroReady,deadwoodReady,understoryReady:understory2.ready,midstoryReady:midstory.ready,livingReady:living.ready,stoneReady:stone.ready,evergreenReady:evergreen.ready,mossBoughReady:arches.ready,cuticleReady,ikoiwaReady:firstGranite.ready,creekWoodReady:creekWood.ready,ravineBoughReady:ravineBough.ready,himesharaReady:copperTree.ready,canopyBankReady:shelves.ready,landmarkTreesReady,namedTreesReady,summitReady,valleyReady,floraReady,showsRealSummit:z=>readyRidge(z)&&summitIsTerrain,quality(factor){scale2=factor}}}var WATER_SEED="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noEuSS8DSdHp0hbNOq//sod3CIJhtr1q22icJYYso9Gw1SiRklLqfiqELQxNnqctha87+chohq5MqKjkqikPYVRBvZKZozwmUTXJQX1lazEI/DToEBeMOhurqlObPyDbQIPDKdqgTbvgkJFQ0RhpsRAY/Qb9OlMIEiBdtNNAeREXroxRjema+bxWLNtpIJL2ZqjI8VEbPGk5ne70z873kID8eTZWgw302VsQNRd1nYjS5AQPG6sk5C7vQc7EoklSSw8LpimPDr2y8lr352CA62g1LDDjestfGzHsu9NaTPFLIj27KLm8rHawtXTtI9GHca32/haOXPVrhN5p4zxl6a8Za680h0shMTAHIRrKccwADTuPZ5CZCGESBEQHe57kYYrLspEJ0eTrFoLhM0If/xFJPwthZgTn6sJP3894o0PXhIzMBphJhIQBTR3Z0Ghp16MHrFiBjDG0e7ySGlb5czpOrYGpmwAcSYCkbdqmrGmZnZ72YApmYIkeRHdq3FHMHCSbukFHH4396saFRaarNd8t6y14aqCkoL8UDWX76lSXppkktyS4SUoHk8IS938f7s99SG5OCkway+TFbLViu6JQDASMGQrGAKHYKIEYGevFdV6zLvXd0vpbnzBFxp1FtM022h8CU6tr7SBNA7NLS1EcidRsZHjxN0U0d2vwWbMus/uLsvGD371g7VJGPFABkFO6HIWAliRAQ3eW1YQXBKam/Gijwxdas7XwpTMMtoN8bkM/CDxQUlFWqi/eklopniJfBSUR1XwpmruV4aSHZ26GNRGktoKCmrEwVearOqWJ3Gg0WZIazaT9nrEg+H0nOEv81YSySGQQcCEazsDz////fkUwgCxA0IXLPGlltHhcD/xO9l4kMmCSosXKDEhkyVdgZPLo7XYjIFQUdiMlQdd2c9U2FNd8LBkeEIINNOnOXDpk9Yto8LgmgIByKiif9Ubsvyn9RkPktMtScEug3MjxZ2NtdlpfFp8jHzO/m66ppScEtiPejMpQnkoTdA5e";var BASE={brook:.54,fall:.63,ford:.73,seep:.24},WATER_SECTIONS=Object.freeze({fall:"water-fall",ford:"water-ford",seep:"water-moss"});function upcomingWater(z){return z<68?"fall":z<166?"ford":z>204&&z<297?"seep":null}var WIND_SECTIONS=Object.freeze({canopy:"wind-canopy",ridge:"wind-ridge"});function upcomingWind(z){return z>442&&z<514?["canopy","ridge"]:z>=514?["ridge"]:z>103?["canopy"]:[]}var{sin:sin39,cos:cos38,hypot:hypot33,sqrt,PI:PI22}=Math;function localSource(z,offset,yaw,sx,sz,span=.66){let dx=sx-path(z)-offset,dz=sz-z,side2=dx*cos38(yaw)-dz*sin39(yaw);return span*side2/hypot33(dx,dz,2.65)}function channel(z,yaw,offset,start,x,gain,rawBrightness,floor2=980,span=.54){let pan=localSource(z,offset,yaw,path(start)+x,start,span);return{gain,pan,hz:mix(floor2,rawBrightness,clamp(sqrt(gain/.59),0,1))}}function soundField(z,yaw,offset=0){let absolute=heading(z)+yaw,fallReach=band(11,32,41,65,z),fordReach=band(107,130,138,163,z),bridge=band(46,64,78,101,z),brookReach=1-smooth(84,126,z),seepReach=band(251.6,266.2,276.4,290.2,z),forest2=band(145,216,436,510,z),birdCover=Math.max(forest2,.52*band(89,99,111,121,z)),exposed=smooth(503,549,z),creekX=mix(-4.75,5.9,smooth(48,94,z))+.75*sin39(z*.17-1)-offset*.07,nearBank=clamp(1-.064*(hypot33(creekX-offset,1)-4.75),.73,1.2),sheltered=1-.22*bridge-.21*fallReach,upper=smooth(271.5,277.4,z),rippleZ=mix(270.53,278.39,upper),rippleX=seepBed(rippleZ).x,seepNear=clamp((4.44/hypot33(rippleX-offset,(z-rippleZ)*.28,1.36))**.72,.65,1.21),crest=Math.max(0,1-Math.abs(z-rippleZ)/2.95);return{brook:channel(z,absolute,offset,z+2.4,creekX,BASE.brook*brookReach*nearBank*sheltered,3760,980),fall:channel(z,absolute,offset,37.4,-7.1,BASE.fall*fallReach*(1-.084*offset),2550,720),ford:channel(z,absolute,offset,134.1,-1.15,BASE.ford*fordReach*(1-.055*offset),4920,1250),seep:channel(z,absolute,offset,rippleZ,rippleX,BASE.seep*seepReach*seepNear*(.82+.22*crest),5080+510*crest,1430,.66),canopy:{gain:.146*forest2,hz:1940,pan:.105*sin39(.33+z*.02-absolute)},ridge:{gain:.178*exposed,hz:1620,pan:.143*sin39(.77-absolute)},forest:forest2,birdCover,exposed,wind:mix(.019,.059,exposed)}}function stitchLoop(data,from,to,overlap){if(!Number.isInteger(from)||!Number.isInteger(to)||!Number.isInteger(overlap)||from<0||to>data.length||overlap<2||to-from<3*overlap)return new Float32Array(0);let f4=new Float32Array(to-from-overlap);for(let i=0;i<f4.length-overlap;i++)f4[i]=data[from+overlap+i];for(let i=0;i<overlap;i++){let theta=i/(overlap-1)*PI22/2;f4[f4.length-overlap+i]=data[to-overlap+i]*cos38(theta)+data[from+i]*sin39(theta)}return f4}function footSurface(z,offset=0){return boardwalkAt(z)||onKuguriTimber(z,path(z)+offset,path)?"wood":stoneTreadAt(z)||z>130.13&&z<137.34||z>=548?"stone":"soil"}function stepContact(before,after){if(!Number.isFinite(before)||!Number.isFinite(after)||after<=before||after-before>PI22)return!1;let bottom=3*PI22/4;return Math.floor((after-bottom)/PI22)>Math.floor((before-bottom)/PI22)}function birdAnchor(z,offset,azimuth,distance){let a=heading(z)+azimuth;return{x:path(z)+offset+distance*sin39(a),z:z+distance*cos38(a)}}function birdBalance(z,offset,yaw,anchor){return localSource(z,offset,heading(z)+yaw,anchor.x,anchor.z,.48)}var VARIANTS={wood:5,stone:5,soil:6},clamp8=(x,a,b)=>Math.max(a,Math.min(b,x)),seed=n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296;function buildFootstepSamples(rate,surface2,variant=0){if(!VARIANTS[surface2]||rate<8e3||rate>192e3)return new Float32Array(0);let R=seed(97211+variant*4817+VARIANTS[surface2]*1899+surface2.charCodeAt(0)*931),wood=surface2==="wood",stone=surface2==="stone",len=(wood?.152:stone?.146:.179)+R()*.043,dst=new Float32Array(Math.floor(rate*len)),pitch=(wood?87:stone?133:68)*(1+(R()-.5)*.29),grains=Array.from({length:wood?3:stone?5:9},(_,i)=>({start:.002+(.018+R()*.011)*i+(R()-.5)*.006,length:.009+R()*(wood?.016:.028),hit:(.36+.64*R())*(1-i*.052)})),lp=0,grain=0,peak=0;for(let i=1;i<dst.length-1;i++){let t=i/rate,u2=R()*2-1,ratio=(t+1e-4)/len;lp+=(u2-lp)*Math.min(.4,(wood?390:stone?1200:670)*Math.PI*2/rate),grain+=(u2-grain)*Math.min(.64,(wood?1e3:stone?2620:1810)*Math.PI*2/rate);let attack=Math.min(1,t/(wood?.006:.008)),compression=Math.exp(-t/(wood?.031:stone?.021:.044)),resonance=wood?.64*sin40(t*6.283*pitch)+.26*sin40(t*6.283*pitch*1.66):.24*sin40(t*6.283*pitch)+.09*sin40(t*6.283*pitch*1.43),small=0;for(let g of grains){let q=(t-g.start)/g.length;q>0&&q<1&&(small+=g.hit*sin40(Math.PI*q)**1.75*Math.exp(-q*1.6))}let contact=(.42*lp+resonance)*attack*compression+(.69*grain-.24*lp)*small*(wood?.16:stone?.28:.37),tail=1-clamp8((ratio-.78)/.22,0,1);dst[i]=contact*tail,peak=Math.max(peak,Math.abs(dst[i]))}if(peak){let amplitude=(wood?.096:stone?.085:.079)*(.83+R()*.26);for(let i=1;i<dst.length-1;i++)dst[i]*=amplitude/peak}return dst}var{sin:sin40}=Math,footVariants=VARIANTS,surfaces=["wood","soil","stone"];function recordedStepSpans(rate,frames){if(rate<8e3||rate>192e3||!Number.isFinite(frames))return[];let clip=Math.round(.275*rate);return surfaces.flatMap((surface2,s)=>Array.from({length:6},(_,i)=>{let from=Math.round((.16+(s*6+i)*.365)*rate);return{surface:surface2,index:i,from,to:from+clip}})).filter(v=>v.to<=frames)}var CALLS=[[.2,2.7],[3.16499,3.19],[6.61998,3.55],[10.43497,3.14],[13.83995,1.7],[15.80494,1.7]],CALL_END=CALLS.at(-1)[0]+CALLS.at(-1)[1];function soundscape(onInterrupted,volume2=100){let AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Web Audio");let ctx=new AC,master=ctx.createGain(),level=ctx.createGain(),limiter=ctx.createDynamicsCompressor(),gainFor=percent=>(Math.min(100,Math.max(0,percent))/100)**1.6;limiter.threshold.value=-12,limiter.knee.value=12,limiter.ratio.value=5,limiter.attack.value=.009,limiter.release.value=.18,level.gain.value=gainFor(volume2),limiter.connect(level),level.connect(master),master.gain.value=0,master.connect(ctx.destination);let goal=new WeakMap;function drive(parameter,value,at,constant,epsilon=.001){let previous=goal.get(parameter);(previous===void 0||Math.abs(previous-value)>epsilon||value===0&&previous!==0)&&(parameter.setTargetAtTime(value,at,constant),goal.set(parameter,value))}let noise2=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),samples2=noise2.getChannelData(0);for(let i=0;i<samples2.length;i++)samples2[i]=Math.random()*2-1;function airBand(frequency,Q){let wave=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();return wave.buffer=noise2,wave.loop=!0,filter.type="bandpass",filter.frequency.value=frequency,filter.Q.value=Q,gain.gain.value=0,wave.connect(filter),filter.connect(gain),gain.connect(limiter),wave.start(0,Math.random()*3.5),(value,t)=>drive(gain.gain,value,t,.49,16e-5)}let air=airBand(235,.91),leaves2=airBand(470,.79),birdsGain=ctx.createGain(),birdTone=ctx.createBiquadFilter();birdTone.type="highshelf",birdTone.frequency.value=3290,birdTone.gain.value=-2.4,birdsGain.gain.value=.93,birdsGain.connect(birdTone),birdTone.connect(limiter);let nextBird=1/0,nextLayer=0,birdCountry=!1,lastPhrase=-1,riverBuffer,riverJob,birdBank,birdJob,activeBird,stepJob,realSteps,windJobs=new Map,windBuffers=new Map,windArrived=new Map,closeBuffers=new Map,closeJobs=new Map,failedClose=new Set,retryAt=new Map,retries=new Set;function recoverable(error){let status=error?.status;return error instanceof TypeError||error?.name==="TimeoutError"||error?.name==="AbortError"||status===429||status>=500}function allowRetry(key,error){!retries.has(key)&&recoverable(error)&&retryAt.set(key,ctx.currentTime+5.8)}function takeRetry(key,t){let after=retryAt.get(key);return after===void 0||t<after?!1:(retryAt.delete(key),retries.add(key),!0)}let seedJob,seedMain,seedFall,intent=0,started2=!1,fade,releaseRoute,activeTime=0,previousZ=null,jumpedAt=-1/0,stepBanks=new Map,recentSteps=new Set;async function read(name,revision="",priority="auto",timeout=7e3){let file=new URL("./sound/"+name+".m4a"+(revision?"?v="+revision:""),import.meta.url),response=await fetch(file,{credentials:"omit",priority,signal:AbortSignal.timeout?.(timeout)});if(!response.ok)throw Object.assign(Error("Field recording unavailable"),{status:response.status});return ctx.decodeAudioData(await response.arrayBuffer())}function loopBuffer(raw,range3,only){let r=raw.sampleRate,left=Math.round((range3?.[0]??0)*r)+Math.round(.05*r),right=Math.min(raw.length,Math.round((range3?.[1]??raw.duration)*r))-Math.round(.062*r),channels=only===void 0?Math.min(2,raw.numberOfChannels):1,out=Array.from({length:channels},(_,k)=>stitchLoop(raw.getChannelData(only??k),left,right,Math.round(.72*r)));if(!out[0].length)throw Error("Incomplete water recording");let buffer=ctx.createBuffer(1,out[0].length,r),y=buffer.getChannelData(0);for(let i=0;i<y.length;i++)y[i]=channels===2?.5*(out[0][i]+out[1][i]):out[0][i];return buffer}function prepareSeed(){return seedJob||(seedJob=(async()=>{let packed=Uint8Array.from(atob(WATER_SEED),v=>v.charCodeAt(0)),raw=await ctx.decodeAudioData(packed.buffer);if(raw.numberOfChannels!==2||raw.duration<5)throw Error("Short water fallback unavailable");return seedMain=loopBuffer(raw,void 0,0),seedFall=loopBuffer(raw,void 0,1),!0})()),seedJob}function getRiver(priority="high"){return riverJob??=read("brook-start","1",priority,13400).catch(error=>{if(seedMain&&(error?.name==="TimeoutError"||error?.name==="AbortError"))throw error;return read("river","","low",8900)}).then(raw=>riverBuffer=loopBuffer(raw)).catch(error=>{throw riverJob=null,seedMain&&allowRetry("brook",error),error})}function prepareCloseWater(key){return key?(closeJobs.has(key)||closeJobs.set(key,read(WATER_SECTIONS[key],"1","auto",9800).then(raw=>(closeBuffers.set(key,loopBuffer(raw)),!0)).catch(error=>(failedClose.add(key),allowRetry("water/"+key,error),!1))),closeJobs.get(key)):Promise.resolve(!0)}function prepareWind(key){windJobs.has(key)||windJobs.set(key,read(WIND_SECTIONS[key],"1","low",12e3).then(raw=>{windBuffers.set(key,loopBuffer(raw)),windArrived.set(key,ctx.currentTime)}).catch(error=>(allowRetry("wind/"+key,error),!1)))}function prepareSteps(){stepJob||(stepJob=read("steps-field","2","low",11200).then(raw=>{let spans=recordedStepSpans(raw.sampleRate,raw.length);if(spans.length!==18)throw Error("Incomplete recorded footsteps");let next=new Map,source=raw.getChannelData(0);for(let{surface:surface2,from,to}of spans){let b=ctx.createBuffer(1,to-from,raw.sampleRate),y=b.getChannelData(0);y.set(source.subarray(from,to));for(let i=0;i<64;i++)y[i]*=i/64,y[y.length-1-i]*=i/64;next.has(surface2)||next.set(surface2,[]),next.get(surface2).push(b)}realSteps=next}).catch(()=>{stepJob=null}))}function prepareBirds(){function complete(buffer){if(buffer.duration<CALL_END-.004)throw Error("Incomplete bird recording");return buffer}birdJob||(birdJob=read("birds-yakushima","1","low",11e3).then(complete).catch(error=>{if(recoverable(error)&&!retries.has("birds"))throw error;return read("birds-phrases","","low",9400).then(complete)}).then(buffer=>{birdBank=buffer}).catch(error=>(allowRetry("birds",error),!1)))}function fieldLayer(resolve){let filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();filter.type="lowpass",filter.Q.value=.54,filter.frequency.value=1950,gain.gain.value=0,filter.connect(gain),pan?(gain.connect(pan),pan.connect(limiter)):gain.connect(limiter);let active=null,quiet=1/0;function retire(entry,at){entry&&(entry.input.gain.setTargetAtTime(0,at,.17),entry.node.stop(at+.9))}function open(buffer,at){let node=ctx.createBufferSource(),input=ctx.createGain();node.buffer=buffer,node.loop=!0,input.gain.value=0,node.connect(input),input.connect(filter),node.onended=()=>{node.disconnect(),input.disconnect()},node.start(at,Math.random()*buffer.duration),input.gain.setTargetAtTime(1,at,.19);let prev=active;active={node,input,buffer},retire(prev,at)}return(mix12,t,redirect=!1)=>{if(mix12.gain>.0015){quiet=t;let buffer=resolve();buffer&&active?.buffer!==buffer&&open(buffer,t)}else active&&t-quiet>3.45&&(retire(active,t),active=null);drive(filter.frequency,mix12.hz,t,redirect?.22:.37,26),pan&&drive(pan.pan,mix12.pan,t,redirect?.18:.34,.012);let floor2=mix12.gain<.0015?0:mix12.gain,fade2=redirect?floor2<.002?.18:.29:.49;drive(gain.gain,floor2,t,fade2)}}let wet=Object.fromEntries(["brook","fall","ford","seep"].map(k=>[k,fieldLayer(()=>closeBuffers.get(k)||(k==="fall"?seedFall:null)||riverBuffer||seedMain)])),breeze=Object.fromEntries(["canopy","ridge"].map(k=>[k,fieldLayer(()=>windBuffers.get(k))]));function birdCall(at,yaw,forest2,z,position){let R=Math.random,i=lastPhrase<0?Math.floor(CALLS.length*R()):(lastPhrase+1+Math.floor((CALLS.length-1)*R()))%CALLS.length;lastPhrase=i;let[offset,length]=CALLS[i],end=at+length,first=at+.109,node=ctx.createBufferSource(),voice=ctx.createGain(),cut=ctx.createGain(),pan=ctx.createStereoPanner?.(),azimuth=(R()<.5?-1:1)*(.48+R()*.9),anchor=birdAnchor(z,position,azimuth,10.5+R()*6.7),strength=(.62+.16*R())*(.49+.51*Math.sqrt(forest2))*(z<122?.7:1);voice.gain.setValueAtTime(0,at),voice.gain.linearRampToValueAtTime(strength,first),voice.gain.setValueAtTime(strength,end-.225),voice.gain.linearRampToValueAtTime(0,end-.015),node.buffer=birdBank,node.connect(voice),voice.connect(cut),pan?(pan.pan.value=birdBalance(z,position,yaw,anchor),cut.connect(pan),pan.connect(birdsGain)):cut.connect(birdsGain);let call={node,cut,pan,anchor,until:end};return activeBird=call,node.onended=()=>{node.disconnect(),voice.disconnect(),cut.disconnect(),pan?.disconnect(),activeBird===call&&(activeBird=null)},node.start(at,offset,length),end+6.8+R()*6.75}function endBird(immediately){nextBird=1/0,birdCountry=!1;let call=activeBird;if(!call)return;activeBird=null;let now=ctx.currentTime,v=call.cut.gain;immediately?v.setValueAtTime(0,now):v.setTargetAtTime(0,now,.012),call.node.stop(immediately?now:now+.094)}let lastStep=new Map,stepGain=ctx.createGain();stepGain.gain.value=.32,stepGain.connect(limiter);let footCursor=0,footSides=[-.077,.077].map(p=>{let pan=ctx.createStereoPanner?.();return pan?(pan.pan.value=p,pan.connect(stepGain),pan):stepGain});function step(t,z,offset){let s=footSurface(z,offset),recorded=realSteps?.get(s),total=recorded?.length??footVariants[s],previous=lastStep.get(s),i=previous===void 0?Math.floor(Math.random()*total):(previous+1+Math.floor(Math.random()*(total-1)))%total;lastStep.set(s,i);let buffer=recorded?.[i];if(!buffer){let key=s+i;if(!stepBanks.has(key)){let samples3=buildFootstepSamples(ctx.sampleRate,s,i),bank=ctx.createBuffer(1,samples3.length,ctx.sampleRate);bank.getChannelData(0).set(samples3),stepBanks.set(key,bank)}buffer=stepBanks.get(key)}let node=ctx.createBufferSource();node.buffer=buffer,node.connect(footSides[footCursor]),recentSteps.add(node),footCursor^=1,node.onended=()=>{node.disconnect(),recentSteps.delete(node)},node.start(t+.008)}function useMediaRoute(){try{let route=navigator.audioSession;if(!route||route.type==="playback")return;let previous=route.type;route.type="playback",releaseRoute=()=>{route.type==="playback"&&(route.type=previous)}}catch{}}function release(){try{releaseRoute?.()}catch{}releaseRoute=null,ctx.state!=="closed"&&ctx.suspend().catch(()=>{})}function stop(immediately=!1){intent++,started2=!1,clearTimeout(fade),endBird(immediately||ctx.state!=="running");let now=ctx.currentTime;for(let node of recentSteps)node.stop(immediately?now:now+.09);master.gain.cancelScheduledValues(now),immediately||ctx.state!=="running"?(master.gain.setValueAtTime(0,now),release()):(master.gain.setTargetAtTime(0,now,.026),fade=setTimeout(release,176))}async function play(z,yaw,offset=0){let token=++intent;clearTimeout(fade),useMediaRoute();let timer2;try{if(await Promise.race([ctx.resume(),new Promise((_,reject)=>{timer2=setTimeout(()=>reject(new Error("Audio output not ready")),1700)})]),token!==intent)return;if(ctx.state!=="running")throw Error("Audio output not running");clearTimeout(timer2);for(let key of failedClose)closeJobs.delete(key),retryAt.delete("water/"+key);failedClose.clear();let priorityWater=upcomingWater(z)??"ford";retryAt.delete("brook");let essential=getRiver();try{!riverBuffer&&!seedMain?await Promise.any([essential,prepareSeed()]):essential.catch(()=>{})}catch(error){if(token!==intent)return;if(!await prepareCloseWater(priorityWater))throw error;riverBuffer=closeBuffers.get(priorityWater)}if(token!==intent)return;if(ctx.state!=="running")throw Error("Audio output interrupted");nextLayer=0,nextBird=1/0,birdCountry=!1,activeTime=ctx.currentTime,previousZ=z,jumpedAt=-1/0,update(z,yaw,offset);let now=ctx.currentTime;master.gain.cancelScheduledValues(now),master.gain.setTargetAtTime(.84,now,.14),started2=!0,prepareCloseWater(upcomingWater(z)).then(()=>{token===intent&&prepareSteps()})}finally{clearTimeout(timer2)}}ctx.addEventListener("statechange",()=>{started2&&ctx.state!=="running"&&(stop(!0),onInterrupted?.())});function update(z,yaw,offset=0,contact=!1){let t=ctx.currentTime;if(contact&&step(t,z,offset),t<nextLayer)return;nextLayer=t+.11,previousZ!==null&&Math.abs(z-previousZ)>11&&(jumpedAt=t),previousZ=z;let redirect=t-jumpedAt<.68,field=soundField(z,yaw,offset);for(let[name,driveLayer]of Object.entries(wet))driveLayer(field[name],t,redirect);z<104&&takeRetry("brook",t)&&getRiver("low").catch(()=>{});let nextWater=upcomingWater(z);nextWater&&(takeRetry("water/"+nextWater,t)&&(closeJobs.delete(nextWater),failedClose.delete(nextWater)),closeJobs.has(nextWater)||prepareCloseWater(nextWater));for(let key of upcomingWind(z))takeRetry("wind/"+key,t)&&windJobs.delete(key),windJobs.has(key)||prepareWind(key);z>86&&z<520&&(takeRetry("birds",t)&&(birdJob=null),birdJob||prepareBirds());for(let[name,driveLayer]of Object.entries(breeze))driveLayer(field[name],t,redirect);let ridgeIn=smooth(0,2.1,t-(windArrived.get("ridge")??1/0)),canopyIn=smooth(0,2.1,t-(windArrived.get("canopy")??1/0)),textured=Math.max(canopyIn*field.forest,ridgeIn*field.exposed),phase2=t-activeTime,breath=.62+.23*Math.sin(phase2*.51)+.105*Math.sin(phase2*1.26+.4)+.045*Math.sin(phase2*.127+1.5);air(field.wind*breath*(1-.61*textured),t),leaves2((.0025+.0055*field.forest+.005*field.exposed)*(.61+.39*breath)*(1-.69*textured),t),activeBird&&t>=activeBird.until&&(activeBird=null),activeBird?.pan&&drive(activeBird.pan.pan,birdBalance(z,offset,yaw,activeBird.anchor),t,.33,.012);let was=birdCountry;birdCountry=field.birdCover>(was?.22:.33),birdCountry?was||(nextBird=t+1.55+1.45*Math.random()):nextBird=1/0,birdCountry&&t>=nextBird&&!activeBird&&birdBank&&(nextBird=birdCall(t+.047,yaw,field.birdCover,z,offset))}function setVolume(percent){level.gain.setTargetAtTime(gainFor(percent),ctx.currentTime,.052)}return{play,stop,update,setVolume}}import{bootDevice,bootDrawing,bootFirstFrame,bootMaterials,bootSlides,paintOpportunity}from"./loading.js?v=1";var elevationAttribution="produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.",terrainAttribution=elevationAttribution+" / "+scanAttribution;function withTerrainAttribution(jpeg){let note=new TextEncoder().encode(terrainAttribution),bytes=note.byteLength+2;return new Blob([jpeg.slice(0,2),new Uint8Array([255,254,bytes>>8,bytes&255]),note,jpeg.slice(2)],{type:"image/jpeg"})}var $=selector=>document.querySelector(selector);for(let label of document.querySelectorAll("[data-terrain-credit]"))label.textContent=terrainAttribution;var canvas=$("#scene"),pad=$("#pad"),body=document.body,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,view2={z:0,offset:0,yaw:0,pitch:0,step:0,zoom:1},keys=new Set,lookPoints=new Map,moves=["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"],renderer,started=!1,slides=!1,viewing=!1,automatic=!1,stage=-1,look=null,stick=null,pinch=null,targetLens=1,paces=[1,2,4],pace=0,along=0,side=0,clock=0,last=0,prevDraw=-1,phase=0,activeUntil=0,sound=null,audible=!1,requested=!1,audioAttempt=0,photoUrl="",timer,quality=1,slowFrames=0,lateFrames=0,samples=0,settled=0;function announce(name,note=""){clearTimeout(timer);let message=$("#notice");if(message.textContent=name,note){let small=document.createElement("small");small.textContent=note,message.append(small)}message.classList.add("active"),timer=setTimeout(()=>message.classList.remove("active"),3800)}function auto(on){automatic=on&&!slides&&view2.z<552,$("#auto").setAttribute("aria-pressed",String(automatic)),$("#auto span").textContent=view2.z>=552?"最初へ":automatic?"止まる":"自動歩行",$("#auto use").setAttribute("href",automatic?"#ic-pause":view2.z>=552?"#ic-map":"#ic-play")}function stopStick(){along=side=0,stick=null,$("#pad i").style.transform=""}function halt(){stopStick(),keys.clear(),look=null,pinch=null,lookPoints.clear(),auto(!1),view2.step=0}function face(){view2.yaw=view2.pitch=0,$("#compassNeedle").style.transform="rotate(0rad)",activeUntil=performance.now()+320}function aim(x,y){view2.yaw=(view2.yaw+x)%(2*Math.PI),view2.pitch=clamp(view2.pitch+y,-1.36,1.36),$("#compassNeedle").style.transform="rotate("+-view2.yaw+"rad)",activeUntil=performance.now()+350}function updateStage(force=!1){let i=STOPS.reduce((a,s,k)=>s.z<=view2.z?k:a,0);if($("#travel").value=view2.z,stage===i&&!force)return;stage=i,body.classList.toggle("summit",i===STOPS.length-1);let stop=STOPS[i];$("#route").dataset.stage=i,$("#route").setAttribute("aria-label",stop.name+"・ルートを開く"),$("#place").textContent=stop.name,Array.from($("#stops").children).forEach((b,j)=>b.setAttribute("aria-current",String(i===j))),profileStops.forEach((dot,j)=>dot.classList.toggle("current",i===j)),slides&&($("#still").alt=stop.name+"の3D風景",$("#still").src="./views/"+i+".jpg?v=22",$("#previous").disabled=i===0,$("#next").textContent=i===STOPS.length-1?"最初へ":"次へ"),(view2.z===552||$("#auto span").textContent==="最初へ")&&auto(!1),started&&(stage>0||force)&&announce(stop.name,stop.note)}function jump(i){let stop=STOPS[i];halt(),face(),setLens(1,!0),view2.z=stop.z,view2.offset=0,(stop.yaw||stop.pitch)&&aim(stop.yaw,stop.pitch),updateStage(!0),prevDraw=-1}function showSlides(){slides||(slides=!0,halt(),setViewing(!1),renderer=null,body.classList.add("slides"),canvas.hidden=!0,$("#still").hidden=!1,$("#fallback").hidden=!1,bootSlides(),$("#helpTitle").textContent="静止画での散策",$("#helpDialog p").textContent="「次へ」「前へ」で"+STOPS.length+"地点を巡れます。地図から好きな地点へ移動できます。3Dで歩くにはWebGL 2対応のブラウザで開いてください。",muteSound(!0),setVolumePanel(!1),updateStage(!0))}function switchAuto(){if(canWalk()){if(view2.z===552){jump(0);return}keys.clear(),stopStick(),auto(!automatic)}}function openModal(id){halt(),setVolumePanel(!1),$(id).showModal()}var svgNS="http://www.w3.org/2000/svg",xy=z=>[10+z/552*340,87-(floor(z)-floor(0))/(floor(552)-floor(0))*72],guide=$("#profile"),coords=Array.from({length:93},(_,i)=>xy(i*552/92).join(",")).join(" ");guide.querySelector("polyline").setAttribute("points",coords);guide.querySelector("polygon").setAttribute("points","10,89 "+coords+" 350,89");var profileStops=STOPS.map((s,i)=>{let dot=document.createElementNS(svgNS,"circle"),[x,y]=xy(s.z);return dot.setAttribute("cx",x),dot.setAttribute("cy",y),dot.setAttribute("r","3"),[1,2,4].includes(i)&&dot.classList.add("water-stop"),guide.append(dot),dot});for(let[i,stop]of STOPS.entries()){let b=document.createElement("button"),label=document.createElement("span"),name=document.createElement("b"),note=document.createElement("small");name.textContent=stop.name,note.textContent=stop.note,label.append(name,note),b.append(label),b.addEventListener("click",()=>{$("#routeDialog").close(),jump(i)}),$("#stops").append(b)}for(let dialog of document.querySelectorAll("dialog"))dialog.querySelector("[data-close]").addEventListener("click",()=>dialog.close()),dialog.addEventListener("click",e=>{let r=dialog.getBoundingClientRect();e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)&&dialog.close()}),dialog.addEventListener("close",()=>{last=0,prevDraw=-1,started&&!slides&&(viewing&&dialog.id==="photoDialog"?$("#viewPhoto"):canvas).focus({preventScroll:!0})});$("#start").addEventListener("click",()=>{started=!0,body.classList.remove("cover"),slides||canvas.focus({preventScroll:!0}),setTimeout(()=>$("#hint").classList.add("faded"),6700),last=0,prevDraw=-1});$("#previous").addEventListener("click",()=>jump(Math.max(0,stage-1)));$("#next").addEventListener("click",()=>jump((stage+1)%STOPS.length));$("#help").addEventListener("click",()=>openModal("#helpDialog"));$("#route").addEventListener("click",()=>openModal("#routeDialog"));$("#auto").addEventListener("click",switchAuto);$("#speed").addEventListener("click",()=>{pace=(pace+1)%paces.length,$("#speed span").textContent=paces[pace]+"×",$("#speed").setAttribute("aria-label","自動歩行の速度："+paces[pace]+"倍")});$("#center").addEventListener("click",face);var lensButton=$("#lens"),lensValue=$("#lensValue");function setLens(value,immediate=!1){targetLens=boundedLens(value),(immediate||reduced)&&(view2.zoom=targetLens);let label=lensLabel(targetLens);lensValue.textContent!==label&&(lensValue.textContent=label,lensButton.setAttribute("aria-label","画角 "+label+"。押すと切り替え")),activeUntil=performance.now()+360,prevDraw=-1}lensButton.addEventListener("click",()=>setLens(nextLens(targetLens)));var audioButton=$("#audio"),volumeSlider=$("#volume"),volumeToggle=$("#volumeToggle"),volumePanel=$("#volumePanel"),volumeKey="yakushima-walk.volume",volume=100;try{let saved=localStorage.getItem(volumeKey);saved!==null&&/^(?:[0-9]{1,2}|100)$/.test(saved)&&(volume=Number(saved))}catch{}function displayVolume(){let percent=volume+"%";$("#volumeValue").textContent=percent,volumeSlider.setAttribute("aria-valuetext",percent)}volumeSlider.value=volume;displayVolume();function setVolumePanel(open){volumePanel.hidden=!open,volumeToggle.setAttribute("aria-expanded",String(open))}volumeToggle.addEventListener("click",()=>setVolumePanel(volumePanel.hidden));document.addEventListener("pointerdown",e=>{!volumePanel.hidden&&!volumePanel.contains(e.target)&&!volumeToggle.contains(e.target)&&setVolumePanel(!1)});volumeSlider.addEventListener("input",()=>{volume=volumeSlider.valueAsNumber,displayVolume(),sound?.setVolume(volume)});volumeSlider.addEventListener("change",()=>{try{localStorage.setItem(volumeKey,String(volume))}catch{}});function showAudio(on){audible=on,audioButton.setAttribute("aria-pressed",String(on)),audioButton.removeAttribute("aria-busy"),audioButton.title="自然音のオン・オフ",$("#audio use").setAttribute("href",on?"#ic-volume":"#ic-muted")}function muteSound(immediately=!1){audioAttempt++,requested=!1,sound?.stop(immediately),showAudio(!1)}function interrupted(){audioAttempt++,requested=!1,showAudio(!1),announce("自然音が止まりました","音のボタンを押すと、もう一度再生できます。")}audioButton.addEventListener("click",async()=>{if(requested){muteSound();return}requested=!0;let attempt=++audioAttempt;audioButton.setAttribute("aria-busy","true"),audioButton.title="自然音を準備中（もう一度押すと中止）",$("#audio use").setAttribute("href","#ic-audio-loading");try{sound??=soundscape(interrupted,volume),await sound.play(view2.z,view2.yaw,view2.offset),attempt===audioAttempt&&showAudio(!0)}catch{if(attempt!==audioAttempt)return;muteSound(!0),announce("自然音を再生できません","もう一度タップしてみてください。")}});var photoPending=!1;$("#photo").addEventListener("click",async()=>{if(!renderer||photoPending||slides)return;halt();let imageView={...view2,still:!0},frameClock=clock,locationName=STOPS[stage]?.name||"白谷雲水峡";photoPending=!0;let photoButtons=[$("#photo"),$("#viewPhoto")];for(let button of photoButtons)button.setAttribute("aria-busy","true"),button.title="風景を準備中",button.querySelector("use").setAttribute("href","#ic-audio-loading");let timer2;try{if(renderer.preparePhoto){let budget=imageView.z>525?2180:imageView.z>233&&imageView.z<389?1530:630;await Promise.race([renderer.preparePhoto(imageView.z),new Promise(resolve=>{timer2=setTimeout(resolve,budget)})])}if(slides)return;renderer.quality(1);try{try{renderer.draw({...imageView,capture:!0},frameClock)}catch{renderer.draw(imageView,frameClock)}}finally{renderer.quality(quality),prevDraw=-1}let fromTerrain=renderer.showsRealSummit(imageView.z),blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.95));if(!blob||slides){slides||announce("撮影できませんでした");return}photoUrl&&URL.revokeObjectURL(photoUrl),$("#photoTerrainCredit").hidden=!fromTerrain,photoUrl=URL.createObjectURL(fromTerrain?withTerrainAttribution(blob):blob),$("#snapshot").src=photoUrl,$("#save").href=photoUrl,$("#save").download="屋久島-"+locationName+"-"+Date.now()+".jpg",openModal("#photoDialog")}catch{announce("撮影できませんでした","景色が表示されてから、もう一度お試しください。")}finally{clearTimeout(timer2),photoPending=!1;for(let button of photoButtons)button.removeAttribute("aria-busy"),button.title="風景を撮る",button.querySelector("use").setAttribute("href","#ic-photo")}});function canLook(){return started&&!slides&&!document.querySelector("dialog[open]")}function canWalk(){return canLook()&&!viewing}function setViewing(next){next&&!canLook()||next!==viewing&&(halt(),setVolumePanel(!1),viewing=next,body.classList.toggle("viewing",next),$("#observerControls").hidden=!next,started&&!slides&&canvas.focus({preventScroll:!0}),prevDraw=-1)}$("#viewPhoto").addEventListener("click",()=>$("#photo").click());window.addEventListener("keydown",e=>{if(e.code==="Escape"&&!volumePanel.hidden){e.preventDefault(),setVolumePanel(!1),volumeToggle.focus();return}if(!(!canLook()||e.metaKey||e.altKey||e.ctrlKey||e.target===volumeSlider)){if(e.code==="KeyH"&&!e.repeat){e.preventDefault(),setViewing(!viewing);return}if(viewing&&e.code==="Escape"){e.preventDefault(),setViewing(!1);return}if(viewing&&(moves.includes(e.code)||e.code==="Space"&&!e.target.closest("button"))){e.preventDefault();return}e.code==="Space"&&!e.target.closest("button")?(e.preventDefault(),e.repeat||switchAuto()):moves.includes(e.code)?(e.preventDefault(),automatic&&auto(!1),keys.add(e.code)):e.code==="KeyQ"||e.code==="KeyE"?(e.preventDefault(),keys.add(e.code)):e.code==="Escape"?halt():e.code==="KeyR"?face():e.code==="KeyZ"&&!e.repeat&&(e.preventDefault(),setLens(nextLens(targetLens)))}});window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",halt);document.addEventListener("visibilitychange",()=>{halt(),last=0,document.hidden&&sound&&muteSound(!0)});window.addEventListener("pagehide",()=>{sound&&muteSound(!0)});var touchGeometry=pts=>({x:(pts[0].x+pts[1].x)*.5,y:(pts[0].y+pts[1].y)*.5,span:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)}),normalizedPoint=(p,r)=>({x:(p.x-r.left)/r.width,y:(p.y-r.top)/r.height});function zoomFromPoint(before,after,to,r){let t=clamp(view2.pitch+cameraRise(view2.z),-1.42,1.42),delta2=zoomAnchor(normalizedPoint(before,r),normalizedPoint(after,r),view2.zoom,to,t,r.width,r.height);aim(delta2.yaw,delta2.pitch),setLens(to,!0)}canvas.addEventListener("pointerdown",e=>{if(!canLook()||e.button!==0||lookPoints.size>=2||lookPoints.size&&(e.pointerType!=="touch"||look?.type!=="touch"))return;canvas.setPointerCapture(e.pointerId),canvas.focus({preventScroll:!0});let p={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY};if(lookPoints.set(e.pointerId,p),lookPoints.size===1){look=p;return}let shape2=touchGeometry([...lookPoints.values()]);setLens(view2.zoom,!0),pinch={...shape2,initial:shape2.span,zoom:view2.zoom}});canvas.addEventListener("pointermove",e=>{let p=lookPoints.get(e.pointerId);if(!p)return;if(pinch){p.x=e.clientX,p.y=e.clientY;let next=touchGeometry([...lookPoints.values()]);if(pinch.initial<12&&next.span>=12){pinch={...next,initial:next.span,zoom:view2.zoom};return}let to=pinchLens(pinch.zoom,pinch.initial,next.span);zoomFromPoint(pinch,next,to,canvas.getBoundingClientRect()),pinch={...pinch,...next};return}let scale2=Math.min(.008,3.28/Math.min(innerWidth,innerHeight))*dragGain(view2.zoom);aim((p.x-e.clientX)*scale2,(e.clientY-p.y)*scale2),p.x=e.clientX,p.y=e.clientY});canvas.addEventListener("wheel",e=>{if(!canLook()||e.ctrlKey||e.metaKey||pinch||!e.deltaY)return;e.preventDefault();let point3={x:e.clientX,y:e.clientY},pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);zoomFromPoint(point3,point3,boundedLens(view2.zoom*Math.exp(clamp(-pixels*.00165,-.28,.28))),canvas.getBoundingClientRect())},{passive:!1});pad.addEventListener("pointerdown",e=>{!canWalk()||stick!==null||(auto(!1),pad.setPointerCapture(e.pointerId),stick=e.pointerId,steer(e))});function steer(e){if(stick!==e.pointerId)return;let b=pad.getBoundingClientRect(),r=b.width*.32,dx=(e.clientX-b.left-b.width*.5)/r,dy=(e.clientY-b.top-b.height*.5)/r,f4=Math.max(1,Math.hypot(dx,dy));side=Math.abs(dx/f4)<.14?0:dx/f4,along=Math.abs(dy/f4)<.1?0:-dy/f4,$("#pad i").style.transform="translate("+side*r+"px,"+-along*r+"px)"}pad.addEventListener("pointermove",steer);for(let type of["pointerup","pointercancel","lostpointercapture"])pad.addEventListener(type,e=>{stick===e.pointerId&&stopStick()}),canvas.addEventListener(type,e=>{lookPoints.delete(e.pointerId)&&(pinch=null,look=lookPoints.values().next().value??null)});canvas.addEventListener("webglcontextlost",e=>{e.preventDefault(),showSlides()});window.addEventListener("resize",()=>{prevDraw=-1,activeUntil=performance.now()+400});function frame(now){if(slides)return;if(document.hidden||document.querySelector("dialog[open]")){last=0,requestAnimationFrame(frame);return}let dt=last?Math.min((now-last)/1e3,.25):0;last=now,clock+=dt;let axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b)),direction=automatic?1:clamp(along+axis("KeyW","KeyS")+axis("ArrowUp","ArrowDown"),-1,1),across2=automatic?0:clamp(side+axis("KeyD","KeyA")+axis("ArrowRight","ArrowLeft"),-1,1),turn=axis("KeyE","KeyQ");turn&&aim(dt*turn*1.64*dragGain(view2.zoom),0);let walking=started&&!!(direction||across2),nextZoom=lensFrame(view2.zoom,targetLens,dt,reduced),moving=walking||turn||look||nextZoom!==view2.zoom||now<activeUntil;if(view2.zoom=nextZoom,walking){let z=view2.z,offset=view2.offset,rate=automatic?paces[pace]:1;automatic?advance(view2,dt,1,0,rate):advanceManual(view2,dt,direction,across2);let lateral=automatic?view2.offset-offset:path(view2.z)+view2.offset-path(z)-offset,distance=Math.hypot((view2.z-z)/rate,lateral),previousPhase=phase;phase+=distance*3.86,reduced||(view2.step=Math.sin(phase*2)*.024),audible&&sound.update(view2.z,view2.yaw,view2.offset,stepContact(previousPhase,phase)),updateStage()}else view2.step*=.76,audible&&sound.update(view2.z,view2.yaw,view2.offset);if(moving&&dt>0&&dt<.245&&(samples++,dt>.043&&slowFrames++,dt>.031&&lateFrames++,samples>=55)){let retina=devicePixelRatio>1.5&&canvas.width*canvas.height>1245e3&&matchMedia("(pointer: fine)").matches,revised=tuneDisplay(quality,settled,samples,slowFrames,lateFrames,retina);revised.scale!==quality&&(quality=revised.scale,renderer.quality(quality)),settled=revised.settled,samples=slowFrames=lateFrames=0}let interval=moving?0:reduced?1e3:renderer?.activeRill?.()?42:view2.z<132?58:121;if(prevDraw<0||now-prevDraw>=interval)try{renderer.draw(view2,clock),prevDraw=now}catch(error){console.warn(error),showSlides();return}requestAnimationFrame(frame)}async function enterForest(){bootDevice();try{if(await paintOpportunity(),renderer=createRenderer(canvas),bootDrawing(),await paintOpportunity(),slides)return;if(updateStage(),face(),renderer.draw(view2,0),canvas.getContext("webgl2")?.isContextLost())throw Error("WebGL context lost");if(bootFirstFrame(),await paintOpportunity(),slides)return;bootMaterials(renderer.ready),requestAnimationFrame(frame)}catch(error){console.warn(error),showSlides()}}enterForest();
