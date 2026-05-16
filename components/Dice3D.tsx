"use client";

import { getOrientationForValue } from "@/lib/diceOrientation";
import type { DiceTheme, DiceValue } from "@/types/dice";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

interface Dice3DProps {
  value: DiceValue;
  rollId: number;
  isRolling: boolean;
  durationMs: number;
  restPosition: readonly [number, number, number];
  accent: string;
  theme: DiceTheme;
}

type Pip = readonly [number, number];

const HALF_SIZE = 0.78;
const PIP_OFFSET = 0.804;
const PIP_SPACING = 0.33;

const PIP_PATTERNS: Record<DiceValue, Pip[]> = {
  1: [[0, 0]],
  2: [
    [-PIP_SPACING, -PIP_SPACING],
    [PIP_SPACING, PIP_SPACING]
  ],
  3: [
    [-PIP_SPACING, -PIP_SPACING],
    [0, 0],
    [PIP_SPACING, PIP_SPACING]
  ],
  4: [
    [-PIP_SPACING, -PIP_SPACING],
    [-PIP_SPACING, PIP_SPACING],
    [PIP_SPACING, -PIP_SPACING],
    [PIP_SPACING, PIP_SPACING]
  ],
  5: [
    [-PIP_SPACING, -PIP_SPACING],
    [-PIP_SPACING, PIP_SPACING],
    [0, 0],
    [PIP_SPACING, -PIP_SPACING],
    [PIP_SPACING, PIP_SPACING]
  ],
  6: [
    [-PIP_SPACING, -PIP_SPACING],
    [-PIP_SPACING, 0],
    [-PIP_SPACING, PIP_SPACING],
    [PIP_SPACING, -PIP_SPACING],
    [PIP_SPACING, 0],
    [PIP_SPACING, PIP_SPACING]
  ]
};

const FACE_DEFINITIONS: Array<{
  value: DiceValue;
  normal: "top" | "bottom" | "front" | "back" | "right" | "left";
}> = [
  { value: 1, normal: "top" },
  { value: 6, normal: "bottom" },
  { value: 2, normal: "front" },
  { value: 5, normal: "back" },
  { value: 3, normal: "right" },
  { value: 4, normal: "left" }
];

const THEME_COLORS: Record<DiceTheme, { body: string; pip: string }> = {
  white: { body: "#fffdf7", pip: "#101827" },
  red: { body: "#dc3f34", pip: "#fff7ed" },
  blue: { body: "#2563eb", pip: "#eff6ff" },
  black: { body: "#111827", pip: "#f8fafc" }
};

function getPipTransform(
  normal: (typeof FACE_DEFINITIONS)[number]["normal"],
  x: number,
  y: number
): { position: [number, number, number]; rotation: [number, number, number] } {
  switch (normal) {
    case "top":
      return {
        position: [x, PIP_OFFSET, y],
        rotation: [-Math.PI / 2, 0, 0]
      };
    case "bottom":
      return {
        position: [x, -PIP_OFFSET, -y],
        rotation: [Math.PI / 2, 0, 0]
      };
    case "front":
      return {
        position: [x, y, PIP_OFFSET],
        rotation: [0, 0, 0]
      };
    case "back":
      return {
        position: [-x, y, -PIP_OFFSET],
        rotation: [0, Math.PI, 0]
      };
    case "right":
      return {
        position: [PIP_OFFSET, y, -x],
        rotation: [0, Math.PI / 2, 0]
      };
    case "left":
      return {
        position: [-PIP_OFFSET, y, x],
        rotation: [0, -Math.PI / 2, 0]
      };
  }
}

function FacePips({
  value,
  normal,
  pipColor
}: {
  value: DiceValue;
  normal: (typeof FACE_DEFINITIONS)[number]["normal"];
  pipColor: string;
}) {
  return (
    <>
      {PIP_PATTERNS[value].map(([x, y], index) => {
        const transform = getPipTransform(normal, x, y);

        return (
          <mesh
            key={`${normal}-${value}-${index}`}
            position={transform.position}
            rotation={transform.rotation}
          >
            <circleGeometry args={[0.095, 28]} />
            <meshStandardMaterial color={pipColor} roughness={0.5} />
          </mesh>
        );
      })}
    </>
  );
}

