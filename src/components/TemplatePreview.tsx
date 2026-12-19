import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, Monitor, Smartphone } from "lucide-react";

import type { PhoneTemplate } from "@/lib/phone-data";
import { cn } from "@/lib/utils";

type ThemeColors = {
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  accent: string;
};

type PreviewMode = "desktop" | "mobile";

function getThemeColors(id: string): ThemeColors {
  switch (id) {
    case "kiosque":
      return {
        background: "#fff2be",
        surface: "#f6d97e",
        foreground: "#392718",
        muted: "#795e3a",
        accent: "#e7773b",
      };
    case "atlas":
      return {
        background: "#f4eadc",
        surface: "#e5d6c1",
        foreground: "#252d42",
        muted: "#747385",
        accent: "#b87845",
      };
    case "pulse":
      return {
        background: "#172438",
        surface: "#24394a",
        foreground: "#edf5ec",
        muted: "#a8b8b2",
        accent: "#b9ed74",
      };
    default:
      return {
        background: "#f7f8f2",
        surface: "#e5eddf",
        foreground: "#17372b",
        muted: "#718174",
        accent: "#789c4f",
      };
  }
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let lineNumber = 0;

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > maxWidth && line) {
      context.fillText(line, x, y + lineNumber * lineHeight);
      line = word;
      lineNumber += 1;
      if (lineNumber === 3) break;
    } else {
      line = candidate;
    }
  }

  if (lineNumber < 3 && line) context.fillText(line, x, y + lineNumber * lineHeight);
}

