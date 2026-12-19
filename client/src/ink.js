import * as T from 'three'

// Ink the whole posed figure in a single pass so the silhouette follows all
// joints and equipment. Depth separates overlapping pieces of the same colour.
export function inkPass(renderer, look) {
  const size = look === 'pixel' ? 164 : 670
  const target = new T.WebGLRenderTarget(size, size, {
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  })
  target.depthTexture = new T.DepthTexture(size, size)
  const material = new T.ShaderMaterial({
    uniforms: {
      art: { value: target.texture },
      z: { value: target.depthTexture },
      px: { value: 1 / size },
      pixel: { value: look === 'pixel' },
    },
    vertexShader: `varying vec2 v;
   void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 v;
   uniform sampler2D art;
   uniform sampler2D z;
   uniform float px;
   uniform bool pixel;
   const vec3 plum=vec3(.143,.046,.183);
   float lum(vec3 c){return dot(c,vec3(.28,.62,.1));}
   void main(){
    vec2 p = pixel ? (floor(v/px)+.5)*px : v;
    vec4 c=texture2D(art,p);
    float d=texture2D(z,p).r;
    float outer=0.,inner=0.,rim=0.;
    float thick=pixel?1.25:3.85;
    for(int i=0;i<8;i++){
      float a=float(i)*.785398;
      vec2 dir=vec2(cos(a),sin(a));
      float next=texture2D(z,p+dir*px*thick).r;
      outer=max(outer,step(next,.9));
      float delta=d-next;
      inner=max(inner,smoothstep(.0025,.0085,delta));
      if(dir.y>0.||dir.x<-.2)rim=max(rim,smoothstep(.009,.042,texture2D(z,p+dir*px*thick*1.35).r-d));
    }
    if(d>.9){
      if(outer>.0) gl_FragColor=vec4(plum,1.);
      else gl_FragColor=vec4(plum*c.a,c.a);
      return;
    }
    vec3 col=pow(max(c.rgb,vec3(0.)),vec3(.4545));
    float l=lum(col);
    col=mix(vec3(l),col,1.22);
    float q=floor(l*4.8+.28)/4.8;
    col=col*(.4+.6*q/max(l,.01));
    col=mix(plum*vec3(1.,.51,1.45),col,smoothstep(.02,.53,l)*.76+.24);
    col+=vec3(.14,-.024,.069)*(1.-smoothstep(.18,.61,l));
    col=mix(col,vec3(1.,.72,.35),rim*.71);
    if(!pixel && l<.43 && fract((p.x+p.y)*114.)<.2)col=mix(col,plum,.37);
    col=mix(col,plum,inner*.92);
    gl_FragColor=vec4(col,1.);
   }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  const cam = new T.Camera()
  return {
    render(scene, camera) {
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(quad, cam)
    },
    dispose() {
      target.dispose()
      quad.geometry.dispose()
      material.dispose()
    },
  }
}
