import * as T from 'three'
// ---------- mesher: sparse surface nets over a signed distance function
const {min,max,abs,sqrt,hypot,sin,cos,floor,PI}=Math
export const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}
const smax=(a,b,k)=>-smin(-a,-b,k)
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x
export function meshSDF(f,lo,hi,s,col,safe=1.5){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/s)+2),[nx,ny,nz]=n,N=nx*ny*nz,g=new Float32Array(N).fill(9),B=6
const hd=s*B*.866*safe+.002;for(let bz=0;bz<nz;bz+=B)for(let by=0;by<ny;by+=B)for(let bx=0;bx<nx;bx+=B){const c=f(lo[0]+(bx+B/2)*s,lo[1]+(by+B/2)*s,lo[2]+(bz+B/2)*s);const far=abs(c)>hd;for(let z=bz;z<min(bz+B,nz);z++)for(let y=by;y<min(by+B,ny);y++)for(let x=bx;x<min(bx+B,nx);x++)g[x+nx*(y+ny*z)]=far?c:f(lo[0]+x*s,lo[1]+y*s,lo[2]+z*s)}
const id=new Int32Array(N).fill(-1),P=[],I=[],o=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]
for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const i=x+nx*(y+ny*z);let m=0;for(let k=0;k<8;k++)if(g[i+o[k]]<0)m|=1<<k;if(!m||m==255)continue;let a=0,b=0,c=0,q=0;for(const[u,v]of E){const p=g[i+o[u]],r=g[i+o[v]];if(p<0==r<0)continue;const t=p/(p-r);a+=(u&1)+t*((v&1)-(u&1));b+=(u>>1&1)+t*((v>>1&1)-(u>>1&1));c+=(u>>2&1)+t*((v>>2&1)-(u>>2&1));q++}id[i]=P.length/3;P.push(lo[0]+(x+a/q)*s,lo[1]+(y+b/q)*s,lo[2]+(z+c/q)*s)}
const st=[1,nx,nx*ny];for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=x+nx*(y+ny*z),d=g[i]<0;for(let a=0;a<3;a++){if(d==g[i+st[a]]<0)continue;const u=st[(a+1)%3],v=st[(a+2)%3],A=id[i],b=id[i-u],c=id[i-u-v],e=id[i-v];if(A<0||b<0||c<0||e<0)continue;d?I.push(A,b,c,A,c,e):I.push(A,c,b,A,e,c)}}
if(globalThis.SDFLOG)SDFLOG(N,P.length/3);const M=P.length/3,no=new Float32Array(P.length),cc=new Float32Array(P.length),e=s*.6;for(let i=0;i<M;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=hypot(a,b,c)||1;no[i*3]=a/l;no[i*3+1]=b/l;no[i*3+2]=c/l;const q=col(x,y,z);cc[i*3]=q[0];cc[i*3+1]=q[1];cc[i*3+2]=q[2]}
const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(no,3));G.setAttribute('color',new T.BufferAttribute(cc,3));G.setIndex(I);return G}
export const C=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]}
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
// ---------- primitives
export const rc=(a,b,r1,r2)=>{const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],L=X*X+Y*Y+Z*Z||1e-9;return(x,y,z)=>{const p=x-a[0],q=y-a[1],r=z-a[2],t=cl((p*X+q*Y+r*Z)/L);return hypot(p-X*t,q-Y*t,r-Z*t)-(r1+(r2-r1)*t)}}
export const el=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=sqrt(a*a+b*b+d*d),m=hypot(a/r[0],b/r[1],d/r[2])||1e-6;return k*(k-1)/m}
export const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const a=(x-cx)/rx,b=(y-cy)/ry,d=(z-cz)/rz,k=sqrt(a*a+b*b+d*d),m=hypot(a/rx,b/ry,d/rz)||1e-6;return k*(k-1)/m}
const sph=(a,b,t,off,lr,pr)=>{const ax=norm(sub(b,a)),c=add(add(a,mul(sub(b,a),t)),off);return(x,y,z)=>{const p=x-c[0],q=y-c[1],r=z-c[2],u=p*ax[0]+q*ax[1]+r*ax[2],v=sqrt(max(p*p+q*q+r*r-u*u,0));const k=hypot(u/lr,v/pr),m=hypot(u/lr/lr,v/pr/pr)||1e-6;return k*(k-1)/m}}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>mul(a,1/(hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>add(a,mul(sub(b,a),t))
const U=(L,k)=>(x,y,z)=>{let d=9;for(const f of L){const e=f(x,y,z);d=d==9?e:smin(d,e,k)}return d}
function ik(a,t,l1,l2,pole){let d=sub(t,a),L=min(hypot(...d),(l1+l2)*.999);d=norm(d);t=add(a,mul(d,L));const u=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(l1*l1-u*u,0));let p=sub(pole,mul(d,dot(pole,d)));return[add(add(a,mul(d,u)),mul(norm(p),h)),t]}
const h3=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5;return s-floor(s)}
export const noise=(x,y,z)=>{const X=floor(x),Y=floor(y),Z=floor(z),f=x-X,g=y-Y,h=z-Z,s=t=>t*t*(3-2*t),a=s(f),b=s(g),c=s(h),L=(p,q,t)=>p+(q-p)*t;return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),a),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),a),b),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),a),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),a),b),c)}
export const extra={add,sub,mul,norm,cross,U,smax,cl,mix}
