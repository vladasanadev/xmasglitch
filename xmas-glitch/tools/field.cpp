// Christmas 404 • diffuse light transport for Starfall
// Supersample physical architecture into occupancy voxels. Integrate sky
// access in stratified directions, then test visibility for local practical
// and area lights. A short diffusion solve transports their first bounce.
// Reads a local binary scene description from tools/field.mjs.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <thread>
#include <vector>
#include <cstdint>

using namespace std;
using byte_t = uint8_t;
constexpr float PI = 3.14159265359f;
constexpr int SUB = 3;
constexpr int WORKERS = 3;
template<class F> void parallel(int extent, F fun){
  array<thread, WORKERS> group;
  for(int i=0;i<WORKERS;++i)group[i]=thread([&,i]{
    // Contiguous YZ slabs bound cache pressure.
    for(int k=i*extent/WORKERS;k<(i+1)*extent/WORKERS;k++)fun(k);
  });
  for(auto& th: group)th.join();
}
struct V{
  float x,y,z;
  V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
  V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
  V operator*(float t)const{return {x*t,y*t,z*t};}
  V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
  float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
  float norm()const{return sqrtf(dot(*this));}
  V abs()const{return {fabsf(x),fabsf(y),fabsf(z)};}
  float peak()const{return max(x,max(y,z));}
};
struct Box{float form;V center,dx,dy,dz,color;float power;};
struct Lamp{V p,color;float reach;};
struct Region{V start;float pitch,nx,ny,nz,u,v;};
struct Cell{V light{};float sky=0;};
struct Lattice{
 int x,y,z;
 V start;float pitch;
 vector<byte_t> solid;
 Lattice(Region r):x(int(r.nx)*SUB),y(int(r.ny)*SUB),z(int(r.nz)*SUB),start(r.start),pitch(r.pitch/SUB),solid(x*y*z,0){}
 V point(int i,int j,int k) const{return start+V{i+.5f,j+.5f,k+.5f}*pitch;}
 bool inside(int i,int j,int k)const{return (unsigned)i<(unsigned)x&&(unsigned)j<(unsigned)y&&(unsigned)k<(unsigned)z;}
 int id(int i,int j,int k)const{return (k*y+j)*x+i;}
 bool at(int i,int j,int k)const{return inside(i,j,k)&&solid[id(i,j,k)];}
 void raster(const Box& b){
   V radius=(b.dx.abs()+b.dy.abs()+b.dz.abs())*.5f;
   V u=(b.center-radius-start)*(1/pitch),v=(b.center+radius-start)*(1/pitch);
   const float a=b.dx.norm(),d=b.dy.norm(),c=b.dz.norm();
   if(a<.002f||d<.002f||c<.002f)return;
   const V A=b.dx*(1/a),B=b.dy*(1/d),C=b.dz*(1/c);
   const float ax=1/max(a*.5f,pitch*.498f),by=1/max(d*.5f,pitch*.498f),cz=1/max(c*.5f,pitch*.498f);
   for(int k=max(0,(int)u.z);k<min(z,1+(int)v.z);k++)
   for(int j=max(0,(int)u.y);j<min(y,1+(int)v.y);j++)
   for(int i=max(0,(int)u.x);i<min(x,1+(int)v.x);i++){
     V rel=point(i,j,k)-b.center;
     const float X=rel.dot(A)*ax,Y=rel.dot(B)*by,Z=rel.dot(C)*cz;
     if(fabsf(X)>1||fabsf(Y)>1||fabsf(Z)>1)continue;
     if(b.form>1&&X*X+Z*Z+(b.form>2?Y*Y:0)>1)continue;
     solid[id(i,j,k)]=1;
   }
 }
 float horizon(int i,int j,int k,V dir)const{
   // Distances shorter than a voxel would otherwise bias small details.
   V p=V{i+.5f,j+.5f,k+.5f}+dir*1.11f;
   const float length=18.5f/pitch;
   for(float t=1;t<length;){
     const int xx=int(p.x),yy=int(p.y),zz=int(p.z);
     if(!inside(xx,yy,zz))return 1;
     if(solid[id(xx,yy,zz)]){
       float r=t*pitch;
       return (.123f+.176f*max(0.f,dir.y))*(1.f-expf(-r*1.11f));
     }
     const float step=t<12?1.f:t<31?1.58f:2.67f;
     t+=step;
     p=p+dir*step;
   }
   return 1;
 }
 bool visible(V from,V to,float len)const{
   if(len<.51f)return true;
   const float inc=pitch*1.12f/len;
   V delta=(to-from)*(inc/pitch);
   V p=(from-start)*(1/pitch)+delta*1.22f;
   const float limit=(len-.39f)/(pitch*1.12f);
   for(float n=1.22f;n<limit;n++){
     if(at(int(p.x),int(p.y),int(p.z)))return false;
     p=p+delta;
   }
   return true;
 }
};
struct Field{
 int w,h,d;
 vector<byte_t> values;
 vector<Lamp> lamps;
 vector<Box> boxes;
 vector<Region> regions;
 void load(const char* path){
  ifstream in(path,ios::binary);
  float size[6];
  in.read(reinterpret_cast<char*>(size),sizeof size);
  w=size[0];h=size[1];d=size[2];
  values.resize(w*h*d*4,0);
  regions.resize(size[3]);boxes.resize(size[4]);lamps.resize(size[5]);
  in.read(reinterpret_cast<char*>(regions.data()),regions.size()*sizeof(Region));
  in.read(reinterpret_cast<char*>(lamps.data()),lamps.size()*sizeof(Lamp));
  in.read(reinterpret_cast<char*>(boxes.data()),boxes.size()*sizeof(Box));
  if(!in)throw runtime_error("Scene input is incomplete");
  for(auto& lamp:lamps){
   lamp.color=lamp.color*.438f;
   lamp.reach*=1.187f;
  }
  // Split broad emitters into a line or square of radiance samples.
  // Keep the area integral constant under subdivision.
  for(const auto& b:boxes)if(b.power>.01f){
    array<V,3> dim{{b.dx,b.dy,b.dz}};
    sort(dim.begin(),dim.end(),[](V a,V b){return a.dot(a)>b.dot(b);});
    float x=dim[0].norm(),y=dim[1].norm(),area=x*y;
    if(area<.019f||area>44)continue;
    int xx=clamp((int)ceilf(x/1.71f),1,9),yy=clamp((int)ceilf(y/1.73f),1,5);
    float flux=.72f*area*b.power/(xx*yy);
    float radius=min(6.8f,1.8f+sqrtf(flux)*3.8f);
    for(int j=0;j<yy;j++)for(int i=0;i<xx;i++){
     V p=b.center+dim[0]*((i+.5f)/xx-.5f)+dim[1]*((j+.5f)/yy-.5f);
     lamps.push_back({p,b.color*flux,radius});
    }
  }
 }
 void bake(Region r){
  const int nx=r.nx,ny=r.ny,nz=r.nz,n=nx*ny*nz;
  Lattice grid(r);
  const float u=r.pitch;
  const V end=r.start+V{r.nx,r.ny,r.nz}*u;
  const V mid=(end+r.start)*.5f;
  const V width=(end-r.start)*.5f;
  for(const auto& b:boxes)if(b.power<=.01f){
    const V distance=(b.center-mid).abs()-width;
    if(distance.peak()<(b.dx.abs()+b.dy.abs()+b.dz.abs()).peak())grid.raster(b);
  }
  vector<Cell> set(n);
  vector<V> wave(n),after(n);
  vector<byte_t> wall(n);
  const auto idx=[&](int x,int y,int z){return (z*ny+y)*nx+x;};
  constexpr int samples=32;
  V hemi[samples];
  for(int j=0;j<samples;j++){
    float t=(j+.5f)/samples;
    float h=.99f*(1.3f*t-.3f);
    float a=j*2.3999632f;
    float k=sqrtf(1.f-h*h);
    hemi[j]={k*sinf(a),h,k*cosf(a)};
  }
  parallel(nz,[&](int k){
   for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){
    const int x=i*SUB+SUB/2,y=j*SUB+SUB/2,z=k*SUB+SUB/2;
    int id=idx(i,j,k);
    if(grid.at(x,y,z)){
     wall[id]=1;
     continue;
    }
    float access=0;
    for(auto v:hemi)access+=grid.horizon(x,y,z,v);
    set[id].sky=access/samples;
   }
  });
  parallel(nz,[&](int k){
   const float z=r.start.z+(k+.5f)*u;
   for(auto& lamp:lamps){
    const float range=lamp.reach;
    float r2=range*range;
    if(fabsf(lamp.p.z-z)>range+.01f)continue;
    if((lamp.p-mid).abs().x>width.x+range)continue;
    const V p=(lamp.p-r.start)*(1/u);
    const float h=range/u;
    for(int j=max(0,(int)(p.y-h));j<min(ny,1+(int)(p.y+h));j++)
    for(int i=max(0,(int)(p.x-h));i<min(nx,1+(int)(p.x+h));i++){
     const int id=idx(i,j,k);
     if(wall[id])continue;
     V from=grid.point(i*SUB+SUB/2,j*SUB+SUB/2,k*SUB+SUB/2);
     V d=lamp.p-from;float d2=d.dot(d);
     if(d2>=r2)continue;
     float fall=1-d2/r2;
     float scale=fall*fall/(.68f+d2);
     if(scale*lamp.color.peak()<.0024f)continue;
     if(!grid.visible(from,lamp.p,sqrtf(d2)))continue;
     set[id].light=set[id].light+lamp.color*scale;
    }
   }
  });
  for(int i=0;i<n;i++)wave[i]=set[i].light;
  // A wall cell can receive reflected light, but may only transport a
  // small fraction through solid matter. Do not lighten a black interior.
  for(int iteration=0;iteration<6;iteration++){
   parallel(nz,[&](int k){
    for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){
     int id=idx(i,j,k);
     V c=wave[id]*2;
     if(i>0)c=c+wave[id-1];if(i<nx-1)c=c+wave[id+1];
     if(j>0)c=c+wave[id-nx];if(j<ny-1)c=c+wave[id+nx];
     if(k>0)c=c+wave[id-nx*ny];if(k<nz-1)c=c+wave[id+nx*ny];
     after[id]=c*(wall[id]?.036f:.125f);
    }
   });
   wave.swap(after);
  }
  // Extend the primary estimate by one tap inside walls to keep ridges
  // stable when a surface is between empty and solid voxel centres.
  parallel(nz,[&](int k){
   for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){
    const int id=idx(i,j,k);
    V light=set[id].light*.79f+wave[id]*.57f;
    float sky=set[id].sky;
    if(wall[id]){
     V sum{};float access=0;
     int hits=0;
     for(int c:{-1,1,-nx,nx,-nx*ny,nx*ny})if(id+c>=0&&id+c<n&&!wall[id+c]){
      sum=sum+set[id+c].light;
      access+=set[id+c].sky;++hits;
     }
     if(hits){light=light+sum*(.53f/hits);sky=.69f*access/hits;}
    }
    const int offset=4*(((k+int(r.v))*h+j)*w+i+int(r.u));
    auto channel=[](float v){
     float f=sqrtf(min(1.f,max(0.f,v/2.811f)));
     return (byte_t)roundf(f*127)*2;
    };
    values[offset]=channel(light.x);
    values[offset+1]=channel(light.y);
    values[offset+2]=channel(light.z);
    values[offset+3]=byte_t(roundf(clamp(sky,0.f,1.f)*85))*3;
   }
  });
  printf("Volume at %.1f m: %d samples\n",r.start.z,n);
  fflush(stdout);
 }
 void save(const char* path){
  ofstream out(path,ios::binary);
  out.write(reinterpret_cast<char*>(values.data()),values.size());
 }
};
int main(int argc,char** argv){
 if(argc!=3)return 2;
 Field f;f.load(argv[1]);
 for(auto& region:f.regions)f.bake(region);
 f.save(argv[2]);
 return 0;
}
