"use client";

import type { DiceTheme, DiceValue } from "@/types/dice";
import { Canvas } from "@react-three/fiber";
import { Physics, RigidBody } from "@react-three/rapier";
import { Component, type ReactNode, Suspense, useEffect, useState } from "react";
import Dice3D from "./Dice3D";

interface DiceSceneProps {
  values: readonly [DiceValue, DiceValue];
  rollId: number;
  isRolling: boolean;
  durationMs: number;
  theme: DiceTheme;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

function canCreateWebGLContext(): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ??
        canvas.getContext("webgl") ??
        canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function SceneFallback({ values, isRolling }: Pick<DiceSceneProps, "values" | "isRolling">) {
  return (
    <div className="flex h-full min-h-80 flex-col items-center justify-center gap-5 bg-slate-950 text-white">
      <p className="text-sm font-semibold uppercase text-teal-200">
        {isRolling ? "Rolling" : "3D preview unavailable"}
      </p>
      <div className="flex gap-4 text-6xl font-black">
        <span>{values[0]}</span>
        <span>{values[1]}</span>
      </div>
      <p className="max-w-xs text-center text-sm text-slate-300">
        Results and history still work in text mode.
      </p>
    </div>
  );
}

function SceneContent({ values, rollId, isRolling, durationMs, theme }: DiceSceneProps) {
  return (
    <>
      <color attach="background" args={["#dff3ee"]} />
      <ambientLight intensity={0.7} />
      <directionalLight
        castShadow
        intensity={1.8}
        position={[4, 7, 5]}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <spotLight intensity={0.9} position={[-4, 7, -3]} angle={0.55} penumbra={0.55} />

      <Physics gravity={[0, -9.81, 0]}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
            <planeGeometry args={[12, 10]} />
            <meshStandardMaterial color="#c5ddd5" roughness={0.86} />
          </mesh>
        </RigidBody>

        <Dice3D
          value={values[0]}
          rollId={rollId}
          isRolling={isRolling}
          durationMs={durationMs}
          restPosition={[-1.05, 0.78, 0]}
          accent="#ea5b42"
          theme={theme}
        />
        <Dice3D
          value={values[1]}
          rollId={rollId}
          isRolling={isRolling}
          durationMs={durationMs}
          restPosition={[1.05, 0.78, 0]}
          accent="#207f76"
          theme={theme}
        />
      </Physics>
    </>
  );
}

export default function DiceScene(props: DiceSceneProps) {
  const [canUseWebGL, setCanUseWebGL] = useState<boolean | null>(null);
  const fallback = <SceneFallback values={props.values} isRolling={props.isRolling} />;

  useEffect(() => {
    setCanUseWebGL(canCreateWebGLContext());
  }, []);

  return (
    <SceneErrorBoundary fallback={fallback}>
      <div className="h-[360px] overflow-hidden rounded-lg border border-white/70 bg-slate-900 shadow-soft-xl sm:h-[460px] lg:h-[620px]">
        {canUseWebGL ? (
          <Canvas
            shadows="percentage"
            camera={{ position: [0, 4.1, 6.2], fov: 43 }}
            fallback={fallback}
            gl={{ antialias: true, alpha: false }}
          >
            <Suspense fallback={null}>
              <SceneContent {...props} />
            </Suspense>
          </Canvas>
        ) : (
          fallback
        )}
      </div>
    </SceneErrorBoundary>
  );
}
