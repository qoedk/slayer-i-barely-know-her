import { drawScene, passName } from './xbox'
import { compatibility } from './backend'
import { cols, rows } from '../sim/terrain'
import { region } from '../data/realm'
import { settings } from '../data/harbour'
import { graphicsMode } from '../graphics'
import { graphicsProfiles, wideView, type GraphicsProfile } from '../data/graphics'
import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Orthographic depth is linear. Use it for both contact shading and a shallow
// focal plane so the folds of a costume stay sharp against the busy village.
export function lens(renderer: T.WebGLRenderer, camera: T.OrthographicCamera) {
  const size = new T.Vector2()
  // Store depth in colour on drivers that cannot sample a depth attachment.
  const packed = renderer.domElement.dataset.depthFallback
    ? new T.WebGLRenderTarget(1, 1, { minFilter: T.NearestFilter, magFilter: T.NearestFilter })
    : undefined
  const depthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  const buffer = new T.WebGLRenderTarget(1, 1, {
    type: compatibility || !graphicsProfiles[graphicsMode.peek()].depthSamples ? T.UnsignedByteType : T.HalfFloatType,
    depthTexture: packed ? null : new T.DepthTexture(1, 1, compatibility ? T.UnsignedShortType : T.UnsignedIntType),
    samples: compatibility ? 0 : 4,
  })
  const memory = new Uint8Array(cols * rows * (compatibility ? 4 : 1))
  const chart = new T.DataTexture(memory, cols, rows, compatibility ? T.RGBAFormat : T.RedFormat)
  chart.magFilter = chart.minFilter = T.LinearFilter
  chart.needsUpdate = true
  const uniforms = {
    survey: { value: chart },
    inverse: { value: new T.Matrix4() },
    bounds: { value: new T.Vector4(region.west, region.north, cols, rows) },
    unit: { value: region.unit },
    colour: { value: buffer.texture },
    depth: { value: packed?.texture ?? buffer.depthTexture },
    resolution: { value: size },
    span: { value: camera.far - camera.near },
    height: { value: 0 },
    focus: { value: 0 },
    portrait: { value: 0 },
    tapCount: { value: 16 },
    blurStrength: { value: 1 },
  }
  const shader = new T.ShaderMaterial({
    uniforms,
    defines: { TAPS: uniforms.tapCount.value, PACKED_DEPTH: packed ? 1 : 0 },
    depthWrite: false,
    depthTest: false,
    vertexShader: `
    varying vec2 coord;
    void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}
   `,
    fragmentShader: `
    varying vec2 coord;
    uniform sampler2D survey;
    uniform mat4 inverse;
    uniform vec4 bounds;
    uniform float unit;
    uniform sampler2D colour;
    uniform sampler2D depth;
    uniform float span;
    uniform vec2 resolution;
    uniform float height;
    uniform float focus;
    uniform float portrait;
    uniform float tapCount;
    uniform float blurStrength;
    #if PACKED_DEPTH
    #include <packing>
    float readDepth(vec2 uv){return unpackRGBAToDepth(texture2D(depth,uv));}
    #else
    float readDepth(vec2 uv){return texture2D(depth,uv).r;}
    #endif
    float z(vec2 uv){return readDepth(uv)*span;}
    void main(){
     vec2 offset=coord-.5;
     #if TAPS > 0
     float d=z(coord);
     float pixel=height/resolution.y;
     float f=abs(focus-d);
     float blur=mix(smoothstep(3.2,12.,f)*.003,smoothstep(.64,4.4,f)*.011,portrait)*blurStrength;
     vec2 slope=vec2(dFdx(d),dFdy(d))/pixel;
     vec3 normal=normalize(vec3(clamp(slope,-6.,6.),1.));
     #endif
     float seen=1.;
     vec3 cloud=vec3(0.);
     if(portrait<0.5){
      vec3 p=(inverse*vec4(coord*2.-1.,readDepth(coord)*2.-1.,1.)).xyz;
      vec2 uv=((p.xz-bounds.xy)/unit+0.5)/bounds.zw;
      seen=texture2D(survey,uv).r;
      float mist=0.5+0.26*sin(p.x*0.41+p.z*0.23)+0.15*sin(p.z*0.73+sin(p.x*0.33));
      cloud=mix(vec3(.012,.029,.042),vec3(.055,.105,.113),mist);
     }
     // Opaque fog hides the entire composite, including contact shade and blur.
     vec3 light=cloud;
     if(seen>.04){
     light=texture2D(colour,coord).rgb;
     #if TAPS > 0
     float weights=1.,shade=0.;
     float angle=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     vec2 dir=vec2(cos(angle),sin(angle));
     for(int i=0;i<TAPS;++i){
       dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
       float a=(float(i)+.5)/tapCount;
       vec2 delta=dir*(a*a*.36+.025);
       float dz=d-z(coord+delta/(pixel*resolution));
       vec3 ray=vec3(delta,dz);
       float lengthSq=dot(ray,ray);
       shade+=max(0.,dot(normal,ray)*inversesqrt(lengthSq)-.108)/(1.+lengthSq*8.);
       if(blur>.00012){
         vec2 uv=coord+dir*sqrt(a)*blur*resolution.y/resolution;
         float w=smoothstep(-1.1,-.12,z(uv)-d);
         light+=texture2D(colour,uv).rgb*w;
         weights+=w;
       }
     }
     light/=weights;
     light*=max(.4,1.-shade*.129*16./tapCount);
     #endif
     // A cool falloff at the edges offsets warm hearths and lanterns.
     float fade=smoothstep(.08,.54,dot(offset,offset));
     light*=mix(vec3(1.),vec3(.54,.65,.76),fade);
     if(seen<.94){
      float grey=dot(light,vec3(.22,.6,.18));
      vec3 explored=mix(cloud,mix(light,vec3(grey*.66,grey*.83,grey),.43)*.49,smoothstep(.04,.31,seen));
      light=mix(explored,light,smoothstep(.44,.94,seen));
    }
    }
    gl_FragColor=vec4(light,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }
   `,
  })
  // Use a second compiled loop at strategic scale. Both passes read the
  // same targets, so switching zoom never reallocates the framebuffer.
  const distant = new T.ShaderMaterial({
    uniforms: { ...uniforms, tapCount: { value: wideView.depthSamples } },
    defines: { TAPS: wideView.depthSamples, PACKED_DEPTH: packed ? 1 : 0 },
    depthWrite: false,
    depthTest: false,
    vertexShader: shader.vertexShader,
    fragmentShader: shader.fragmentShader,
  })
  if (compatibility) {
    // The depth slope uses dFdx/dFdy. In ESSL 1.00 the compiler also needs
    // the extension directive, even when the driver has accepted the probe.
    for (const pass of [shader, distant]) Object.assign(pass.extensions,{derivatives:true})
  }
  shader.name = 'HarbourFog'
  distant.name = 'WideFog'
  // Preserve the same depth reconstruction and chart, with a single
  // colour sample and opaque unexplored cells. No lighting or noise loop.
  const xbox = new T.RawShaderMaterial({
    name: 'XboxFog',
    uniforms: { ...uniforms, chartMatrix: uniforms.inverse },
    depthWrite: false,
    depthTest: false,
    vertexShader: 'precision highp float; attribute vec3 position; attribute vec2 uv;' + shader.vertexShader,
    fragmentShader: `
      precision highp float;
      varying vec2 coord;
      uniform sampler2D survey, colour, depth;
      uniform mat4 chartMatrix;
      uniform vec4 bounds;
      uniform float unit, portrait;
      void main(){
        float seen=1.;
        if(portrait<.5){
          float z=${packed ? 'dot(texture2D(depth,coord).rg,vec2(1.,1./255.))' : 'texture2D(depth,coord).r'};
          vec4 p=chartMatrix*vec4(coord*2.-1., z*2.-1., 1.);
          seen=texture2D(survey, ((p.xz-bounds.xy)/unit+.5)/bounds.zw).r;
        }
        vec3 light=texture2D(colour,coord).rgb;
        float visibility=.31*smoothstep(.04,.31,seen)+.69*smoothstep(.44,.94,seen);
        vec3 rgb=mix(vec3(.029,.059,.079),light,visibility);
        vec3 srgb=mix(rgb*12.92,1.055*pow(rgb,vec3(1./2.4))-.055,step(vec3(.0031308),rgb));
        gl_FragColor=vec4(srgb,1.);
      }
    `,
  })
  const quad = new FullScreenQuad(shader)
  let visibilityRevision = -1
  function configure(profile: GraphicsProfile) {
    const type = compatibility || !profile.depthSamples ? T.UnsignedByteType : T.HalfFloatType
    if (!compatibility && (buffer.samples !== profile.multisampling || buffer.texture.type !== type)) {
      buffer.texture.type = type
      buffer.samples = profile.multisampling
      buffer.dispose()
    }
    // Let the driver schedule independent texture reads for the entire kernel.
    if (shader.defines.TAPS !== profile.depthSamples) {
      shader.defines.TAPS = profile.depthSamples
      shader.needsUpdate = true
    }
    uniforms.tapCount.value = profile.depthSamples
    uniforms.blurStrength.value = profile.blur
  }
  function render(
    scene: T.Scene,
    focus: number,
    portrait: number,
    visibility?: Uint8Array,
    revision = -1,
  ) {
    renderer.getDrawingBufferSize(size)
    buffer.setSize(size.x, size.y)
    if (visibility) {
      if (revision !== visibilityRevision) {
        if (compatibility) for (let i=0;i<visibility.length;i++) memory[i*4]=visibility[i]!
        else memory.set(visibility)
        chart.needsUpdate = true
        visibilityRevision = revision
      }
      uniforms.inverse.value
        .makeRotationY(-settings.camera.angle)
        .multiply(camera.matrixWorld)
        .multiply(camera.projectionMatrixInverse)
    }
    uniforms.height.value = camera.top * 2
    uniforms.focus.value = focus - camera.near
    uniforms.portrait.value = portrait
    const consoleMode = graphicsMode.peek() === 'xbox'
    if (packed && !(consoleMode && portrait)) {
      packed.setSize(size.x, size.y)
      const original = scene.overrideMaterial
      const background = scene.background
      try {
        scene.background = new T.Color(0xffffff)
        renderer.setRenderTarget(packed)
        if (consoleMode) drawScene(renderer, scene, camera, 'Packed depth', true)
        else {
          scene.overrideMaterial = depthMaterial
          passName.set(renderer, 'Packed depth')
          renderer.render(scene, camera)
        }
      } finally {
        scene.overrideMaterial = original
        scene.background = background
        renderer.setRenderTarget(null)
      }
    }
    renderer.setRenderTarget(buffer)
    try {
      drawScene(renderer, scene, camera, portrait ? 'Wardrobe' : 'Harbour')
    } finally {
      renderer.setRenderTarget(null)
    }
    quad.material = !portrait && camera.top * 2 >= wideView.enter &&
      uniforms.tapCount.value > wideView.depthSamples ? distant : shader
    if (consoleMode) quad.material = xbox
    passName.set(renderer, 'Fog')
    quad.render(renderer)
  }
  function prepare(scene: T.Scene) {
    // Match the offscreen colour space and tone mapping of the actual studio pass.
    const previous = renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(buffer)
      passName.set(renderer, 'Scene preparation')
      renderer.compile(scene, camera)
    } finally {
      renderer.setRenderTarget(previous)
    }
  }
  function prepareWide() {
    // Match FullScreenQuad's non-indexed triangle and screen colour space.
    const geometry = new T.BufferGeometry()
    renderer.compile(new T.Mesh(geometry, distant), camera)
    geometry.dispose()
  }
  return { configure, render, prepare, prepareWide }
}
