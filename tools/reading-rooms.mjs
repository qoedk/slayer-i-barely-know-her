// node tools/reading-rooms.mjs generates the command atlas and review sheets from gameplay models.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
const server = await createServer({ server: { host: '127.0.0.1', port: 5198, strictPort: true, hmr: false } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
try {
  const page = await browser.newPage()
  await page.route('**/preview.html', r => r.fulfill({ contentType:'text/html', body:'<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  const images = await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const {settlement} = await import('/src/render/homestead.ts')
    const {courts} = await import('/src/i18n/registry.ts')
    const r = new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
    const make = (width,height) => {
      const c = document.createElement('canvas')
      c.width=width
      c.height=height
      return c.getContext('2d')
    }
    const atlas=make(96,96*courts.length)
    const playing=make(7*220,courts.length*210)
    const grey=make(playing.canvas.width,playing.canvas.height)
    const close=make(playing.canvas.width,playing.canvas.height)
    const scene=new T.Scene(), light=new T.DirectionalLight(0xffeed9,2.4)
    light.position.set(3,8,5)
    scene.add(light,new T.HemisphereLight(0xfffaff,0xffdddd,2.2))
    r.setSize(256,256)
    for (const [i,court] of courts.entries()){
      const style=court.art.architecture
      const {house,library,forge,workshop,outpost}=settlement(style,false)
      const before=settlement(style,false,false).library
      const enemy=settlement(style,true).library
      for(const [j,obj] of [house,forge,workshop,outpost,before,library,enemy].entries()){
        scene.add(obj)
        const box=new T.Box3().setFromObject(obj)
        const centre=box.getCenter(new T.Vector3())
        const cam=new T.OrthographicCamera(-1,1,1,-1,.1,100)
        function draw(span,rear=false){
          cam.position.set(4,11,rear?-8:8).add(centre)
          cam.lookAt(centre)
          cam.zoom=2/span
          cam.updateProjectionMatrix()
          r.render(scene,cam)
        }
        for(const [ctx,span] of [[playing,28*210/720],[close,6.6]]){
          draw(span)
          ctx.fillStyle=i%2?'#b4b99b':'#233a42'
          ctx.fillRect(j*220,i*210,220,210)
          ctx.drawImage(r.domElement,j*220+5,i*210,210,210)
        }
        draw(28*210/720,true)
        grey.fillStyle=i%2?'#444':'#bbb'
        grey.fillRect(j*220,i*210,220,210)
        grey.filter='grayscale(1)'
        grey.drawImage(r.domElement,j*220+5,i*210,210,210)
        if(obj===library){
          draw(1)
          cam.updateMatrixWorld()
          const projected=new T.Box3()
          obj.traverseVisible(mesh=>{
            if(!mesh.isMesh)return
            const a=mesh.geometry.attributes.position
            const matrix=new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,mesh.matrixWorld)
            for(let k=0;k<a.count;k++)projected.expandByPoint(new T.Vector3().fromBufferAttribute(a,k).applyMatrix4(matrix))
          })
          const size=projected.getSize(new T.Vector3()), mid=projected.getCenter(new T.Vector3())
          cam.zoom=1.84/Math.max(size.x,size.y)
          cam.position.add(new T.Vector3(mid.x,mid.y,0).applyQuaternion(cam.quaternion))
          cam.updateProjectionMatrix()
          r.render(scene,cam)
          atlas.drawImage(r.domElement,0,i*96,96,96)
        }
        scene.remove(obj)
      }
    }
    r.dispose()
    return [atlas,playing,grey,close].map(c=>c.canvas.toDataURL().split(',')[1])
  })
  await mkdir('output/reading',{recursive:true})
  for(const [i,name] of ['public/reading-rooms','output/reading/playing','output/reading/rear','output/reading/close'].entries())
    await writeFile(name+'.png',Buffer.from(images[i],'base64'))
} finally {
  await browser.close()
  await server.close()
}
