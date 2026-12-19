import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function roundedShape(width: number, height: number, radius: number) {
  const left = -width / 2;
  const bottom = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(left + radius, bottom);
  shape.lineTo(-left - radius, bottom);
  shape.quadraticCurveTo(-left, bottom, -left, bottom + radius);
  shape.lineTo(-left, -bottom - radius);
  shape.quadraticCurveTo(-left, -bottom, -left - radius, -bottom);
  shape.lineTo(left + radius, -bottom);
  shape.quadraticCurveTo(left, -bottom, left, -bottom - radius);
  shape.lineTo(left, bottom + radius);
  shape.quadraticCurveTo(left, bottom, left + radius, bottom);
  return shape;
}

function createScreenTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 680;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Impossible de créer la texture de l’écran 3D.");

  const background = context.createLinearGradient(0, 0, 360, 680);
  background.addColorStop(0, "#f7f9f4");
  background.addColorStop(1, "#e5eddf");
  context.fillStyle = background;
  context.fillRect(0, 0, 360, 680);

  context.fillStyle = "#17372b";
  context.font = "700 20px Arial";
  context.fillText("nova.", 28, 48);
  context.fillStyle = "#789071";
  context.font = "14px Arial";
  context.fillText("BOUTIQUE EN LIGNE", 28, 72);

  context.fillStyle = "#17372b";
  context.font = "700 33px Arial";
  context.fillText("Le bon mobile.", 28, 135);
  context.fillText("Au bon prix.", 28, 174);

  const product = context.createLinearGradient(32, 205, 328, 450);
  product.addColorStop(0, "#dce9d2");
  product.addColorStop(1, "#bfd3b3");
  context.fillStyle = product;
  context.beginPath();
  context.roundRect(24, 205, 312, 246, 24);
  context.fill();

  context.save();
  context.translate(175, 328);
  context.rotate(-0.2);
  context.fillStyle = "#1c2622";
  context.beginPath();
  context.roundRect(-42, -85, 84, 170, 18);
  context.fill();
  context.fillStyle = "#617e6a";
  context.beginPath();
  context.roundRect(-34, -74, 68, 148, 12);
  context.fill();
  context.fillStyle = "#b9df7b";
  context.beginPath();
  context.arc(0, 42, 17, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.fillStyle = "#6b786d";
  context.font = "15px Arial";
  context.fillText("À LA UNE", 28, 493);
  context.fillStyle = "#17372b";
  context.font = "700 22px Arial";
  context.fillText("iPhone 15 Pro", 28, 525);
  context.font = "700 18px Arial";
  context.fillText("685 000 FCFA", 28, 554);

  context.fillStyle = "#17372b";
  context.beginPath();
  context.roundRect(24, 584, 312, 56, 20);
  context.fill();
  context.fillStyle = "#ffffff";
  context.font = "700 16px Arial";
  context.fillText("Contacter le vendeur", 82, 619);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function AdminPhoneScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch (error) {
      console.error("La scène 3D PhonePack n’a pas pu démarrer.", error);
      setUnavailable(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 7.8);

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 2.2));
    const keyLight = new THREE.DirectionalLight(0xd9f4bd, 3.2);
    keyLight.position.set(-3, 4, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x7bdfb0, 14, 12);
    rimLight.position.set(3, -1, 3);
    scene.add(rimLight);

    const phone = new THREE.Group();
    scene.add(phone);

    const bodyGeometry = new THREE.ExtrudeGeometry(roundedShape(1.75, 3.35, 0.2), {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
    });
    bodyGeometry.center();
    const body = new THREE.Mesh(
      bodyGeometry,
      new THREE.MeshStandardMaterial({
        color: 0x18251e,
        metalness: 0.68,
        roughness: 0.24,
      }),
    );
    phone.add(body);

    const screenTexture = createScreenTexture();
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 2.87),
      new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }),
    );
    screen.position.z = 0.095;
    phone.add(screen);

    const speaker = new THREE.Mesh(
      new THREE.BoxGeometry(0.33, 0.035, 0.018),
      new THREE.MeshStandardMaterial({ color: 0x26342d, roughness: 0.35 }),
    );
    speaker.position.set(0, 1.54, 0.112);
    phone.add(speaker);

    const cameraDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.035, 20),
      new THREE.MeshBasicMaterial({ color: 0x25332d }),
    );
    cameraDot.position.set(0.26, 1.54, 0.114);
    phone.add(cameraDot);

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.56, 0.012, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0xb9df7b, transparent: true, opacity: 0.56 }),
    );
    orbit.rotation.set(0.95, 0.3, -0.32);
    orbit.position.set(0.12, -0.02, -0.12);
    scene.add(orbit);

    const particles = new THREE.Group();
    const particleMaterial = new THREE.MeshBasicMaterial({
      color: 0xcdf49a,
      transparent: true,
      opacity: 0.8,
    });
    for (let index = 0; index < 18; index += 1) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(index % 4 === 0 ? 0.035 : 0.018, 8, 8),
        particleMaterial,
      );
      const angle = (index / 18) * Math.PI * 2;
      const radius = 1.85 + (index % 3) * 0.18;
      dot.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.82, -0.2);
      particles.add(dot);
    }
    scene.add(particles);

    let frameId = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 440 ? 8.8 : 7.8;
      camera.updateProjectionMatrix();
      if (reducedMotion.matches) renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    const animate = (time: number) => {
      frameId = window.requestAnimationFrame(animate);
      if (reducedMotion.matches) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
        renderer.render(scene, camera);
        return;
      }
      const seconds = time * 0.001;
      phone.rotation.y = Math.sin(seconds * 0.6) * 0.2 - 0.18;
      phone.rotation.x = Math.cos(seconds * 0.5) * 0.035 - 0.06;
      phone.position.y = Math.sin(seconds * 0.9) * 0.08;
      orbit.rotation.z = seconds * 0.12 - 0.32;
      particles.rotation.z = -seconds * 0.08;
      renderer.render(scene, camera);
    };

    const startAnimation = () => {
      if (reducedMotion.matches) {
        renderer.render(scene, camera);
      } else if (!frameId) {
        frameId = window.requestAnimationFrame(animate);
      }
    };
    const handleMotionChange = () => {
      if (reducedMotion.matches && frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
      startAnimation();
    };

    reducedMotion.addEventListener("change", handleMotionChange);
    startAnimation();

    return () => {
      window.cancelAnimationFrame(frameId);
      reducedMotion.removeEventListener("change", handleMotionChange);
      resizeObserver.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      screenTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      className="admin-3d-scene absolute inset-y-0 right-0 w-full sm:w-[62%]"
      aria-label="Téléphone 3D animé représentant la boutique"
    >
      <div ref={containerRef} className="h-full w-full" aria-hidden="true" />
      {unavailable && (
        <div className="absolute inset-0 grid place-items-center text-[#b9df7b]">
          <div className="admin-phone-fallback" aria-hidden="true">
            <SmartphoneFallback />
          </div>
        </div>
      )}
    </div>
  );
}

function SmartphoneFallback() {
  return (
    <div className="grid h-48 w-28 place-items-center rounded-[1.7rem] border-[5px] border-[#b9df7b] bg-[#264b3a] shadow-2xl">
      <span className="h-1 w-8 rounded-full bg-[#b9df7b]" />
    </div>
  );
}
