/* Đầu trang chủ diễn theo tay cuộn: Mark vẫy chào rồi bước lên ba bậc, trời từ chiều sang đêm (Sang duyệt 28/12/2026).
   Lật 48 khung vẽ sẵn (động tác đã duyệt DM01 và DM82) theo vị trí cuộn, không giữ hay đổi tốc độ cuộn.
   Cảnh và chữ nằm trong <template id="dien-canh"> do scripts/tao_trang_chu.py viết; giao diện ở assets/dien-mo-dau.css.
   Nguồn khung hình và cách quay lại: /mnt/project-files/web/patch/hoat-anh-cuon-2026-12-27/mark-leo-bac/ */
(function(){
var g=document.documentElement,goc=new URL('.',document.currentScript.src),san=document.querySelector('.band.san'),mau=document.getElementById('dien-canh');
if(!san||!mau||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var sk=san.querySelector('.sk');sk.prepend(mau.content.cloneNode(true));
var DX=[[0,0],[0,0],[0,0],[0,0],[0,0],[2.7,0.0],[5.7,0.1],[8.9,0.2],[12.1,0.3],[15.1,0.4],[17.8,0.4],[34.5,7.6],[60.3,20.4],[88.3,34.7],[111.8,46.1],[123.8,50.4],[124.2,50.4],[124.2,50.4],[124.2,50.4],[124.2,50.4],[125.6,50.5],[138.7,56.5],[160.8,68.8],[185.7,83.2],[207.4,95.3],[219.8,100.8],[220.8,100.8],[220.8,100.8],[220.8,100.8],[220.8,100.8],[221.4,100.8],[232.8,105.6],[253.9,117.3],[278.8,131.6],[301.4,144.3],[315.4,150.9],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2],[317.4,151.2]],anh=new Image(),cv=sk.querySelector('.mk'),cx=cv.getContext('2d'),q=function(s){return sk.querySelector(s)};
var nho=matchMedia('(max-width: 759px)').matches,RO=nho?352:440,CO=nho?532:664;
anh.src=new URL('assets/anh/nha/dien/mark-leo-bac'+(nho?'-nho':'')+'.webp',goc);
var canh=q('.sk-canh'),cam=q('.cam'),V=['.v-p0','.v-p1','.v-p2','.v-san'].map(q),bac=[1,2,3].map(function(i){return q('.b'+i)}),bit=q('.bit'),bit2=bit.children[1],bong=q('.bong'),mt=q('.mt'),chu=q('.san-chu'),nut=q('.san-nut'),Y=[].slice.call(sk.querySelectorAll('.y'));
var U=1,mx=0,may=0,p=-1,dich=0,khung=-1,chay=0,hep=false,vua=false,quang=1;
var kep=function(x){return x<0?0:x>1?1:x},em=function(x){return x*x*(3-2*x)},doan=function(a,b){return em(kep((p-a)/(b-a)))};
/* cuộn tới đâu (p) thì Mark ở giây nào của động tác */
/* ô 0 giữ tay chào, 1-4 vẫy, 5-9 hạ tay và nhấc chân, 10-47 lên bậc. Quãng nghỉ dừng lúc chân đã đặt lên bậc */
var MOC=[[0,0],[.15,0],[.3,8],[.41,8.6],[.51,18.5],[.62,19],[.73,28.6],[.83,29.2],[.96,43],[1,43]],VAY=[1,2,3,4,3,2,1,2,3,4,3,2,0],vay=0;
function giay(){for(var i=1;i<MOC.length;i++)if(p<=MOC[i][0]){var a=MOC[i-1],b=MOC[i];return a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0])}return 43}
function do_(){var w=sk.clientWidth,h=sk.clientHeight;hep=w<760;U=hep?Math.max(w/720,h/1420):Math.max(h/900,w/1900);mx=hep?-190:Math.min(110,w/U/2-560);canh.style.setProperty('--u',U+'px');canh.style.setProperty('--mx',mx);vua=!hep&&w/U<1350;quang=san.offsetHeight-h;khung=-1;p=-1;goi()}
function ve(){
  var night=doan(.1,.78),len=doan(.18,.9);
  canh.style.setProperty('--dem',night.toFixed(3));
  mt.style.transform='translateY('+(night*260*U)+'px)';
  var zoom=1+.07*doan(0,.2)+.05*doan(.84,1),nang=hep?-104:0;
  cam.style.transform='scale('+zoom+')';
  [.16,.34,.6,1].forEach(function(k,i){V[i].style.transform='translate('+(-len*(hep?60:130)*k*U)+'px,'+((nang+(i<3?len*(70-i*14):0))*U)+'px)'});
  bac.forEach(function(b,i){var u=kep((p-.03-i*.045)/.1),v=u<1?1-Math.pow(1-u,3)*Math.cos(u*5):1;b.setAttribute('transform','translate(0 '+((1-v)*190).toFixed(1)+')')});
  var f=giay(),k=f<.5?0:Math.round(f)+4;if(!k&&vay){var v=Math.floor((performance.now()-vay)/85)-3;if(v>=VAY.length)vay=0;else if(v>=0)k=VAY[v]}else if(k)vay=0;
  if(anh.complete&&anh.naturalWidth&&k!==khung){khung=k;cv.style.background='none';cx.clearRect(0,0,440,664);cx.drawImage(anh,RO*(k%8),CO*Math.floor(k/8),RO,CO,0,0,440,664)}
  var d=DX[k];cv.style.transform='translate('+((mx+(d[0]-220)*.8)*U)+'px,'+((846-(642+d[1])*.8)*U)+'px)';
  bong.style.opacity=1-kep((d[1]-2)/20);
  var bx=mx+(hep?290:vua?300:330)+len*(hep?100:130),by=(hep?430:440)-len*190-18*Math.sin(p*22);bx-=doan(.86,.97)*(hep?0:40);
  bit.style.transform='translate('+((bx-20)*U)+'px,'+(by*U)+'px) scale('+(hep?.64:vua?.85:1)+') rotate('+(6*Math.sin(p*16))+'deg)';bit2.style.opacity=doan(.86,.9);
  var ra=doan(.03,.15);chu.style.transform=nut.style.transform='translateY('+(-70*ra)+'px)';chu.style.opacity=nut.style.opacity=1-ra;nut.inert=ra>.9;chu.style.visibility=nut.style.visibility=ra>.99?'hidden':'';
  Y.forEach(function(y,i){var s=[.17,.41,.62,.85][i],e=[.38,.59,.81,2][i],v=doan(s,s+.05),x=doan(e,e+.04);y.style.opacity=v*(1-x);y.style.transform='translateY('+(56*(1-v)-56*x)+'px)';y.style.visibility=v>0&&x<1?'visible':'hidden';y.inert=!(v>.5&&x<.5)});
}
var luc=0;
function buoc(t){var dt=Math.min(100,t-luc||16);luc=t;dich=kep(-san.getBoundingClientRect().top/quang);var d=dich-p;if(p<0||Math.abs(d)<.0004)p=dich;else p+=d*(1-Math.exp(-dt/65));ve();if(p!==dich||vay)may=requestAnimationFrame(buoc);else chay=0}
function goi(){if(!chay){chay=1;luc=performance.now()-16;requestAnimationFrame(buoc)}}
g.classList.add('dien');(anh.decode?anh.decode():Promise.resolve()).catch(function(){}).then(function(){khung=-1;if(scrollY<9)vay=performance.now();goi()});
/* người đã học dở: nút cuối cảnh đi theo nút đầu trang (trang-chu.js đổi) */
addEventListener('load',function(){var a=document.getElementById('nut-hoc'),b=q('.y .nut');if(a&&b){b.href=a.href;b.className=a.className;b.replaceChildren.apply(b,[].map.call(a.childNodes,function(n){return n.cloneNode(true)}))}});
addEventListener('scroll',goi,{passive:true});addEventListener('resize',do_);do_();
})();
