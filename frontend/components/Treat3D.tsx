"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type TreatKind = "Cake" | "Doughnut" | "Cupcake" | "Parfait";
const KINDS: TreatKind[] = ["Cake", "Doughnut", "Cupcake", "Parfait"];

const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.48, ...extra });

function buildTreat(kind: TreatKind): THREE.Group {
  const group = new THREE.Group();
  const add = (
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0
  ) => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const cyl = (top: number, bottom: number, h: number, y: number, material: THREE.Material) =>
    add(new THREE.CylinderGeometry(top, bottom, h, 64), material, 0, y, 0);
  const ball = (r: number, material: THREE.Material, x: number, y: number, z: number) =>
    add(new THREE.SphereGeometry(r, 20, 14), material, x, y, z);
  const ring = (n: number, r: number, fn: (x: number, z: number, i: number) => void) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      fn(Math.cos(a) * r, Math.sin(a) * r, i);
    }
  };

  const plum = mat("#7b35a8", { roughness: 0.35 });
  const cream = mat("#fff6ea", { roughness: 0.55 });
  const gold = mat("#d9ae55", { roughness: 0.25, metalness: 0.55 });
  const berry = mat("#3d1259", { roughness: 0.3 });
  const rose = mat("#c7486b", { roughness: 0.35 });
  const crust = mat("#d89a55", { roughness: 0.65 });

  // Subtle cake stand / plate
  cyl(2.45, 2.3, 0.14, -1.72, cream);
  cyl(0.65, 1.05, 0.42, -2.0, gold);

  if (kind === "Cake") {
    const tiers: [number, number, number][] = [
      [2.05, 1.05, -1.6],
      [1.45, 0.95, -0.55],
      [0.92, 0.85, 0.4],
    ];
    tiers.forEach(([r, h, y], t) => {
      cyl(r, r, h, y + h / 2, t === 1 ? plum : cream);
      const icing = t === 1 ? cream : plum;
      cyl(r + 0.03, r + 0.03, 0.14, y + h, icing);
      ring(Math.round(r * 16), r, (x, z, i) =>
        ball(0.1, icing, x, y + h - 0.08 - 0.11 * (i % 3), z)
      );
      ring(Math.round(r * 12), r + 0.02, (x, z) => ball(0.065, gold, x, y + 0.06, z));
    });
    ring(8, 0.58, (x, z, i) => ball(0.15, i % 2 ? berry : rose, x, 1.42, z));
    ball(0.26, gold, 0, 1.58, 0);
  } else if (kind === "Doughnut") {
    const base = add(new THREE.TorusGeometry(1.5, 0.72, 32, 80), crust, 0, -0.35, 0);
    base.rotation.x = Math.PI / 2;
    const icing = add(
      new THREE.TorusGeometry(1.5, 0.7, 32, 80),
      mat("#7b35a8", { roughness: 0.22 }),
      0,
      -0.18,
      0
    );
    icing.rotation.x = Math.PI / 2;
    icing.scale.set(1.01, 1.01, 0.88);
    ring(64, 1, (x, z, i) => {
      const r = 1.15 + (i % 5) * 0.17;
      const y = -0.15 + 0.65 * Math.sqrt(Math.max(0, 1 - ((r - 1.5) / 0.72) ** 2));
      ball(0.07, i % 3 === 0 ? gold : i % 2 ? cream : rose, x * r, y, z * r);
    });
    group.rotation.x = 0.32;
  } else if (kind === "Cupcake") {
    cyl(1.32, 0.95, 1.45, -0.88, mat("#5b1d86", { roughness: 0.65 }));
    ring(18, 1.14, (x, z) => cyl(0.08, 0.06, 1.4, -0.88, plum).position.set(x, -0.88, z));
    cyl(1.34, 1.32, 0.28, -0.08, crust);
    // Piped buttercream swirl layers
    [
      [1.22, 0.36, 0.22, cream],
      [0.98, 0.34, 0.54, plum],
      [0.72, 0.32, 0.84, cream],
      [0.44, 0.3, 1.12, plum],
    ].forEach(([r, h, y, m]) => {
      cyl(r as number, (r as number) * 1.06, h as number, y as number, m as THREE.Material);
    });
    ring(10, 0.78, (x, z) => ball(0.08, gold, x, 0.65, z));
    ball(0.26, rose, 0, 1.42, 0);
  } else {
    const glass = mat("#e9dcf5", { transparent: true, opacity: 0.28, depthWrite: false, roughness: 0.1 });
    const layers: [string, number][] = [
      ["#fff6ea", -1.25],
      ["#7b35a8", -0.6],
      ["#d89a55", 0.05],
      ["#fff6ea", 0.7],
    ];
    layers.forEach(([c, y], i) => cyl(0.98 + i * 0.12, 0.86 + i * 0.12, 0.62, y, mat(c)));
    add(new THREE.CylinderGeometry(1.48, 0.94, 2.95, 64, 1, true), glass, 0, -0.1, 0);
    ring(8, 0.9, (x, z, i) => ball(0.26, i % 2 ? berry : rose, x, 1.16, z));
    ball(0.36, berry, 0, 1.38, 0);
    ball(0.16, gold, 0.32, 1.36, 0.24);
  }

  return group;
}

export default function Treat3D() {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [kind, setKind] = useState<TreatKind>("Cake");

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    cam.position.set(0, 3.4, 11.2);
    cam.lookAt(0, -0.2, 0);

    const keyLight = new THREE.DirectionalLight("#ffffff", 1.45);
    keyLight.position.set(4, 7, 5);
    const rimLight = new THREE.DirectionalLight("#e6c7ff", 0.7);
    rimLight.position.set(-5, 3, -4);
    scene.add(new THREE.HemisphereLight("#ffffff", "#8d6aa8", 1.65), keyLight, rimLight);

    const item = buildTreat(kind);
    const spin = new THREE.Group();
    spin.add(item);
    scene.add(spin);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dragX: number | null = null;
    let frame = 0;
    let tick = 0;

    el.onpointerdown = (e) => {
      dragX = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (dragX !== null) {
        spin.rotation.y += (e.clientX - dragX) * 0.01;
        dragX = e.clientX;
      }
    };
    el.onpointerup = el.onpointercancel = () => {
      dragX = null;
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h);
      cam.aspect = w / h;
      cam.zoom = Math.min(1, cam.aspect / 0.92);
      cam.updateProjectionMatrix();
    };
    window.addEventListener("resize", resize);
    resize();

    const loop = () => {
      if (dragX === null && !still) {
        spin.rotation.y += 0.0045;
        tick += 0.02;
        spin.position.y = Math.sin(tick) * 0.08;
      }
      renderer.render(scene, cam);
      frame = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      item.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [kind]);

  return (
    <div className="stage">
      <div
        id="treat"
        ref={boxRef}
        role="img"
        aria-label={`Interactive 3D ${kind}, drag to rotate`}
      />
      <p className="stage-hint">Drag to rotate • Switch treat below</p>
      <div className="sw">
        {KINDS.map((k) => (
          <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
