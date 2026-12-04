/**
 * The "unfurl in place" effect for /drawings, ported from reference/drawings-unfurl-reference.html
 * ("Study no. 1"). One full-screen-triangle WebGL2 fragment shader per drawing.
 *
 * Changes from the prototype, all so the last frame equals the plain <img> and the handoff is invisible:
 *  - sheet half-size and texture mapping come from the image's aspect ratio (uHalf), not a fixed 0.79 : 1
 *  - the ball's size scales with the sheet's area (uBall) so landscape and portrait balls look alike
 *  - uSettle (0 → 1 over the last part of the timeline) fades out the lighting offset, the shadow, the
 *    corner radius, the paper blotches and the grain, and sharpens the edge to the pixel grid
 *  - the background is transparent (premultiplied) instead of a painted desk: composited over the page it
 *    is the same picture, and the canvas margin can never cover neighbouring captions
 *  - uFine switches off the fine wrinkle mesh on small or low-power devices
 *  - while crumpled, highlights are capped and facet shadows lean warm, so full-colour drawings read as
 *    paper rather than foil (both terms are zero once flat)
 * The fold lines ("paper memory") stay at the end; FOLDS below draws the same lines over the static image.
 */

export const VS = `#version 300 es
in vec2 a;
void main(){gl_Position=vec4(a,0.,1.);}`;

