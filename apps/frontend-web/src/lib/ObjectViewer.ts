import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

class TextureDetails {
  name!: string;
  transparent?: boolean;
  wrap?: boolean;
  tiling?: number[];
  offset?: number[];
}

class CustomizationDetails {
  name!: string;
  colors!: string[];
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
  customization?: CustomizationDetails;
}

export default class ObjectViewer {
  container: HTMLElement;
  scale: number = 1;
  modelName!: string;
  customizationDetails?: CustomizationDetails;

  scene!: THREE.Scene;
  camera!: THREE.PerspectiveCamera;
  renderer!: THREE.WebGLRenderer;
  controls!: OrbitControls;
  animationId?: number;

  model!: THREE.Object3D;
  lightDirectional!: THREE.DirectionalLight;
  lightAmbient!: THREE.AmbientLight;
  gridHelper!: THREE.GridHelper;

  constructor(container: HTMLElement, options: ObjectViewerOptions) {
    this.container = container;

    this.modelName = options.modelName;

    if (options.scale) this.scale = options.scale;
    if (options.customization) this.customizationDetails = options.customization;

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
    this.camera.position.z = 5;

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setClearColor(0xdddddd);
    this.container.appendChild(this.renderer.domElement);

    // controls
    this.camera.position.set(-10, 10, 0);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0, 0);
    this.controls.minPolarAngle = 0;
    this.controls.maxPolarAngle = Math.PI * 0.5;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 20;
    this.controls.update();

    // load model
    this.loadModel();

    // lighting
    this.lightAmbient = new THREE.AmbientLight(0xffffff, 0.3);
    this.lightDirectional = new THREE.DirectionalLight(0xffffff, 0.7);
    this.lightDirectional.position.set(5, 10, 7.5);

    this.scene.add(this.lightDirectional);
    this.scene.add(this.lightAmbient);

    // grid
    this.gridHelper = new THREE.GridHelper(20, 60); // to match length in cm, we x3 the divisions (looks not good, maybe we can revert later)
    this.scene.add(this.gridHelper);

    this.animate();
  }

  private async loadModel() {

    // import default schema if customizations arent specified
    if (!this.customizationDetails) {
      this.customizationDetails = await CustomizationDetails.tryGet(this.modelName);
      if (!this.customizationDetails) {
        console.error("ObjectViewer: Can't fetch the shema for this object");
        return;
      }
    }

    // load model
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      `models/${this.modelName}.glb`,
      (gltf) => {
        this.model = gltf.scene;
        this.model.scale.set(this.scale, this.scale, this.scale);

        // process all meshes materials etc

        // set materials
        this.model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.material = new THREE.MeshStandardMaterial();
          }
        })

        // set colors and textures
        this.customizationDetails?.colors?.forEach((color, i) => this.applyColor(i, color));

        const textureLoader = new THREE.TextureLoader();
        this.customizationDetails?.textures?.forEach((textureDetails, i) => {
          if (textureDetails == null) return;

          textureLoader.load(`textures/${textureDetails.name}.png`,
            (texture) => {
              
              // update tiling and offset
              if (textureDetails.tiling) texture.repeat = new THREE.Vector2().fromArray(textureDetails.tiling);
              if (textureDetails.offset) texture.offset = new THREE.Vector2().fromArray(textureDetails.offset);

              // update wrapping
              const wrappingType = (textureDetails.wrap ?? true) ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
              texture.wrapS = wrappingType;
              texture.wrapT = wrappingType;
              texture.needsUpdate = true;

              this.applyTexture(i, texture, textureDetails.transparent ?? false);
            }
          );
        });

        // add to scene
        this.scene.add(gltf.scene);

        // focus camera to this
        const boundingBox = new THREE.Box3().expandByObject(gltf.scene);
        boundingBox.getCenter(this.controls.target);  // ?? why vec3 is a class :D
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
  private applyColor(partIndex: number, color: string) {
    const mesh = this.model.getObjectByName(`mesh_${partIndex}`);
    if (!(mesh instanceof THREE.Mesh)) {
      console.warn(`ObjectViewer: No mesh is named as mesh_${partIndex}`);
      return;
    }

    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.color.set(color);
  }

  // Applies color to the mesh and saves it into the details
  public updateColor(partIndex: number, color: string) {
    if (!this.customizationDetails) {
      console.warn("ObjectViewer: CustomizationDetails are missing!");
      return;
    }

    if (!this.customizationDetails.colors || this.customizationDetails.colors.length <= partIndex) {
      console.warn(`ObjectViewer: Schema doesn't have color ${partIndex} specified for ${this.customizationDetails.name}`);
      return;
    }

    this.customizationDetails.colors[partIndex] = color;
    this.applyColor(partIndex, color);
  }

  // Applies texture to the mesh
  private applyTexture(partIndex: number, texture: THREE.Texture, isTransparent: boolean) {
    const mesh = this.model.getObjectByName(`mesh_${partIndex}`);
    if (!(mesh instanceof THREE.Mesh)) {
      console.warn(`ObjectViewer: No mesh is named as mesh_${partIndex}`);
      return;
    }

    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.map = texture;
    mat.transparent = isTransparent;
    mat.needsUpdate = true;
  }

  public onWindowResize() {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }

  public destroy() {
    if (this.animationId) cancelAnimationFrame(this.animationId);

    // Dispose of Three.js objects
    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);

    // TODO: dispose geometries, materials, textures

  }
}
