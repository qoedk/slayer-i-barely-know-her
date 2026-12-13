import * as THREE from 'three';
import type { Sim } from '../sim/sim';

/**
 * The three.js view of a Sim. It reads state and never writes it, so a renderer bug can never split a game.
 * Units are one instanced mesh, the start of the draw-call budget in DESIGN §9.
 */
export class Stage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.OrthographicCamera;
  private readonly units: THREE.InstancedMesh;
  private readonly matrix = new THREE.Matrix4();

  constructor(
    canvas: HTMLCanvasElement,
    private readonly sim: Sim,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene.background = new THREE.Color('#f4efe6');

    const size = sim.config.mapSize;
    // Tower's fixed isometric view: looking down the diagonal from a fixed height.
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
    this.camera.position.set(size / 2 + size, size, size / 2 + size);
    this.camera.lookAt(size / 2, 0, size / 2);

    this.scene.add(new THREE.HemisphereLight('#ffffff', '#b9a88f', 2.2));
    const sun = new THREE.DirectionalLight('#ffffff', 1.4);
    sun.position.set(-10, 30, 20);
    this.scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(size, 0.4, size),
      new THREE.MeshLambertMaterial({ color: '#9cba7f' }),
    );
    ground.position.set(size / 2, -0.2, size / 2);
    this.scene.add(ground);

    this.units = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.6, 0.9, 0.6),
      new THREE.MeshLambertMaterial({ color: '#7a3b69' }),
      Math.max(1, sim.units.length),
    );
    this.scene.add(this.units);
    this.resize();
  }

  resize(): void {
    const w = this.renderer.domElement.clientWidth || window.innerWidth;
    const h = this.renderer.domElement.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    const half = this.sim.config.mapSize * 0.62;
    const aspect = w / h;
    this.camera.left = -half * aspect;
    this.camera.right = half * aspect;
    this.camera.top = half;
    this.camera.bottom = -half;
    this.camera.updateProjectionMatrix();
  }

  draw(): void {
    this.sim.units.forEach((u, i) => {
      this.matrix.makeTranslation(u.x, 0.45, u.z);
      this.units.setMatrixAt(i, this.matrix);
    });
    this.units.count = this.sim.units.length;
    this.units.instanceMatrix.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }
}
