import * as T from 'three'

// Use the sculpted normals through the cel ramp. A curved snout keeps
// its shading as it turns, while deliberately sharp edges retain a crease.
export function celPaint(color) {
  return new T.ShaderMaterial({
    uniforms: { swatch: { value: new T.Color(color).convertLinearToSRGB() } },
    vertexShader: `
      varying vec3 surfaceNormal;
      #ifdef USE_COLOR
      varying vec3 pigment;
      #endif
      void main() {
        #ifdef USE_COLOR
        pigment=color;
        #endif
        vec4 point=modelViewMatrix*vec4(position,1.);
        surfaceNormal=normalMatrix*normal;
        gl_Position=projectionMatrix*point;
      }`,
    fragmentShader: `
      varying vec3 surfaceNormal;
      #ifdef USE_COLOR
      varying vec3 pigment;
      #else
      uniform vec3 swatch;
      #endif
      void main(){
        #ifdef USE_COLOR
        vec3 swatch=pigment;
        #endif
        vec3 n=normalize(surfaceNormal);
        float key=dot(n,vec3(-.44,.68,.59));
        // Short ramps keep the ink bands without a one-frame colour pop on turns.
        float shade=.60-.28*smoothstep(-.28,-.08,key)
                       -.19*smoothstep(.12,.30,key)-.13*smoothstep(.42,.58,key);
        vec3 col=mix(swatch,vec3(.15,.017,.155),shade);
        col+=swatch*vec3(.08,.035,.004)*smoothstep(.72,.88,key);
        gl_FragColor=vec4(sRGBTransferEOTF(vec4(col,1.)).rgb,1.);
      }`,
  })
}

// Bake only rigid, solid-colour parts into the local space of their joint.
// No vertices cross a joint, so the pose and its attachment points stay live.
export function batchPaintedParts(root) {
  const groups = []
  root.traverse((node) => {
    if (node.isGroup) groups.push(node)
  })
  const paint = celPaint('#fff')
  paint.vertexColors = true
  const p = new T.Vector3(), normalMatrix = new T.Matrix3()
  for (const group of groups) {
    const fixed = group.children.filter(
      (mesh) =>
        mesh.isMesh &&
        mesh.visible &&
        !mesh.children.length &&
        !mesh.userData.animated &&
        mesh.material.uniforms?.swatch,
    )
    if (fixed.length < 2) continue
    let count = 0
    for (const mesh of fixed) count += mesh.geometry.attributes.position.count
    const points = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const normals = new Float32Array(count * 3)
    const indices = []
    let cursor = 0
    for (const mesh of fixed) {
      mesh.updateMatrix()
      normalMatrix.getNormalMatrix(mesh.matrix)
      const { attributes, index } = mesh.geometry
      const position = attributes.position
      for (let i = 0; i < position.count; i++) {
        const offset = 3 * (cursor + i)
        p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrix).toArray(points, offset)
        p.fromBufferAttribute(attributes.normal,i).applyNormalMatrix(normalMatrix).toArray(normals,offset)
        mesh.material.uniforms.swatch.value.toArray(colors, offset)
      }
      const n = index ? index.count : position.count
      for (let i = 0; i < n; i++) indices.push(cursor + (index ? index.getX(i) : i))
      cursor += position.count
      group.remove(mesh)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(points, 3))
    geo.setAttribute('normal',new T.BufferAttribute(normals,3))
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    geo.setIndex(indices)
    group.add(new T.Mesh(geo, paint))
  }
}

export const pixelGrid = (racerMode) => (racerMode ? 512 : 384)