function createDesktopTexture(THREE: typeof import("three"), template: PhoneTemplate) {
  const colors = getThemeColors(template.id);
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 560;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Impossible de créer l’aperçu du modèle.");

  context.fillStyle = colors.background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = colors.foreground;
  context.font = "700 26px Arial";
  context.fillText(template.storeName, 42, 55);
  context.fillStyle = colors.muted;
  context.font = "14px Arial";
  context.fillText("TÉLÉPHONES · OFFRES · CONTACT", 42, 82);
  context.fillStyle = colors.accent;
  context.beginPath();
  context.roundRect(760, 35, 100, 34, 15);
  context.fill();
  context.fillStyle = colors.background;
  context.font = "700 13px Arial";
  context.fillText("CONTACT", 779, 57);

  context.fillStyle = colors.foreground;
  context.font = "700 47px Arial";
  drawWrappedText(context, template.headline, 44, 177, 420, 58);
  context.fillStyle = colors.muted;
  context.font = "16px Arial";
  context.fillText(template.description.slice(0, 52), 44, 252);
  context.fillStyle = colors.accent;
  context.beginPath();
  context.roundRect(44, 286, 172, 49, 18);
  context.fill();
  context.fillStyle = colors.background;
  context.font = "700 16px Arial";
  context.fillText("Découvrir le stock", 62, 316);

  const hero = context.createLinearGradient(525, 120, 854, 390);
  hero.addColorStop(0, colors.surface);
  hero.addColorStop(1, colors.accent);
  context.fillStyle = hero;
  context.beginPath();
  context.roundRect(520, 116, 330, 290, 26);
  context.fill();
  context.save();
  context.translate(685, 258);
  context.rotate(-0.2);
  context.fillStyle = colors.foreground;
  context.beginPath();
  context.roundRect(-58, -105, 116, 210, 26);
  context.fill();
  context.fillStyle = colors.surface;
  context.beginPath();
  context.roundRect(-48, -93, 96, 187, 18);
  context.fill();
  context.fillStyle = colors.accent;
  context.beginPath();
  context.arc(0, 60, 19, 0, Math.PI * 2);
  context.fill();
  context.restore();

  for (let index = 0; index < 3; index += 1) {
    const x = 44 + index * 276;
    context.fillStyle = colors.surface;
    context.beginPath();
    context.roundRect(x, 442, 246, 85, 16);
    context.fill();
    context.fillStyle = colors.foreground;
    context.fillRect(x + 16, 462, 120, 7);
    context.fillStyle = colors.accent;
    context.fillRect(x + 16, 482, 74, 7);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createMobileTexture(THREE: typeof import("three"), template: PhoneTemplate) {
  const colors = getThemeColors(template.id);
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 720;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Impossible de créer l’aperçu mobile du modèle.");

  context.fillStyle = colors.background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = colors.foreground;
  context.font = "700 21px Arial";
  context.fillText(template.storeName.slice(0, 22), 24, 49);
  context.fillStyle = colors.surface;
  context.beginPath();
  context.roundRect(20, 85, 320, 220, 22);
  context.fill();
  context.fillStyle = colors.foreground;
  context.font = "700 28px Arial";
  drawWrappedText(context, template.headline, 26, 355, 300, 36);
  context.fillStyle = colors.muted;
  context.font = "16px Arial";
  context.fillText("Découvrez les nouveautés", 26, 475);
  context.fillStyle = colors.accent;
  context.beginPath();
  context.roundRect(24, 510, 312, 52, 18);
  context.fill();
  context.fillStyle = colors.background;
  context.font = "700 15px Arial";
  context.fillText("Voir le catalogue", 114, 542);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createRoundedShape(
  THREE: typeof import("three"),
  width: number,
  height: number,
  radius: number,
) {
  const shape = new THREE.Shape();
  const left = -width / 2;
  const bottom = -height / 2;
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

function Template3DScene({ template, mode }: { template: PhoneTemplate; mode: PreviewMode }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef(mode);
  const renderModeRef = useRef<(() => void) | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
    renderModeRef.current?.();
  }, [mode]);

  useEffect(() => {
    const sceneHost = hostRef.current;
    if (!sceneHost) return;

    let active = true;
    let inView = false;
    let frameId = 0;
    let disposeScene: (() => void) | undefined;
    let resumeAnimation: (() => void) | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) {
          if (disposeScene) {
            resumeAnimation?.();
          } else {
            void initialize();
          }
        } else if (frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
      },
      { rootMargin: "140px" },
    );
    observer.observe(sceneHost);

    async function initialize() {
      try {
        const THREE = await import("three");
        if (!active || !inView) return;
        const renderHost = hostRef.current;
        if (!renderHost) return;

        const colors = getThemeColors(template.id);
        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.style.position = "absolute";
        renderer.domElement.style.inset = "0";
        renderer.domElement.style.zIndex = "1";
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderHost.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 40);
        camera.position.set(0, 0.1, 6.8);
        scene.add(new THREE.AmbientLight(0xffffff, 2));
        const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
        keyLight.position.set(-3, 4, 6);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(colors.accent, 10, 10);
        rimLight.position.set(3, -1, 3);
        scene.add(rimLight);

        const showcase = new THREE.Group();
        scene.add(showcase);
        const shellMaterial = new THREE.MeshStandardMaterial({
          color: template.id === "pulse" ? 0x18251e : 0xe9ece8,
          metalness: 0.68,
          roughness: 0.24,
        });
        const laptop = new THREE.Group();
        showcase.add(laptop);

        const screenShellGeometry = new THREE.ExtrudeGeometry(
          createRoundedShape(THREE, 3.95, 2.56, 0.12),
          {
            depth: 0.1,
            bevelEnabled: true,
            bevelSegments: 4,
            steps: 1,
            bevelSize: 0.035,
            bevelThickness: 0.03,
          },
        );
        screenShellGeometry.center();
        laptop.add(new THREE.Mesh(screenShellGeometry, shellMaterial));

        const desktopTexture = createDesktopTexture(THREE, template);
        const desktopScreen = new THREE.Mesh(
          new THREE.PlaneGeometry(3.72, 2.34),
          new THREE.MeshBasicMaterial({
            map: desktopTexture,
            side: THREE.DoubleSide,
            toneMapped: false,
          }),
        );
        desktopScreen.position.set(0, 0.015, 0.28);
        laptop.add(desktopScreen);

        const base = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.11, 0.56), shellMaterial);
        base.position.set(0, -1.34, 0.12);
        laptop.add(base);
        const trackpad = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.012, 0.24),
          new THREE.MeshStandardMaterial({ color: 0xb9c0ba, roughness: 0.45 }),
        );
        trackpad.position.set(0, -1.277, 0.19);
        laptop.add(trackpad);
        laptop.rotation.x = -0.035;

        const phone = new THREE.Group();
        const phoneShell = new THREE.Mesh(
          new THREE.ExtrudeGeometry(createRoundedShape(THREE, 0.96, 1.9, 0.13), {
            depth: 0.09,
            bevelEnabled: true,
            bevelSegments: 4,
            steps: 1,
            bevelSize: 0.025,
            bevelThickness: 0.025,
          }),
          new THREE.MeshStandardMaterial({
            color: 0x17221c,
            metalness: 0.62,
            roughness: 0.22,
          }),
        );
        phoneShell.geometry.center();
        phone.add(phoneShell);
        const mobileTexture = createMobileTexture(THREE, template);
        const mobileScreen = new THREE.Mesh(
          new THREE.PlaneGeometry(0.82, 1.73),
          new THREE.MeshBasicMaterial({
            map: mobileTexture,
            side: THREE.DoubleSide,
            toneMapped: false,
          }),
        );
        mobileScreen.position.z = 0.2;
        phone.add(mobileScreen);
        phone.scale.setScalar(0.74);
        phone.position.set(1.63, -0.53, 0.42);
        phone.rotation.set(-0.03, -0.08, 0.055);
        showcase.add(phone);

        const applyDisplayMode = () => {
          const isMobile = modeRef.current === "mobile";
          laptop.visible = !isMobile;
          phone.visible = isMobile;
          phone.scale.setScalar(isMobile ? 1.12 : 0.74);
          phone.position.set(isMobile ? 0 : 1.63, isMobile ? -0.04 : -0.53, 0.42);
          phone.rotation.set(-0.03, -0.08, isMobile ? 0.015 : 0.055);
          camera.position.z = isMobile ? 5.2 : renderHost.clientWidth < 500 ? 7.5 : 6.8;
          camera.updateProjectionMatrix();
        };

        const orbit = new THREE.Mesh(
          new THREE.TorusGeometry(2.2, 0.012, 8, 120),
          new THREE.MeshBasicMaterial({
            color: colors.accent,
            transparent: true,
            opacity: 0.58,
          }),
        );
        orbit.rotation.set(0.88, 0.18, -0.28);
        orbit.position.set(0.05, -0.1, -0.25);
        scene.add(orbit);

        const particles = new THREE.Group();
        const particleMaterial = new THREE.MeshBasicMaterial({
          color: colors.accent,
          transparent: true,
          opacity: 0.85,
        });
        for (let index = 0; index < 12; index += 1) {
          const dot = new THREE.Mesh(
            new THREE.SphereGeometry(index % 3 === 0 ? 0.03 : 0.018, 8, 8),
            particleMaterial,
          );
          const angle = (index / 12) * Math.PI * 2;
          dot.position.set(Math.cos(angle) * 2.5, Math.sin(angle) * 1.65, -0.3);
          particles.add(dot);
        }
        scene.add(particles);

        const resize = () => {
          const width = renderHost.clientWidth;
          const height = renderHost.clientHeight;
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          applyDisplayMode();
          camera.updateProjectionMatrix();
          if (inView) renderer.render(scene, camera);
        };
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(renderHost);
        resize();

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const animate = (time: number) => {
          if (!active || !inView) {
            frameId = 0;
            return;
          }
          const seconds = time * 0.001;
          applyDisplayMode();
          if (!reducedMotion.matches) {
            showcase.rotation.y = Math.sin(seconds * 0.48) * 0.14 - 0.12;
            showcase.rotation.x = Math.cos(seconds * 0.4) * 0.018 - 0.035;
            showcase.position.y = Math.sin(seconds * 0.75) * 0.045;
            phone.rotation.y = Math.sin(seconds * 0.65) * 0.12 - 0.08;
            phone.position.y =
              (modeRef.current === "mobile" ? -0.04 : -0.53) + Math.sin(seconds * 0.9 + 1) * 0.045;
            orbit.rotation.z = seconds * 0.1 - 0.28;
            particles.rotation.z = -seconds * 0.07;
          }
          renderer.render(scene, camera);
          if (!reducedMotion.matches) {
            frameId = window.requestAnimationFrame(animate);
          } else {
            frameId = 0;
          }
        };
        const startAnimation = () => {
          if (!inView) return;
          if (!reducedMotion.matches && !frameId) {
            frameId = window.requestAnimationFrame(animate);
          } else if (reducedMotion.matches) {
            applyDisplayMode();
            renderer.render(scene, camera);
          }
        };
        resumeAnimation = startAnimation;
        renderModeRef.current = () => {
          applyDisplayMode();
          if (inView) renderer.render(scene, camera);
        };
        const onMotionChange = () => {
          if (reducedMotion.matches && frameId) {
            window.cancelAnimationFrame(frameId);
            frameId = 0;
            applyDisplayMode();
            renderer.render(scene, camera);
          } else {
            startAnimation();
          }
        };
        reducedMotion.addEventListener("change", onMotionChange);

        disposeScene = () => {
          resizeObserver.disconnect();
          reducedMotion.removeEventListener("change", onMotionChange);
          renderModeRef.current = null;
          scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
              object.geometry.dispose();
              const materials = Array.isArray(object.material)
                ? object.material
                : [object.material];
              materials.forEach((material) => material.dispose());
            }
          });
          desktopTexture.dispose();
          mobileTexture.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };

        setRendered(true);
        if (inView) startAnimation();
      } catch (error) {
        console.error(`Impossible de charger l’aperçu 3D du modèle ${template.name}.`, error);
        if (active) setUnavailable(true);
      }
    }

    return () => {
      active = false;
      observer.disconnect();
      window.cancelAnimationFrame(frameId);
      disposeScene?.();
    };
  }, [template]);

  return (
    <div
      ref={hostRef}
      className={cn(
        "template-preview relative aspect-[4/3] overflow-hidden rounded-2xl border border-demo-line bg-demo-bg text-demo-text",
        template.theme,
      )}
    >
      {!unavailable && (
        <div className="template-preview-canvas absolute inset-0" aria-hidden="true" />
      )}
      <TemplatePreviewFallback
        template={template}
        mode={mode}
        className={cn("z-0 transition-opacity duration-500", rendered && "opacity-0")}
      />
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-demo-line bg-demo-bg/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-demo-text shadow-sm">
        <span className="size-1.5 rounded-full bg-demo-accent" />
        Aperçu 3D du site
      </div>
    </div>
  );
}

