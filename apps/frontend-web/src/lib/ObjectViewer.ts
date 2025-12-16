import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

class TextureDetails {
  partName!: string;
  name!: string;
  transparent?: boolean;
  wrap?: boolean;
  tiling?: number[];
  offset?: number[];
}

export class CustomizationDetails {
  name!: string;
  colors!: {partName: string, value: string}[];
  textures?: (TextureDetails | null)[];

  static async tryGet(name: string) {
    const raw = await fetch(`models/${name}.schema.json`);
    const details = (await raw.json()) as CustomizationDetails;

    details.textures?.forEach((tex) => {
      if (tex == null) return;
       
      tex.transparent ??= false;
      tex.wrap ??= true;
    });

    return details;
  }
}

export interface ObjectViewerOptions {
  modelName: string;
  scale?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
}

export default class ObjectViewer {
  container: HTMLElement;
  modelName!: string;
  
  scale = 1;
  autoRotate = false;
  autoRotateSpeed = 1;

  customizationDetails?: CustomizationDetails;

  scene!: THREE.Scene;
  camera!: THREE.PerspectiveCamera;
  renderer!: THREE.WebGLRenderer;
  controls!: OrbitControls;
  animationId?: number;

  model!: THREE.Object3D;
  lightDirectional!: THREE.DirectionalLight;
  lightAmbient!: THREE.AmbientLight;
  stars!: THREE.Points;

  textureLoader = new THREE.TextureLoader();

  constructor(container: HTMLElement, options: ObjectViewerOptions) {
    this.container = container;
    this.modelName = options.modelName;

    if (options.scale) this.scale = options.scale;
    if (options.autoRotate !== undefined)
      this.autoRotate = options.autoRotate;
    if (options.autoRotateSpeed)
      this.autoRotateSpeed = options.autoRotateSpeed;

    this.init();
  }

  public init() {
    // create scene, camera, renderer
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      75,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      1000
    );

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(
      this.container.clientWidth,
      this.container.clientHeight
    );
    this.renderer.setClearColor(0x000000);
    this.container.appendChild(this.renderer.domElement);

    this.createStarfield();

    this.camera.position.set(-10, 10, 0);

    this.controls = new OrbitControls(
      this.camera,
      this.renderer.domElement
    );
    this.controls.target.set(0, 0, 0);
    this.controls.minPolarAngle = 0;
    this.controls.maxPolarAngle = Math.PI * 0.5;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 20;
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = this.autoRotateSpeed;
    this.controls.update();

    // lighting
    this.lightAmbient = new THREE.AmbientLight(0xffffff, 0.3);
    this.lightDirectional = new THREE.DirectionalLight(0xffffff, 0.7);
    this.lightDirectional.position.set(5, 10, 7.5);

    this.scene.add(this.lightDirectional);
    this.scene.add(this.lightAmbient);

    this.loadModel();
    this.animate();
  }


  private createStarfield() {
    const starGeometry = new THREE.BufferGeometry();
    const count = 2000;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < positions.length; i++) {
      positions[i] = (Math.random() - 0.5) * 2000;
    }

    starGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1,
      sizeAttenuation: false,
    });

    this.stars = new THREE.Points(starGeometry, starMaterial);
    this.scene.add(this.stars);
  }

  private async loadModel() {
    if (!this.customizationDetails) {
      this.customizationDetails =
        await CustomizationDetails.tryGet(this.modelName);

      if (!this.customizationDetails) {
        console.error("ObjectViewer: schema fetch failed");
        return;
      }
    }

    const loader = new GLTFLoader();
    loader.load(`models/${this.modelName}.glb`, (gltf) => {
      this.model = gltf.scene;
      this.model.scale.set(this.scale, this.scale, this.scale);

      this.model.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.material = new THREE.MeshStandardMaterial();
        }
      });

      this.customizationDetails.colors.forEach((c) =>
        this.applyColor(c.partName, c.value)
      );

      this.customizationDetails.textures?.forEach((t) => {
        if (!t) return;

        this.textureLoader.load(
          `textures/${t.name}.png`,
          (texture) => {
            if (t.tiling)
              texture.repeat.fromArray(t.tiling);
            if (t.offset)
              texture.offset.fromArray(t.offset);

            const wrap =
              t.wrap ?? true
                ? THREE.RepeatWrapping
                : THREE.ClampToEdgeWrapping;

            texture.wrapS = wrap;
            texture.wrapT = wrap;
            texture.needsUpdate = true;

            this.applyTexture(
              t.partName,
              texture,
              t.transparent ?? false
            );
          }
        );
      });

      this.scene.add(this.model);

      const box = new THREE.Box3().expandByObject(this.model);
      box.getCenter(this.controls.target);

      this.controls.autoRotate = this.autoRotate;
      this.controls.autoRotateSpeed = this.autoRotateSpeed;
    });
  }

  public animate = () => {
    this.animationId = requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  public updateScale(scale: number) {
    this.scale = scale;
    this.model.scale.set(this.scale, this.scale, this.scale);
  }

  // Applies color to the mesh
  public applyColor(partName: string, color: string) {
    const mesh = this.model.getObjectByName(partName);
    if (!(mesh instanceof THREE.Mesh)) {
      console.warn(`ObjectViewer: No mesh is named as ${partName}`);
      return;
    }

    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.color.set(color);
  }

  // Applies texture to the mesh
  public applyTexture(partName: string, texture: THREE.Texture, isTransparent: boolean) {
    const mesh = this.model.getObjectByName(partName);
    if (!(mesh instanceof THREE.Mesh)) {
      console.warn(`ObjectViewer: No mesh is named as ${partName}`);
      return;
    }

    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.map = texture;
    mat.transparent = isTransparent;
    mat.needsUpdate = true;
  }

  public applyTextureByUrl(partName: string, url: string, isTransparent: boolean = false, flipY: boolean = false) {
    this.textureLoader.load(url,
      (texture) => {
        texture.flipY = flipY;
        this.applyTexture(partName, texture, isTransparent);
      }
    );
  }

  public onCanvasResize() {
    this.camera.aspect =
      this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(
      this.container.clientWidth,
      this.container.clientHeight
    );
  }

  public destroy() {
    if (this.animationId)
      cancelAnimationFrame(this.animationId);

    if (this.stars) {
      this.stars.geometry.dispose();
      (this.stars.material as THREE.Material).dispose();
    }

    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);
  }
}
