
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function ThreeDScene() {
  const [status, setStatus] = useState("Loading lotus…");
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isDisposed = false;
    let animationId = null;
    let modelGroup = null;
    let isDragging = false;
    let previousX = 0;
    let previousY = 0;
    let pointerId = null;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(container.clientWidth, 1) /
        Math.max(container.clientHeight, 1),
      0.1,
      100
    );

    camera.position.set(0, 2.3, 3.0);
    camera.lookAt(0, 0, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setStatus("The glass lotus requires WebGL.");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(
      Math.max(container.clientWidth, 1),
      Math.max(container.clientHeight, 1)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.86;

    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.cursor = "grab";



    // ENVIRONMENT REFLECTIONS FOR THE GLASS MATERIAL
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const environmentMap = pmremGenerator.fromScene(roomEnvironment);

    scene.environment = environmentMap.texture;
    scene.environmentIntensity = 0.65;

    roomEnvironment.dispose();
    pmremGenerator.dispose();

    // SOFT LIGHTING FOR THE LOTUS ONLY
    scene.add(new THREE.AmbientLight(0xffc9df, 0.55));

    const mainLight = new THREE.DirectionalLight(0xffe5ef, 1.75);
    mainLight.position.set(-3, 6, 5);
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xdc8eca, 0.8);
    fillLight.position.set(4, 1, 4);
    scene.add(fillLight);

    const backLight = new THREE.DirectionalLight(0xffb7cf, 1.35);
    backLight.position.set(0, 3, -5);
    scene.add(backLight);

    const lavenderLight = new THREE.PointLight(0xcbb9f0, 12, 16);
    lavenderLight.position.set(-3, 1.5, 3);
    scene.add(lavenderLight);

    const pinkLight = new THREE.PointLight(0xf1d0df, 9, 16);
    pinkLight.position.set(3, -1, 2);
    scene.add(pinkLight);

    // LOAD THE EXISTING LOTUS MODEL
    const loader = new GLTFLoader();

    loader.load(
      "/models/my-model.glb",
      (gltf) => {
        if (isDisposed) {
          gltf.scene.traverse((object) => {
            if (object.geometry) object.geometry.dispose();
          });
          return;
        }

        const model = gltf.scene;

        // CENTER THE MODEL
        const bounds = new THREE.Box3().setFromObject(model, true);
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());

        const maxDimension = Math.max(size.x, size.y, size.z);
        const scale = maxDimension > 0 ? 2.6 / maxDimension : 1;
        const rose = new THREE.Color("#b72c65");
        const pink = new THREE.Color("#e979a3");
        const blush = new THREE.Color("#ffd1e1");
        const position = new THREE.Vector3();
        const tint = new THREE.Color();

        // APPLY THE GLASS FINISH
        model.traverse((child) => {
          if (!child.isMesh) return;

          const vertices = child.geometry.getAttribute("position");
          const colors = new Uint8Array(vertices.count * 3);
          for (let i = 0; i < vertices.count; i++) {
            position.fromBufferAttribute(vertices, i).applyMatrix4(child.matrixWorld);
            const radius = Math.hypot(
              (position.x - center.x) / (size.x / 2),
              (position.z - center.z) / (size.z / 2)
            );
            const height = (position.y - bounds.min.y) / size.y;
            const fade = THREE.MathUtils.smoothstep(radius * 0.8 + height * 0.35, 0.14, 0.91);
            if (fade < 0.5) tint.lerpColors(rose, pink, fade * 2);
            else tint.lerpColors(pink, blush, fade * 2 - 1);
            colors[i * 3] = Math.round(tint.r * 255);
            colors[i * 3 + 1] = Math.round(tint.g * 255);
            colors[i * 3 + 2] = Math.round(tint.b * 255);
          }
          child.geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3, true));
          child.material = new THREE.MeshPhysicalMaterial({
            vertexColors: true,
            metalness: 0.04,
            roughness: 0.18,
            ior: 1.5,
            clearcoat: 1,
            clearcoatRoughness: 0.13,
            iridescence: 0.09,
            side: THREE.DoubleSide,
          });

          child.castShadow = true;
          child.receiveShadow = true;
        });

        model.scale.setScalar(scale);
        model.position.copy(center).multiplyScalar(-scale);
        modelGroup = new THREE.Group();
        modelGroup.add(model);
        scene.add(modelGroup);
        setStatus("");
      },
      undefined,
      (error) => {
        if (!isDisposed) setStatus("The glass lotus could not be loaded.");
        console.error("LOTUS MODEL FAILED TO LOAD:", error);
      }
    );

    // MOUSE AND TOUCH DRAG ROTATION
    const canvas = renderer.domElement;

    const onPointerDown = (event) => {
      if (!modelGroup) return;

      isDragging = true;
      pointerId = event.pointerId;

      previousX = event.clientX;
      previousY = event.clientY;

      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    };

    const onPointerMove = (event) => {
      if (!isDragging || !modelGroup || event.pointerId !== pointerId) {
        return;
      }

      const deltaX = event.clientX - previousX;
      const deltaY = event.clientY - previousY;

      modelGroup.rotation.y += deltaX * 0.008;
      modelGroup.rotation.x += deltaY * 0.008;

      previousX = event.clientX;
      previousY = event.clientY;
    };

    const stopDragging = (event) => {
      if (pointerId !== null && event.pointerId !== pointerId) return;

      isDragging = false;
      pointerId = null;
      canvas.style.cursor = "grab";
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", stopDragging);
    canvas.addEventListener("pointercancel", stopDragging);
    canvas.addEventListener("lostpointercapture", stopDragging);

    // RESPONSIVE CANVAS
    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
    });

    resizeObserver.observe(container);

    // GENTLE IDLE ROTATION
    const clock = new THREE.Clock();

    const animate = () => {
      if (isDisposed) return;

      animationId = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

     if (modelGroup && !isDragging) {
  modelGroup.rotation.y += 0.0015;
  modelGroup.position.x = 0;
  modelGroup.position.y = Math.sin(time * 0.7) * 0.07;
}

      lavenderLight.position.x = -3 + Math.sin(time * 0.3) * 0.5;
      pinkLight.intensity = 9 + Math.sin(time * 0.7) * 1.5;

      renderer.render(scene, camera);
    };

    animate();

    // CLEANUP
    return () => {
      isDisposed = true;

      if (animationId !== null) {
        cancelAnimationFrame(animationId);
      }

      resizeObserver.disconnect();

      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", stopDragging);
      canvas.removeEventListener("pointercancel", stopDragging);
      canvas.removeEventListener("lostpointercapture", stopDragging);

      scene.traverse((object) => {
        if (object.geometry) {
          object.geometry.dispose();
        }

        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach((material) => material.dispose());
        }
      });

      environmentMap.dispose();
      renderer.dispose();


    };
  }, []);

  return <div className="three-scene" ref={containerRef}>
    <canvas ref={canvasRef} aria-label="Rotating glass lotus" />
    {status && <span role="status">{status}</span>}
  </div>;
}

export default ThreeDScene;