export function TemplatePreview({ template }: { template: PhoneTemplate }) {
  const [mode, setMode] = useState<PreviewMode>("desktop");

  return (
    <div className="relative">
      <Template3DScene template={template} mode={mode} />
      <div
        className="absolute right-3 top-3 z-20 inline-flex rounded-full border border-demo-line bg-demo-bg/95 p-1 shadow-sm"
        role="group"
        aria-label={`Format de l’aperçu ${template.name}`}
      >
        <button
          type="button"
          aria-label="Aperçu ordinateur"
          aria-pressed={mode === "desktop"}
          onClick={() => setMode("desktop")}
          className={cn(
            "grid size-8 place-items-center rounded-full transition",
            mode === "desktop"
              ? "bg-demo-text text-demo-bg"
              : "text-demo-muted hover:bg-demo-surface",
          )}
        >
          <Monitor className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Aperçu mobile"
          aria-pressed={mode === "mobile"}
          onClick={() => setMode("mobile")}
          className={cn(
            "grid size-8 place-items-center rounded-full transition",
            mode === "mobile"
              ? "bg-demo-text text-demo-bg"
              : "text-demo-muted hover:bg-demo-surface",
          )}
        >
          <Smartphone className="size-4" />
        </button>
      </div>
    </div>
  );
}

