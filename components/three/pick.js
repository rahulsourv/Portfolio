import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { sceneState } from "@/lib/scene-state";
import { STACK_PROPS } from "./teletext";

/*
 * Pieces of the bench you can point at and click while the Stack chapter is on screen. The canvas
 * listens on the whole page (see Experience), so a pick is ignored when the pointer is over the
 * page's own controls. A hovered piece glows orange; the selected one keeps a faint glow.
 */
function overUi(e) {
  const t = e.nativeEvent?.target;
  return Boolean(t?.closest?.(".panel, a, button, nav, header, input"));
}

const announce = (name, value) => window.dispatchEvent(new CustomEvent(name, { detail: value }));

export function usePick(name, model) {
  const index = STACK_PROPS.indexOf(name);

  const materials = useMemo(() => {
    const list = [];
    model?.traverse((o) => {
      if (o.isMesh && o.material?.emissive) {
        o.material = o.material.clone();
        list.push(o.material);
      }
    });
    return list;
  }, [model]);

  useFrame((_, dt) => {
    const s = sceneState.stack;
    const target = !s.active ? 0 : s.hover === name ? 0.55 : s.selected === index ? 0.18 : 0;
    for (const m of materials) {
      m.emissive.set("#ffb23e");
      m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, target, 10, dt);
    }
  });

  if (index < 0) return {};
  return {
    onPointerOver: (e) => {
      if (!sceneState.stack.active || overUi(e)) return;
      e.stopPropagation();
      sceneState.stack.hover = name;
      announce("bench-hover", name);
    },
    onPointerOut: () => {
      if (sceneState.stack.hover !== name) return;
      sceneState.stack.hover = null;
      announce("bench-hover", null);
    },
    onClick: (e) => {
      if (!sceneState.stack.active || overUi(e)) return;
      e.stopPropagation();
      announce("bench-pick", index);
    },
  };
}