export const FS = `#version 300 es
precision highp float;
uniform vec2 uRes,uHalf;
uniform float uScale,uK,uB,uWob,uSize,uRot,uLift,uResid,uSeed,uTooth,uShadow,uFold,uBall,uSettle,uFine;
uniform vec3 uPaper;
uniform sampler2D uTex;
out vec4 outC;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h22(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float nz(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);
}
float fbm(vec2 p){return .55*nz(p)+.3*nz(p*2.03+7.1)+.15*nz(p*4.1+3.3);}
mat2 rot2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sdBox(vec2 p,vec2 b,float r){
 vec2 d=abs(p)-b+r;
 return length(max(d,0.))+min(max(d.x,d.y),0.)-r;
}
float sil(vec2 q){
 vec2 p=rot2(-uRot)*q;
 float d1=sdBox(p,uHalf*uSize,mix(.006*(1.-uSettle),.075,uB)*uSize);
 float th=atan(p.y,p.x);
 float lump=1.+.11*sin(3.*th+1.3+uSeed)+.07*sin(5.*th+.4+uSeed*2.)+.05*sin(2.*th+2.1);
 float d2=(length(p/(vec2(.19,.23)*uBall))-lump)*.2*uBall;
 float d=mix(d1,d2,uB);
 d+=uWob*(fbm(p*4.5+uSeed*3.)-.5)*.12;
 d+=uB*(fbm(p*16.+uSeed)-.5)*.024;
 return d;
}
vec3 vtx(vec2 ij,float cell,float sc,float J,float Z,float sd){
 vec2 r=ij*cell;
 vec2 h=h22(ij*1.7+sd);
 vec2 h2=h22(ij*2.9+sd+11.3);
 vec2 xy=r*sc+(h-.5)*2.*J*cell*sc;
 float zc=(nz(ij*.45+sd)-.5)*2.;
 float z=(.45*zc+.85*(h2.x-.5)*2.)*Z*cell*sc;
 return vec3(xy,z);
}
void mesh(vec2 x,float cell,float sc,float J,float Z,float sd,out vec2 grad,out vec2 rest,out float zc,out float tid,out float edge){
 vec2 base=floor(x/(cell*sc))-1.;
 vec3 V[16];
 for(int j=0;j<4;j++){for(int i=0;i<4;i++){V[j*4+i]=vtx(base+vec2(float(i),float(j)),cell,sc,J,Z,sd);}}
 grad=vec2(0.);rest=x/sc;zc=0.;tid=0.;edge=1.;
 float best=-1e9;
 for(int cj=0;cj<3;cj++){
  for(int ci=0;ci<3;ci++){
   vec2 cidx=base+vec2(float(ci),float(cj));
   int i00=cj*4+ci;
   bool dg=h21(cidx+sd+5.1)>.5;
   for(int t=0;t<2;t++){
    int ia,ib,ic;
    if(dg){if(t==0){ia=i00;ib=i00+1;ic=i00+5;}else{ia=i00;ib=i00+5;ic=i00+4;}}
    else{if(t==0){ia=i00;ib=i00+1;ic=i00+4;}else{ia=i00+1;ib=i00+5;ic=i00+4;}}
    vec3 A=V[ia],B=V[ib],C=V[ic];
    vec2 e1=B.xy-A.xy,e2=C.xy-A.xy,e3=x-A.xy;
    float det=e1.x*e2.y-e1.y*e2.x;
    if(abs(det)<1e-9)continue;
    float u=(e3.x*e2.y-e2.x*e3.y)/det,v=(e1.x*e3.y-e3.x*e1.y)/det;
    vec3 w=vec3(1.-u-v,u,v);
    float mw=min(w.x,min(w.y,w.z));
    if(mw<-1e-5)continue;
    float zi=w.x*A.z+w.y*B.z+w.z*C.z;
    if(zi>best){
     best=zi;
     float dz1=B.z-A.z,dz2=C.z-A.z;
     grad=vec2((dz1*e2.y-dz2*e1.y)/det,(e1.x*dz2-e2.x*dz1)/det);
     vec2 ra=(base+vec2(float(ia%4),float(ia/4)))*cell;
     vec2 rb=(base+vec2(float(ib%4),float(ib/4)))*cell;
     vec2 rc=(base+vec2(float(ic%4),float(ic/4)))*cell;
     rest=w.x*ra+w.y*rb+w.z*rc;
     zc=(A.z+B.z+C.z)/3.;
     tid=h21(ra/cell*3.1+rb/cell*1.7+rc/cell*.9+sd);
     edge=mw*cell*sc*.8;
    }
   }
  }
 }
}
float fold(vec2 s,float ang,float off){return dot(s,vec2(cos(ang),sin(ang)))-off;}
void main(){
 float hpx=uRes.y*uScale;
 vec2 q=(gl_FragCoord.xy-.5*uRes)/hpx;
 float px=1./hpx;
 float d=sil(q);
 float aa=mix(px,.5*px,uSettle);
 float al=1.-smoothstep(-aa,aa,d);
 vec2 off=mix(vec2(.004,-.007),vec2(.07,-.09),uLift);
 float bl=mix(.009,.05,uLift);
 float sA=1.-smoothstep(-bl,bl,sil(q-off));
 float sB=1.-smoothstep(-bl*.35,bl*.35,sil(q-off*.3));
 float shd=clamp(sA*mix(.2,.36,uLift)+sB*.16,0.,.7)*uShadow*(1.-uSettle);
 if(al<=.001){outC=vec4(0.,0.,0.,shd);return;}
 vec2 p=rot2(-uRot)*q;
 vec2 s=p/uSize;
 s+=uWob*(vec2(fbm(p*3.+1.7+uSeed),fbm(p*3.+9.2+uSeed))-.5)*.12;
 float sc1=1.+.12*uB;
 float cell1=.088,cell2=.036;
 vec2 g1,r1,g2,r2;float z1,t1,e1,z2,t2,e2;
 mesh(s,cell1,sc1,(.48+.1*uB)*pow(uK,.6),1.0*pow(uK,.85),uSeed*7.1,g1,r1,z1,t1,e1);
 g2=vec2(0.);r2=s/sc1;z2=0.;t2=0.;e2=1.;
 if(uFine>.5){mesh(s,cell2,sc1,.46*pow(uK,.6),.7*pow(uK,1.5),uSeed*3.3+19.,g2,r2,z2,t2,e2);}
 vec2 T=g1+.6*g2;
 float cre=(1.-smoothstep(0.,.004,e1))*.8+(1.-smoothstep(0.,.0025,e2))*.35*uFine;
 cre*=pow(uK,.7);
 float ao=clamp(z1/(cell1*1.+1e-4),-1.,1.)*pow(uK,.6);
 T+=-(p/(vec2(.2,.24)*uBall))*.5*uB;
 vec2 gr=(vec2(nz(s*3.6+uSeed*2.),nz(s*3.6+8.4+uSeed))-.5)*2.;
 T+=gr*uResid*.55;
 float hb=t1;
 vec3 L=normalize(vec3(-.5,.6,.62));
 vec3 n=normalize(vec3(-T,1.));
 float lit=clamp(dot(n,L)/L.z,0.,1.4);
 float sh=.66+.4*lit;
 sh*=1.-.11*clamp(cre,0.,1.);
 sh*=1.+.1*ao;
 sh*=1.+.1*uK;
 float rim=smoothstep(0.,.08,-d);
 sh*=mix(1.,.74+.26*rim,uB*.6);
 sh=mix(sh,1.,uSettle);
 float ff=uFold*(1.-uB);
 float f1=fold(s,.65+uSeed*.03,.05),f2=fold(s,1.57,-.06+uSeed*.01),f3=fold(s,.1,.2);
 float fl=exp(-pow(f1/.0032,2.))+.8*exp(-pow(f2/.0032,2.))+.35*exp(-pow(f3/.003,2.));
 float fh=exp(-pow((f1-.0045)/.003,2.))+.7*exp(-pow((f2-.0045)/.003,2.));
 sh*=1.-.07*ff*fl;
 sh+=.035*ff*fh;
 vec2 uv=r1/(2.*uHalf)+.5;
 vec3 tex=texture(uTex,clamp(uv,vec2(.0005),vec2(.9995))).rgb;
 float back=step(.8,hb)*smoothstep(.45,.85,uK);
 vec3 alb=mix(tex,uPaper*.97,back);
 float rough=1.-uSettle;
 alb*=1.+(.988+.024*h21(floor(gl_FragCoord.xy))-1.)*rough;
 alb*=1.+(fbm(s*3.1+uSeed*3.)-.5)*.12*(1.+uResid*3.)*rough;
 alb*=1.+uTooth*(nz(s*520.)-.5)*.35*rough;
 vec3 col=alb*sh;
 // paper, not foil: no blown highlights while crumpled, and facet shadows lean warm (both vanish when flat)
 float crump=max(uK,uB);
 col=mix(col,min(col,vec3(alb*1.1)),crump);
 col*=mix(vec3(1.),vec3(1.,.965,.91),clamp((1.-sh)*1.6,0.,1.)*crump);
 outC=vec4(col*al,al+shd*(1.-al));
}`;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const sstep = (a: number, b: number, x: number) => {
  x = clamp((x - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
const outBack = (x: number, c1: number) => {
  x = clamp(x, 0, 1);
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** "Study no. 1", the approved option. */
export const STUDY = { dur: 0.85, delay: 0.5, over: 1.1, anti: 0.06, resid: 0.07, fold: 1, tooth: 0, shadow: 1, darkShadow: 1.15 };

/** The prototype's timeline (stage 1), unchanged, plus `settle` for the handoff. u runs 0 → 1. */
export function state(u: number) {
  const o = STUDY;
  const g = clamp((u - 0.07) / 0.93, 0, 1);
  const pre = Math.sin(Math.PI * clamp(u / 0.14, 0, 1));
  const sizeP = outBack(g / 0.5, o.over);
  const k = Math.pow(1 - sstep(0.2, 0.86, g), 1.25);
  const b = 1 - sstep(0.04, 0.46, g);
  const wob = Math.pow(Math.sin(Math.PI * clamp((g - 0.03) / 0.8, 0, 1)), 0.9);
  const size = (0.55 + 0.45 * sizeP) * (1 - o.anti * pre);
  const rot = -0.11 * (1 - sstep(0, 0.75, g)) + 0.03 * Math.sin(g * 9) * (1 - g) * (1 - g);
  const kk = Math.min(1, k + 0.12 * pre * (1 - k));
  const lift = 0.1 + 0.9 * Math.max(b, k * 0.45);
  // the last stretch eases every leftover (light, shadow, blotches, grain) into the plain image
  const settle = sstep(0.8, 1, g);
  return { size, k: kk, b, wob: u >= 1 ? 0 : wob, rot: u >= 1 ? 0 : rot, lift, settle };
}

/** Stable per-drawing seed from a string (e.g. the drawing's file name). */
export function seedFrom(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 100; // 0 … 10
}

/**
 * The three fold lines that stay on the finished sheet, matching the shader's fold() terms.
 * Coordinates are in sheet units (height = 1, centre at 0, y up as in the shader).
 */
export function foldLines(seed: number) {
  return [
    { ang: 0.65 + seed * 0.03, off: 0.05, dark: 1, light: 1, w: 0.0032 },
    { ang: 1.57, off: -0.06 + seed * 0.01, dark: 0.8, light: 0.7, w: 0.0032 },
    { ang: 0.1, off: 0.2, dark: 0.35, light: 0, w: 0.003 },
  ];
}