function TemplatePreviewFallback({
  template,
  mode,
  className,
}: {
  template: PhoneTemplate;
  mode: PreviewMode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "template-preview-fallback absolute inset-0 p-4 text-demo-text sm:p-5",
        template.theme,
        `preview-${template.id}`,
        `preview-${mode}`,
        className,
      )}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between border-b border-demo-line pb-3">
        <span className="text-[10px] font-extrabold tracking-tight">{template.storeName}</span>
        <div className="flex gap-1.5">
          <span className="h-1.5 w-5 rounded-full bg-demo-line" />
          <span className="h-1.5 w-5 rounded-full bg-demo-line" />
          <span className="size-1.5 rounded-full bg-demo-accent" />
        </div>
      </div>
      <div className="preview-hero grid gap-3 py-4">
        <div className="space-y-2">
          <span className="inline-flex rounded-full border border-demo-line px-2 py-1 text-[6px] font-bold uppercase tracking-widest text-demo-muted">
            Nouvelle collection
          </span>
          <p className="max-w-[13rem] font-display text-[1.45rem] leading-[0.95] tracking-tight">
            {template.headline}
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-demo-accent px-2.5 py-1 text-[7px] font-bold text-demo-accent-text">
            Voir le stock <ArrowUpRight className="size-2" />
          </span>
        </div>
        <div className="preview-phone relative mx-auto flex aspect-[4/5] w-[36%] items-end overflow-hidden rounded-xl bg-demo-surface">
          <img
            src={template.heroImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <span className="relative m-1.5 inline-flex items-center gap-1 rounded-full bg-demo-accent px-1.5 py-1 text-[6px] font-bold text-demo-accent-text">
            <MessageCircle className="size-1.5" /> WhatsApp
          </span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((item) => (
          <div key={item} className="rounded-lg border border-demo-line bg-demo-surface p-1.5">
            <div className="mb-1.5 aspect-square rounded-md bg-demo-line/70" />
            <div className="h-1 w-3/4 rounded-full bg-demo-line" />
            <div className="mt-1 h-1 w-1/2 rounded-full bg-demo-accent" />
          </div>
        ))}
      </div>
    </div>
  );
}
