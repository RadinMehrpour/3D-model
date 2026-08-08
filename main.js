import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222222);


// Camera
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 2, 5);


// Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.body.appendChild(renderer.domElement);

// Orbit Controls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;

controls.enableZoom = true;
controls.enablePan = true;

controls.minDistance = 2;
controls.maxDistance = 10;


// Floor
const floorGeometry = new THREE.PlaneGeometry(10, 10);

const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x555555
});


const floor = new THREE.Mesh(
    floorGeometry,
    floorMaterial
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -1;

floor.receiveShadow = true;

scene.add(floor);

const gridHelper = new THREE.GridHelper(10, 10);
scene.add(gridHelper);

// GLTF Loader
let loadedModel = null;

const loader = new GLTFLoader();

loader.load(
    "./models/model.glb",

    (gltf) => {
        loadedModel = gltf.scene;

        loadedModel.scale.set(1, 1, 1);
        loadedModel.position.set(0, 0, 0);

        loadedModel.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });

        scene.add(loadedModel);

        function fitCameraToModel(model) {
    const box = new THREE.Box3().setFromObject(model);

    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxSize = Math.max(
        size.x,
        size.y,
        size.z
    );

    const fitHeightDistance =
        maxSize /
        (2 * Math.atan(
            Math.PI * camera.fov / 360
        ));

    const fitWidthDistance =
        fitHeightDistance /
        camera.aspect;

    const distance = 1.2 *
        Math.max(
            fitHeightDistance,
            fitWidthDistance
        );

    camera.position.set(
        center.x,
        center.y + maxSize * 0.2,
        center.z + distance
    );

    camera.lookAt(center);

    controls.target.copy(center);

    controls.update();
}

const box = new THREE.Box3().setFromObject(loadedModel);

const size = box.getSize(new THREE.Vector3());

const center = box.getCenter(new THREE.Vector3());

console.log("Model size:", size);
console.log("Model center:", center);

        console.log("Model loaded:", loadedModel);
    },

    undefined,

    (error) => {
        console.error("Error loading model:", error);
    }
);

// Light
const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(5, 5, 5);

directionalLight.castShadow = true;

scene.add(directionalLight);


// Ambient light
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.5
);

scene.add(ambientLight);


// Animation
function animate(){

    requestAnimationFrame(animate);

    controls.update();

    renderer.render(
        scene,
        camera
    );
}

animate();


// Responsive
window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});