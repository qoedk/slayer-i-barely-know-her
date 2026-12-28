import { graphicsMode } from '../graphics'
import { passName } from './xbox'
import * as T from 'three'
import { landscape } from '../sim/terrain'
import { homeX, homeZ } from '../data/realm'
import { port } from '../sim/terrain'
import { wideView, type GraphicsProfile } from '../data/graphics'
import { vec } from './craft'

// Render the mirrored harbour at reduced resolution. World-space waves keep
// moving smoothly between reflection updates, even when the camera is still.
export function fjord() {
  const reflection = new T.WebGLRenderTarget(1, 1)
  const mirrorCamera = new T.Matrix4()
  const time = { value: 0 }
  const piers = (port.head ? [...port.landings, port.head] : port.landings).map(
    ([x, z, width, length]) => new T.Vector4(x, z, width / 2 - 0.08, length - 0.52),
  )
  const material = new T.MeshStandardMaterial({ roughness: 0.58 })
  material.name = 'HarbourWater'
  const flat = new T.MeshBasicMaterial({ color: landscape ? new T.Color(landscape.water[0]) : new T.Color(.024,.19,.25) })
  flat.name = 'XboxWater'
  const defines: Record<string, number> = { USE_UV: 1 }
  material.defines = defines
  material.customProgramCacheKey = () => 'piers-' + piers.length
  material.onBeforeCompile = (shader) => {
    shader.uniforms.deepTint = { value: landscape ? new T.Color(landscape.water[0]) : new T.Color(.015,.102,.15) }
    shader.uniforms.shallowTint = { value: landscape ? new T.Color(landscape.water[1]) : new T.Color(.075,.343,.315) }
    shader.uniforms.mirrorCamera = { value: mirrorCamera }
    shader.uniforms.clock = time
    shader.uniforms.piers = { value: piers }
    shader.uniforms.mirror = { value: reflection.texture }
    shader.vertexShader =
      'uniform mat4 mirrorCamera;varying vec3 world;varying vec2 screen;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
   #include <project_vertex>
   world=(modelMatrix*vec4(position,1.)).xyz;
   screen=0.5+0.5*(mirrorCamera*vec4(world,1.)).xy;
   `,
      )
    shader.fragmentShader =
      `
   varying vec3 world;varying vec2 screen;
   uniform sampler2D mirror;uniform float clock;
   uniform vec4 piers[${piers.length}];
   uniform vec3 deepTint, shallowTint;
   float postDistance(vec2 point,vec4 pier,float spans){
     vec2 q=abs(point-pier.xy);
     float n=clamp(floor((q.y/pier.w+.5)*spans+.5),0.,spans);
     return length(vec2(q.x-pier.z,q.y-(n/spans-.5)*pier.w));
   }
   float hash(vec2 p){
     vec3 k=fract(vec3(p.xyx)*.1031);
     k+=dot(k,k.yzx+33.33);
     return fract((k.x+k.y)*k.z);
   }
   float noise(vec2 p){
     vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
     return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),
                mix(hash(a+vec2(0.,1.)),hash(a+1.),b.x),b.y);
   }
   ` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
    vec2 p=world.xz;
    float t=clock*.46;
    float a=noise(p*vec2(1.7,5.1)+vec2(.4*t,-t));
    float b=noise(p*vec2(3.2,12.)+vec2(-.8*t,1.3*t));
    float c=noise(p*vec2(.67,1.5)-vec2(t*.28));
    float wave=.55*a+.26*b+.19*c;
    float nearLand=1.-smoothstep(.2,5.5,vUv.y);
    vec3 tide=mix(deepTint,shallowTint,nearLand+.32*(c-.5));
    diffuseColor.rgb=tide*(.9+.38*wave);
   `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    #ifndef SAFE_WATER
    vec2 delta=vec2((b-.5)*.021,(wave-.5)*.098);
    vec3 reflected=texture2D(mirror,clamp(screen+delta,.001,.999)).rgb;

    outgoingLight=mix(outgoingLight,reflected*vec3(.8,.96,1.),.36+.14*a);
    #endif
    float glint=smoothstep(.733,.82,wave+.045*sin(p.y*50.+a*7.+t));
    outgoingLight+=vec3(.5,.8,.83)*glint+.06*smoothstep(.65,.73,wave);
    float dist=postDistance(vUv,piers[0],4.);
    for(int i=1;i<${piers.length};i++) dist=min(dist,postDistance(vUv,piers[i],3.));
    float crest=sin((dist+.065*a)*34.-t*5.);
    float froth=smoothstep(.71,.96,crest)*smoothstep(.19,.62,b)*(1.-smoothstep(.13,.57,dist));
    outgoingLight*=.45+.55*smoothstep(.12,.77,dist);
    outgoingLight+=froth*vec3(.19,.34,.32);
    #include <opaque_fragment>
   `,
        )
  }
  const geo = new T.PlaneGeometry(640, 380)
  geo.rotateX(-Math.PI * 0.5)
  const pos = geo.getAttribute('position'),
    uv = geo.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) - homeX(), pos.getZ(i) - homeZ())
  const water = new T.Mesh<T.PlaneGeometry, T.Material>(geo, material)
  water.receiveShadow = true
  const clipping = [new T.Plane(vec(0, -1, 0), 0.005)]
  let last = -1,
    idleInterval = 0.16,
    movingInterval = 0
  function invalidate() {
    last = -Infinity
  }
  function configure(profile: GraphicsProfile) {
    water.material = graphicsMode.peek() === 'xbox' ? flat : material
    if (!profile.depthSamples) defines.SAFE_WATER = 1
    else delete defines.SAFE_WATER
    material.needsUpdate = true
    reflection.setSize(...profile.reflection)
    invalidate()
    idleInterval = profile.reflectionIdle
    movingInterval = profile.reflectionMoving
  }
  function update(
    renderer: T.WebGLRenderer,
    scene: T.Scene,
    root: T.Group,
    camera: T.OrthographicCamera,
    t: number,
    dirty: boolean,
  ) {
    time.value = t
    if (defines.SAFE_WATER) return
    // Sample the previous orthographic projection between updates so the
    // reflection stays anchored to the shore during a pan.
    const wide = camera.top * 2 >= wideView.enter
    const interval = dirty ? movingInterval : idleInterval
    const floor = wide ? (dirty ? wideView.reflectionMoving : wideView.reflectionIdle) : 0
    if (t - last < Math.max(interval, floor)) return
    mirrorCamera.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const oldClip = renderer.clippingPlanes
    const oldShadow = renderer.shadowMap.autoUpdate
    const prev = renderer.getRenderTarget()
    const oldScale = root.scale.y
    const visible = water.visible
    // A failed pass can be followed by a driver restore at the very same
    // game tick. Never leave the real world upside down or mark a miss valid.
    try {
      water.visible = false
      root.scale.y = -oldScale
      renderer.clippingPlanes = clipping
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(reflection)
      passName.set(renderer, 'Reflection')
      renderer.render(scene, camera)
      last = t
    } finally {
      root.scale.y = oldScale
      water.visible = visible
      renderer.clippingPlanes = oldClip
      renderer.shadowMap.autoUpdate = oldShadow
      renderer.setRenderTarget(prev)
    }
  }
  return { water, configure, update, invalidate }
}