export default function Dice3D({
  value,
  rollId,
  isRolling,
  durationMs,
  restPosition,
  accent,
  theme
}: Dice3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const startTimeRef = useRef(0);
  const startQuaternionRef = useRef(new THREE.Quaternion());
  const spinRef = useRef(new THREE.Vector3(7, 8, 6));
  const wobbleRef = useRef(new THREE.Vector3(0.2, 0.1, 0.16));
  const targetQuaternion = useMemo(() => {
    const [x, y, z] = getOrientationForValue(value);
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  }, [value]);
  const colors = THEME_COLORS[theme];

  useEffect(() => {
    const group = groupRef.current;

    if (!group) {
      return;
    }

    if (!isRolling) {
      group.position.set(restPosition[0], restPosition[1], restPosition[2]);
      group.quaternion.copy(targetQuaternion);
      return;
    }

    startTimeRef.current = performance.now();
    startQuaternionRef.current.copy(group.quaternion);
    spinRef.current.set(
      6.5 + Math.random() * 4.5,
      7 + Math.random() * 5,
      5.5 + Math.random() * 5
    );
    wobbleRef.current.set(Math.random() * 0.4 - 0.2, 0, Math.random() * 0.36 - 0.18);
  }, [durationMs, isRolling, restPosition, rollId, targetQuaternion]);

  useFrame(() => {
    const group = groupRef.current;

    if (!group) {
      return;
    }

    if (!isRolling) {
      group.quaternion.slerp(targetQuaternion, 0.24);
      group.position.lerp(new THREE.Vector3(restPosition[0], restPosition[1], restPosition[2]), 0.24);
      return;
    }

    const elapsed = performance.now() - startTimeRef.current;
    const progress = Math.min(elapsed / durationMs, 1);
    const settleStart = 0.72;
    const restVector = new THREE.Vector3(restPosition[0], restPosition[1], restPosition[2]);

    if (progress < settleStart) {
      const bounce = Math.abs(Math.sin(progress * Math.PI * 5.5)) * (1.25 - progress * 0.75);
      const sideDrift = Math.sin(progress * Math.PI * 2.2) * wobbleRef.current.x;
      const depthDrift = Math.cos(progress * Math.PI * 2.6) * wobbleRef.current.z;

      group.position.set(
        restPosition[0] + sideDrift,
        HALF_SIZE + 0.18 + bounce,
        restPosition[2] + depthDrift
      );
      group.rotation.x += spinRef.current.x * 0.018;
      group.rotation.y += spinRef.current.y * 0.018;
      group.rotation.z += spinRef.current.z * 0.018;
      return;
    }

    const settleProgress = (progress - settleStart) / (1 - settleStart);
    const eased = 1 - Math.pow(1 - settleProgress, 3);

    group.position.lerpVectors(group.position, restVector, eased * 0.18);
    group.quaternion.slerpQuaternions(group.quaternion, targetQuaternion, eased * 0.2);
  });

  return (
    <group ref={groupRef} position={restPosition}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.56, 1.56, 1.56, 4, 4, 4]} />
        <meshStandardMaterial color={colors.body} roughness={0.42} metalness={0.02} />
      </mesh>
      <mesh scale={[1.006, 1.006, 1.006]}>
        <boxGeometry args={[1.565, 1.565, 1.565]} />
        <meshBasicMaterial color={accent} transparent opacity={0.1} wireframe />
      </mesh>
      {FACE_DEFINITIONS.map((face) => (
        <FacePips
          key={face.normal}
          value={face.value}
          normal={face.normal}
          pipColor={colors.pip}
        />
      ))}
    </group>
  );
}
