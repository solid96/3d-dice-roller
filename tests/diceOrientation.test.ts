import { describe, expect, it } from "vitest";
import { getOrientationForValue } from "@/lib/diceOrientation";
import type { DiceValue } from "@/types/dice";
import * as THREE from "three";

const FACE_NORMALS: Record<DiceValue, THREE.Vector3> = {
  1: new THREE.Vector3(0, 1, 0),
  2: new THREE.Vector3(0, 0, 1),
  3: new THREE.Vector3(1, 0, 0),
  4: new THREE.Vector3(-1, 0, 0),
  5: new THREE.Vector3(0, 0, -1),
  6: new THREE.Vector3(0, -1, 0)
};

describe("dice orientation", () => {
  it("defines a final orientation for every die value", () => {
    const values: DiceValue[] = [1, 2, 3, 4, 5, 6];

    for (const value of values) {
      expect(getOrientationForValue(value)).toHaveLength(3);
    }
  });

  it("rotates each requested value onto the visual top face", () => {
    const values: DiceValue[] = [1, 2, 3, 4, 5, 6];
    const worldTop = new THREE.Vector3(0, 1, 0);

    for (const value of values) {
      const [x, y, z] = getOrientationForValue(value);
      const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
      const rotatedNormal = FACE_NORMALS[value].clone().applyQuaternion(quaternion);

      expect(rotatedNormal.distanceTo(worldTop)).toBeLessThan(0.000001);
    }
  });
});