// Ink the whole posed figure in a single pass so the silhouette follows all
// joints and equipment. Depth separates overlapping pieces of the same colour.
export function inkPass(renderer, look, racerMode = false) {
  const painted = racerMode && look === 'pixel'
  const size = look === 'pixel' ? pixelGrid(racerMode) : 896
  const target = new T.WebGLRenderTarget(size, size, {
    samples: look==='pixel' ? 4 : 0,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  })
  target.depthTexture = new T.DepthTexture(size, size)
  const material = new T.ShaderMaterial({
    defines: painted ? { PAINTED: 1 } : {},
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
    #ifdef PAINTED
    float thick=2.46;
    #else
    float thick=pixel?2.16:4.48;
    #endif
    for(int i=0;i<8;i++){
      float a=float(i)*.785398;
      vec2 dir=vec2(cos(a),sin(a));
      float next=texture2D(z,p+dir*px*thick).r;
      outer=max(outer,step(next,.9));
      float delta=d-next;
      #ifdef PAINTED
      inner=max(inner,smoothstep(.0018,.0048,delta));
      if(dir.x<-.2||dir.y>.8)rim=max(rim,step(.9,next));
      #else
      inner=max(inner,smoothstep(.003,.011,delta));
      if(dir.y>.1||dir.x<-.2)rim=max(rim,smoothstep(.01,.025,texture2D(z,p+dir*px*thick*1.32).r-d));
      #endif
    }
    if(d>.9){
      if(outer>.0) gl_FragColor=vec4(plum,1.);
      else gl_FragColor=vec4(plum*c.a,c.a);
      return;
    }
    #ifdef PAINTED
    vec3 col=sRGBTransferOETF(c).rgb;
    float shadow=1.-smoothstep(.06,.68,lum(col));
    col+=vec3(.04,-.026,.03)*shadow*(1.-shadow*.48);
    col=mix(col,vec3(1.,.706,.284),rim*.91);
    col=smoothstep(vec3(.028),vec3(.984),col)*.23+col*.77;
    col=floor(col*32.+.5)/32.;
    #else
    vec3 col=pow(max(c.rgb,vec3(0.)),vec3(.4545));
    float l=lum(col);
    col=mix(vec3(l),col,1.22);
    float q=floor(l*4.8+.28)/4.8;
    col=col*(.4+.6*q/max(l,.01));
    col=mix(plum*vec3(1.,.51,1.45),col,smoothstep(.02,.53,l)*.76+.24);
    col+=vec3(.14,-.024,.069)*(1.-smoothstep(.18,.61,l));
    col=mix(col,vec3(1.,.72,.35),rim*.71);
    if(!pixel && l<.43 && fract((p.x+p.y)*114.)<.2)col=mix(col,plum,.37);
    if(pixel){
      vec3 rgb=pow(max(c.rgb,vec3(0.)),vec3(.4545));
      float shade=floor(clamp(lum(rgb)*1.12,0.,1.)*6.)/6.;
      col=mix(vec3(.12,.03,.17),rgb, .83)+vec3(.13,-.028,.046)*(1.-shade);
      col=col*(.46+.54*shade/max(.04,l));
      if(rgb.g>rgb.r*1.13 && rgb.g>rgb.b*1.06){
        col=mix(vec3(.047,.145,.154),vec3(.04,.588,.349),shade);
      }
      if(rgb.r>rgb.g*2.35&&rgb.r>rgb.b*1.5){
        col=mix(vec3(.4,.014,.177),vec3(1.,.04,.341),shade*1.62);
      }
      if(rgb.r>.69&&rgb.g>.45&&rgb.b<.24)col=vec3(1.,.67+.27*shade,.04);
      if(l>.68 && rgb.b>.42) col=mix(vec3(1.,.73,.54),vec3(1.,.963,.78),shade);
      if(l<.107)col=plum;
      if(rgb.r>rgb.g*1.1 && rgb.b>rgb.g*.665 && l>.46)col+=vec3(.091,.071,.047);
      col=mix(col,vec3(1.,.744,.266),rim*.92);
      col=floor(col*16.+.5)/16.;
    }
    #endif
    #ifdef PAINTED
    col=mix(col,plum,inner*.98);
    #else
    col=mix(col,plum,inner*.92);
    #endif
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
