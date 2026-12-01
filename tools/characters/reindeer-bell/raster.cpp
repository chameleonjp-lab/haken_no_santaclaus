// CPU triangle buffers used only to fit the authoring mesh and bake its colours.
// Pixel centres are sampled consistently with the orthographic Three.js camera.
#include <algorithm>
#include <cmath>
#include <cstdint>
extern "C" void raster(int w,int h,int count,const float* pts,const int32_t* tris,float* depth,int32_t* ids,float* bary){
 std::fill_n(depth,w*h,-1e8f);std::fill_n(ids,w*h,-1);
 for(int i=0;i<count;i++){
  const float *a=pts+3*tris[3*i],*b=pts+3*tris[3*i+1],*c=pts+3*tris[3*i+2];
  float den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
  if(std::abs(den)<1e-9)continue;
  int x0=std::max(0,(int)std::ceil(std::min({a[0],b[0],c[0]})-.5f)), x1=std::min(w-1,(int)std::floor(std::max({a[0],b[0],c[0]})-.5f));
  int y0=std::max(0,(int)std::ceil(std::min({a[1],b[1],c[1]})-.5f)), y1=std::min(h-1,(int)std::floor(std::max({a[1],b[1],c[1]})-.5f));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
   float u=((b[1]-c[1])*(x+.5f-c[0])+(c[0]-b[0])*(y+.5f-c[1]))/den,v=((c[1]-a[1])*(x+.5f-c[0])+(a[0]-c[0])*(y+.5f-c[1]))/den,t=1-u-v;
   if(u<-.00001f||v<-.00001f||t<-.00001f)continue;
   int n=y*w+x;float z=u*a[2]+v*b[2]+t*c[2];if(z<=depth[n])continue;
   depth[n]=z;ids[n]=i;bary[3*n]=u;bary[3*n+1]=v;bary[3*n+2]=t;
  }
 }
}
