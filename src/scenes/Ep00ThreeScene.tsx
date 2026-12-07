import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { createPortal, useThree } from "@react-three/fiber";
import { Outlines, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";
import {
  applyRakaToonShader,
  createTwoStepToonMaterial,
  RAKA_PALETTE,
} from "../utils/toonShader";
import { getLipSyncWeights } from "../data/ep00Captions";

const KAMAR_MODEL_URL = staticFile("models/kamar.glb");
const EP00_MAIN_MODEL_URL = staticFile("models/EP00_Intro_Main.glb");

useGLTF.preload(KAMAR_MODEL_URL);
useGLTF.preload(EP00_MAIN_MODEL_URL);

const DUPLICATE_EP00_ROOM_GROUPS = new Set([
  "GP_LineArt_Kamar",
  "GRP_Chalkboard_Diagrams",
  "GRP_Chem_Physics_Gear",
  "GRP_IT_Coding_Setup",
  "GRP_Room_Architecture",
  "GRP_Single_Bed",
  "GRP_Study_Desk",
  "GRP_Wall_Board_Shelf",
  "GRP_Window_Exterior_View",
  "Prop_Brass_Compass",
  "Prop_Sliding_Glass", // Replaced by explicit procedural 3D glass cup with <Outlines />
]);

const BONE_NAMES = [
  "Root",
  "Spine",
  "Chest",
  "Neck",
  "Head",
  "Shoulder_L",
  "UpperArm_L",
  "Forearm_L",
  "Hand_L",
  "Shoulder_R",
  "UpperArm_R",
  "Forearm_R",
  "Hand_R",
  "Thigh_L",
  "Shin_L",
  "Foot_L",
  "Thigh_R",
  "Shin_R",
  "Foot_R",
] as const;

type BoneName = (typeof BONE_NAMES)[number];

type BoneRest = {
  bone: THREE.Object3D;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
};

const deg = (d: number) => (d * Math.PI) / 180;

const clampInterp = (
  value: number,
  input: readonly number[],
  output: readonly number[],
  easing?: (t: number) => number,
) =>
  interpolate(value, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/**
 * Procedural 3D Glass Cup (`Prop_Sliding_Glass`) placed on the study desk next to the laptop.
 */
const ProceduralSlidingGlass: React.FC<{
  slideMeters: number;
  shiverRad: number;
  puddleStretch: number;
}> = ({ slideMeters, shiverRad, puddleStretch }) => {
  const rimToonMat = useMemo(
    () => createTwoStepToonMaterial("#E8FAFF", "#8CC8E6", { name: "Proc_Glass_Rim" }),
    [],
  );

  // Study desk surface is Y = 0.750; laptop sits at [-1.23, 0.75, -1.475]
  const baseX = -0.935;
  const baseY = 0.751;
  const baseZ = -1.335;

  return (
    <group>
      {/* Expanding thin condensation water trail under the sliding glass */}
      <mesh
        position={[baseX + slideMeters * 0.5, baseY + 0.0006, baseZ + slideMeters * 0.12]}
        rotation={[-Math.PI / 2, 0, -0.22]}
        scale={[1 + puddleStretch * 0.65, 1, 1]}
      >
        <circleGeometry args={[0.046, 24]} />
        <meshBasicMaterial
          color="#7CE8FF"
          transparent
          opacity={0.34}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Main Procedural Glass Cup */}
      <group
        name="Prop_Sliding_Glass"
        position={[baseX + slideMeters, baseY, baseZ + slideMeters * 0.24]}
        rotation={[shiverRad * 0.4, shiverRad * 1.5, shiverRad]}
      >
        {/* Thick glass bottom coaster base */}
        <mesh position={[0, 0.008, 0]} material={rimToonMat}>
          <cylinderGeometry args={[0.035, 0.033, 0.016, 24]} />
          <Outlines thickness={0.015} color={RAKA_PALETTE.outlineInk} />
        </mesh>

        {/* Cold drinking water column */}
        <mesh position={[0, 0.044, 0]}>
          <cylinderGeometry args={[0.036, 0.032, 0.062, 24]} />
          <meshBasicMaterial
            color="#4FD2FF"
            transparent
            opacity={0.58}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {/* Crisp white/cyan anime water meniscus ring */}
        <mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.0355, 0.0022, 8, 28]} />
          <meshBasicMaterial color="#EEFFFF" toneMapped={false} />
        </mesh>

        {/* Outer translucent glass tumbler wall + comic ink outline */}
        <mesh position={[0, 0.056, 0]}>
          <cylinderGeometry args={[0.041, 0.034, 0.11, 24]} />
          <meshBasicMaterial
            color="#B8F3FF"
            transparent
            opacity={0.32}
            depthWrite={false}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
          <Outlines thickness={0.015} color={RAKA_PALETTE.outlineInk} />
        </mesh>

        {/* Top lip highlight ring */}
        <mesh position={[0, 0.111, 0]} rotation={[Math.PI / 2, 0, 0]} material={rimToonMat}>
          <torusGeometry args={[0.0405, 0.0024, 8, 28]} />
        </mesh>

        {/* Stylized condensation droplets on outer glass */}
        {[
          [0.037, 0.048, 0.014],
          [-0.022, 0.066, 0.031],
          [0.018, 0.034, 0.033],
          [0.031, 0.078, -0.022],
        ].map(([dx, dy, dz], idx) => (
          <mesh key={idx} position={[dx, dy, dz]}>
            <sphereGeometry args={[0.0036, 10, 10]} />
            <meshBasicMaterial color="#E6FFFF" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const Ep00InnerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame + 1; // 1-indexed frame (1..1260) matching choreography spec

  const camera = useThree((state) => state.camera as THREE.PerspectiveCamera);
  const laptopLightRef = useRef<THREE.PointLight>(null);
  const beakerLightRef = useRef<THREE.PointLight>(null);

  const kamarGltf = useGLTF(KAMAR_MODEL_URL);
  const ep00Gltf = useGLTF(EP00_MAIN_MODEL_URL);

  const sceneSetup = useMemo(() => {
    const kamarScene = kamarGltf.scene.clone(true);
    const ep00Scene = SkeletonUtils.clone(ep00Gltf.scene);

    // Prevent Z-fighting by hiding duplicate room nodes in EP00_Intro_Main while keeping Raka & clock
    ep00Scene.children.forEach((child) => {
      if (DUPLICATE_EP00_ROOM_GROUPS.has(child.name)) {
        child.visible = false;
      }
    });
    const inlinePuddle = ep00Scene.getObjectByName("Prop_Condensation_Puddle");
    if (inlinePuddle) {
      inlinePuddle.visible = false;
    }

    // Hide the un-seated middle-of-room chair in kamar.glb; use EP00's chair aligned under Raka
    const kamarChair = kamarScene.getObjectByName("GRP_Rolling_Chair");
    if (kamarChair) {
      kamarChair.visible = false;
    }

    const kamarShader = applyRakaToonShader(kamarScene);
    const ep00Shader = applyRakaToonShader(ep00Scene);

    // Ensure glowing liquid inside translucent beaker/flask renders cleanly on top of back-glass
    kamarScene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && /Glowing_Liquid|Beaker_Bubble/.test(m.name)) {
        m.renderOrder = 2;
      } else if (m.isMesh && /Prop_Glowing_Beaker|Prop_Erlenmeyer_Flask/.test(m.name)) {
        m.renderOrder = 3;
      }
    });

    // Collect RIG_Raka, rolling chair, bones, morph meshes, glint, and bubbles
    const rigRaka = ep00Scene.getObjectByName("RIG_Raka");
    const rollingChair = ep00Scene.getObjectByName("GRP_Rolling_Chair");
    const glassesGlint = ep00Scene.getObjectByName("Glasses_Glint");

    const rigRestQuat = rigRaka ? rigRaka.quaternion.clone() : new THREE.Quaternion();
    const rigRestPos = rigRaka ? rigRaka.position.clone() : new THREE.Vector3(-1.14, 0, -0.79);
    const chairRestQuat = rollingChair
      ? rollingChair.quaternion.clone()
      : new THREE.Quaternion();

    const bones = {} as Record<BoneName, BoneRest | undefined>;
    if (rigRaka) {
      for (const name of BONE_NAMES) {
        const b = rigRaka.getObjectByName(name);
        if (b) {
          bones[name] = {
            bone: b,
            position: b.position.clone(),
            quaternion: b.quaternion.clone(),
          };
        }
      }
    }

    const morphMeshes: THREE.Mesh[] = [];
    ep00Scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && m.morphTargetDictionary && m.morphTargetInfluences) {
        morphMeshes.push(m);
      }
    });

    const bubbles = ["Beaker_Bubble_1", "Beaker_Bubble_2", "Beaker_Bubble_3"]
      .map((name) => {
        const b = kamarScene.getObjectByName(name);
        return b ? { obj: b, restY: b.position.y } : null;
      })
      .filter((x): x is { obj: THREE.Object3D; restY: number } => x !== null);

    return {
      kamarScene,
      ep00Scene,
      rigRaka,
      rigRestQuat,
      rigRestPos,
      rollingChair,
      chairRestQuat,
      glassesGlint,
      bones,
      morphMeshes,
      bubbles,
      laptopScreenMaterials: [
        ...kamarShader.laptopScreenMaterials,
        ...ep00Shader.laptopScreenMaterials,
      ],
      chemGlowMaterials: [
        ...kamarShader.chemGlowMaterials,
        ...ep00Shader.chemGlowMaterials,
      ],
      glassesGlintMaterials: ep00Shader.glassesGlintMaterials,
      outlineTargets: [...kamarShader.outlineTargets, ...ep00Shader.outlineTargets],
    };
  }, [kamarGltf.scene, ep00Gltf.scene]);

  // Procedural glass cup values for Beat 1 (Frames 20–140: slides 4.5 cm = 0.045 m)
  const slideMeters = clampInterp(
    f,
    [20, 140],
    [0, 0.045],
    Easing.bezier(0.22, 0.85, 0.36, 1),
  );
  const isSlidingActive = f >= 20 && f <= 140;
  const shiverRad = isSlidingActive
    ? Math.sin(f * 1.85) * 0.0055 * clampInterp(f, [20, 35, 125, 140], [0, 1, 1, 0])
    : 0;
  const puddleStretch = clampInterp(f, [20, 140], [0, 1]);

  // Synchronously apply deterministic frame state BEFORE @remotion/three advances the WebGL frame
  useLayoutEffect(() => {
    const {
      rigRaka,
      rigRestQuat,
      rigRestPos,
      rollingChair,
      chairRestQuat,
      glassesGlint,
      bones,
      morphMeshes,
      bubbles,
      laptopScreenMaterials,
      glassesGlintMaterials,
    } = sceneSetup;

    const setBoneRotDeg = (name: BoneName, rx: number, ry: number, rz: number) => {
      const entry = bones[name];
      if (!entry) return;
      const deltaQ = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(deg(rx), deg(ry), deg(rz), "XYZ"),
      );
      entry.bone.quaternion.copy(entry.quaternion).multiply(deltaQ);
    };

    // 1. Reset all bones to seated baseline (seated in rolling chair at desk)
    for (const name of BONE_NAMES) {
      const entry = bones[name];
      if (entry) {
        entry.bone.position.copy(entry.position);
        entry.bone.quaternion.copy(entry.quaternion);
      }
    }

    if (bones.Root) {
      // Lower pelvis onto Chair_Seat (Y = 0.375) with natural subtle breathing
      bones.Root.bone.position.y = entryPosY(bones.Root.position.y, -0.245);
    }
    setBoneRotDeg("Thigh_L", -86, 4, 0);
    setBoneRotDeg("Shin_L", 84, 0, 0);
    setBoneRotDeg("Foot_L", 4, 0, 0);
    setBoneRotDeg("Thigh_R", -86, -4, 0);
    setBoneRotDeg("Shin_R", 84, 0, 0);
    setBoneRotDeg("Foot_R", 4, 0, 0);

    // Baseline relaxed seated arms (hands near desk / armrests)
    const breath = Math.sin(frame * 0.09) * 1.4;
    setBoneRotDeg("Spine", 3 + breath * 0.35, 0, 0);
    setBoneRotDeg("Chest", 2 + breath * 0.55, 0, 0);
    setBoneRotDeg("UpperArm_L", -26, -8, 12);
    setBoneRotDeg("Forearm_L", -48, 10, 6);
    setBoneRotDeg("UpperArm_R", -26, 8, -12);
    setBoneRotDeg("Forearm_R", -48, -10, -6);

    // 2. Laptop Screen Flare (Frames 1–15)
    const flareCurve =
      f <= 8
        ? clampInterp(f, [1, 8], [0.04, 2.2], Easing.out(Easing.exp))
        : clampInterp(f, [8, 15], [2.2, 1.0], Easing.out(Easing.cubic));

    const darkScreen = new THREE.Color("#040914");
    const cyanScreen = new THREE.Color(RAKA_PALETTE.cyanGlow);
    const whiteFlash = new THREE.Color("#EBFFFF");
    const currentScreenColor =
      flareCurve <= 1
        ? darkScreen.clone().lerp(cyanScreen, flareCurve)
        : cyanScreen.clone().lerp(whiteFlash, Math.min(flareCurve - 1, 1) * 0.85);

    laptopScreenMaterials.forEach((mat) => {
      mat.color.copy(currentScreenColor);
    });
    if (laptopLightRef.current) {
      laptopLightRef.current.intensity = 2.4 * flareCurve;
    }

    // 3. Beaker bubbles deterministic rise
    bubbles.forEach((b, idx) => {
      const cycle = ((frame * 0.55 + idx * 19) % 45) / 45;
      b.obj.position.y = b.restY + cycle * 0.045;
    });
    if (beakerLightRef.current) {
      beakerLightRef.current.intensity = 1.65 + Math.sin(frame * 0.14) * 0.25;
    }

    // 4. MorphTarget reset + 90-frame Blink + Placeholder Lip-Sync
    const blinkPhase = frame % 90;
    const blinkWeight =
      blinkPhase >= 84 && blinkPhase <= 89
        ? clampInterp(blinkPhase, [84, 86.5, 89], [0, 1, 0])
        : 0;

    const { talkA, talkO } = getLipSyncWeights(frame, fps);
    let smirkWeight = 0.2;
    let shockedWeight = 0;
    let thinkingWeight = 0;

    // 5. Beat-Specific Choreography & Camera Framing (Hard Cuts via Beat Boundaries)
    let swivelDeg = -18;
    const camPos = new THREE.Vector3(-0.46, 1.06, -0.8);
    const camTarget = new THREE.Vector3(-1.05, 0.83, -1.42);
    let camFov = 42;
    let camRollDeg = 0;
    let glintScale = 0.01;

    if (f <= 150) {
      // =========================================================================
      // BEAT 1 (Frames 1–150 | Hook):
      // Laptop screen flares on (1–15), 7° Dutch angle + fast Easing.out(Easing.exp)
      // whip-push onto Prop_Sliding_Glass sliding 4.5 cm across desk (20–140).
      // =========================================================================
      swivelDeg = -16;
      const whip = clampInterp(f, [6, 42], [0, 1], Easing.out(Easing.exp));
      const creep = clampInterp(f, [42, 150], [0, 1], Easing.inOut(Easing.quad));

      camPos.set(
        interpolate(whip, [0, 1], [-0.42, -0.68]) - creep * 0.03,
        interpolate(whip, [0, 1], [1.08, 0.855]) - creep * 0.012,
        interpolate(whip, [0, 1], [-0.76, -1.05]) - creep * 0.035,
      );
      camTarget.set(
        interpolate(whip, [0, 1], [-1.1, -0.925]) + slideMeters * 0.75,
        interpolate(whip, [0, 1], [0.85, 0.795]),
        interpolate(whip, [0, 1], [-1.46, -1.335]),
      );
      camFov = interpolate(whip, [0, 1], [46, 35]);
      camRollDeg = interpolate(whip, [0, 1], [7, 5.2]);

      // Raka leans toward laptop then glances sharply at the moving glass
      const noticeGlass = clampInterp(f, [28, 60], [0, 1], Easing.out(Easing.cubic));
      setBoneRotDeg("Spine", 8, -4 * noticeGlass, 0);
      setBoneRotDeg("Neck", 6, -10 * noticeGlass, 0);
      setBoneRotDeg("Head", 8 * noticeGlass, -14 * noticeGlass, 2 * noticeGlass);
      setBoneRotDeg("UpperArm_L", -46, -10, 10);
      setBoneRotDeg("Forearm_L", -52, 8, 6);
      setBoneRotDeg("UpperArm_R", -42, 10, -10);
      setBoneRotDeg("Forearm_R", -50, -8, -6);

      shockedWeight = clampInterp(f, [24, 48, 120, 150], [0, 0.48, 0.35, 0.15]);
      thinkingWeight = clampInterp(f, [50, 90], [0, 0.45]);
      smirkWeight = 0.1;
    } else if (f <= 450) {
      // =========================================================================
      // BEAT 2 (Frames 151–450 | Twist):
      // Hard cut to low-angle medium close-up of Raka; UpperArm_R/Forearm_R pushes
      // glasses (175–210), Glasses_Glint pulses (205–222), Smirk = 0.85.
      // =========================================================================
      swivelDeg = -132; // Facing open room (+X/+Z) with desk, laptop & beaker framed behind

      const slowPush = clampInterp(f, [151, 450], [0, 1], Easing.inOut(Easing.sin));
      const diagramHeadroom = clampInterp(
        f,
        [232, 252, 418, 438],
        [0, 0.085, 0.085, 0],
        Easing.inOut(Easing.cubic),
      );
      camPos.set(
        -0.47 - slowPush * 0.045,
        0.975 + slowPush * 0.015,
        -0.16 - slowPush * 0.045,
      );
      camTarget.set(-1.125, 1.055 + diagramHeadroom, -0.795);
      camFov = 39;
      camRollDeg = clampInterp(f, [151, 215], [-1.8, 0], Easing.out(Easing.cubic));

      // Right arm reaches up to push glasses (Frames 175–210) and lowers smoothly (210–244)
      const reachUp =
        f <= 210
          ? clampInterp(f, [175, 196], [0, 1], Easing.out(Easing.cubic))
          : clampInterp(f, [212, 244], [1, 0], Easing.inOut(Easing.cubic));

      const fingerPush =
        f >= 195 && f <= 214
          ? clampInterp(f, [195, 204, 214], [0, 1, 0], Easing.inOut(Easing.quad))
          : 0;

      // Subtle explanatory hand cadence after lowering arm (250–450)
      const explainCadence =
        f > 250 ? Math.sin((f - 250) * 0.075) * clampInterp(f, [250, 275], [0, 1]) : 0;

      setBoneRotDeg("Spine", 4, 3 * reachUp, 0);
      setBoneRotDeg("Chest", 3 + breath * 0.4, 4 * reachUp, 0);
      setBoneRotDeg(
        "Head",
        -3 + fingerPush * 4.5 + explainCadence * 2.2,
        4 - reachUp * 3 + explainCadence * 3,
        -2 * reachUp,
      );
      setBoneRotDeg(
        "UpperArm_R",
        interpolate(reachUp, [0, 1], [-30 + explainCadence * 8, -83]) - fingerPush * 4,
        interpolate(reachUp, [0, 1], [10, 15]),
        interpolate(reachUp, [0, 1], [-10, -18]),
      );
      setBoneRotDeg(
        "Forearm_R",
        interpolate(reachUp, [0, 1], [-52 + explainCadence * 10, -108]) - fingerPush * 5,
        interpolate(reachUp, [0, 1], [-8, -16]),
        interpolate(reachUp, [0, 1], [-6, -10]),
      );
      setBoneRotDeg("Hand_R", 12 * reachUp + fingerPush * 8, 6 * reachUp, 0);

      // Glasses_Glint pulse (Frames 205–222)
      if (f >= 205 && f <= 222) {
        glintScale = clampInterp(
          f,
          [205, 209, 214, 222],
          [0.01, 1.35, 0.95, 0.01],
          Easing.out(Easing.cubic),
        );
      }

      smirkWeight = clampInterp(f, [155, 198, 210], [0.3, 0.55, 0.85]);
      thinkingWeight = clampInterp(f, [151, 195, 212], [0.35, 0.25, 0]);
    } else if (f <= 780) {
      // =========================================================================
      // BEAT 3 (Frames 451–780 | Intro):
      // Hard cut to medium-wide shot with smooth 15° orbital camera arc revealing
      // glowing beaker, microcontroller wires, and chalkboard; casual left-arm gesture.
      // =========================================================================
      swivelDeg = -116;

      const orbitProgress = clampInterp(
        f,
        [451, 780],
        [0, 1],
        Easing.inOut(Easing.sin),
      );
      // Smooth 15° orbital arc around desk + Raka midpoint
      const pivotX = -0.98;
      const pivotZ = -1.1;
      const radius = 1.52;
      const startAngle = deg(26);
      const endAngle = deg(41); // Exact 15° orbital sweep
      const angle = interpolate(orbitProgress, [0, 1], [startAngle, endAngle]);

      camPos.set(
        pivotX + Math.sin(angle) * radius,
        interpolate(orbitProgress, [0, 1], [1.2, 1.14]),
        pivotZ + Math.cos(angle) * radius,
      );
      camTarget.set(-1.0, 1.06, -1.14);
      camFov = 48;
      camRollDeg = 0;

      // Casual left-arm gesture while introducing himself
      const gestureEnv = clampInterp(f, [465, 500, 745, 775], [0, 1, 1, 0.2]);
      const waveA = Math.sin((f - 451) * 0.065);
      const waveB = Math.cos((f - 451) * 0.048);

      setBoneRotDeg("Spine", 4, -5 * gestureEnv + waveB * 3, 0);
      setBoneRotDeg("Chest", 3, -6 * gestureEnv + waveA * 3, 0);
      setBoneRotDeg("Head", -2 + waveB * 3, 6 + waveA * 5, waveB * 2);

      setBoneRotDeg(
        "UpperArm_L",
        -28 - gestureEnv * (28 + waveA * 12),
        -12 - gestureEnv * 8,
        14 + gestureEnv * (10 + waveB * 6),
      );
      setBoneRotDeg(
        "Forearm_L",
        -48 - gestureEnv * (24 + waveB * 14),
        14 + gestureEnv * 12,
        8 + waveA * 6,
      );
      setBoneRotDeg("Hand_L", waveA * 12 * gestureEnv, 10 * gestureEnv, 0);

      smirkWeight = 0.72;
    } else if (f <= 1050) {
      // =========================================================================
      // BEAT 4 (Frames 781–1050 | Mystery & Science):
      // Foreground-framed shot looking past glowing cyan beaker toward Raka
      // with a slow tension dolly-in.
      // =========================================================================
      swivelDeg = -34; // Turned toward the desk & glowing cyan beaker

      const dolly = clampInterp(
        f,
        [781, 1050],
        [0, 1],
        Easing.bezier(0.25, 0.1, 0.25, 1),
      );
      // Prop_Glowing_Beaker sits at [-0.54, 0.75..0.88, -1.485]; Raka sits at [-1.14, 1.06, -0.79]
      camPos.set(
        interpolate(dolly, [0, 1], [-0.42, -0.465]),
        interpolate(dolly, [0, 1], [0.875, 0.885]),
        interpolate(dolly, [0, 1], [-1.69, -1.625]),
      );
      camTarget.set(
        interpolate(dolly, [0, 1], [-0.94, -0.99]),
        interpolate(dolly, [0, 1], [0.96, 0.99]),
        interpolate(dolly, [0, 1], [-1.02, -0.95]),
      );
      camFov = interpolate(dolly, [0, 1], [45, 40]);
      camRollDeg = -1.2;

      const subtleObserve = Math.sin((f - 781) * 0.045);
      setBoneRotDeg("Spine", 8, -6, 0);
      setBoneRotDeg("Chest", 5, -6 + subtleObserve * 2.5, 0);
      setBoneRotDeg("Head", 3 + subtleObserve * 2, -12 + subtleObserve * 3, -2);
      setBoneRotDeg("UpperArm_R", -44, 12, -10);
      setBoneRotDeg("Forearm_R", -62, -12, -8);

      thinkingWeight = 0.45;
      smirkWeight = clampInterp(f, [781, 930, 1040], [0.35, 0.55, 0.78]);
    } else {
      // =========================================================================
      // BEAT 5 (Frames 1051–1260 | Outro CTA):
      // Fast punch-in zoom (1051–1065), Raka leans forward and points his right
      // hand toward camera (1070–1260) with Smirk at 1.0.
      // =========================================================================
      swivelDeg = -132;

      const punchZoom = clampInterp(
        f,
        [1051, 1065],
        [0, 1],
        Easing.out(Easing.exp),
      );
      const holdDrift = clampInterp(f, [1065, 1260], [0, 1], Easing.out(Easing.quad));

      camPos.set(
        interpolate(punchZoom, [0, 1], [-0.18, -0.37]) - holdDrift * 0.02,
        interpolate(punchZoom, [0, 1], [1.08, 0.995]),
        interpolate(punchZoom, [0, 1], [0.16, -0.03]) - holdDrift * 0.02,
      );
      camTarget.set(-1.09, 0.99, -0.77);
      camFov = interpolate(punchZoom, [0, 1], [48, 42]);
      camRollDeg = interpolate(punchZoom, [0, 1], [-3.2, 0]);

      // Lean forward + right hand point toward camera (1070–1260)
      const pointProgress = clampInterp(
        f,
        [1070, 1094],
        [0, 1],
        Easing.out(Easing.back(1.35)),
      );
      const ctaPulse = f > 1094 ? Math.sin((f - 1094) * 0.07) * 1.8 : 0;

      setBoneRotDeg("Spine", 4 + pointProgress * 8, 4 * pointProgress, 0);
      setBoneRotDeg("Chest", 3 + pointProgress * 6, 6 * pointProgress, 0);
      setBoneRotDeg("Head", -4 * pointProgress, -3 * pointProgress, -2 * pointProgress);

      setBoneRotDeg(
        "UpperArm_R",
        interpolate(pointProgress, [0, 1], [-30, -88]) + ctaPulse,
        interpolate(pointProgress, [0, 1], [10, 18]),
        interpolate(pointProgress, [0, 1], [-10, -20]),
      );
      setBoneRotDeg(
        "Forearm_R",
        interpolate(pointProgress, [0, 1], [-52, -56]) + ctaPulse * 0.6,
        interpolate(pointProgress, [0, 1], [-8, -14]),
        interpolate(pointProgress, [0, 1], [-6, -8]),
      );
      setBoneRotDeg("Hand_R", -18 * pointProgress, 4 * pointProgress, 0);

      smirkWeight = 1.0;
    }

    // Apply chair & Raka world swivel around Y
    const swivelQuat = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      deg(swivelDeg),
    );
    if (rigRaka) {
      rigRaka.position.copy(rigRestPos);
      rigRaka.quaternion.copy(swivelQuat).multiply(rigRestQuat);
    }
    if (rollingChair) {
      rollingChair.quaternion.copy(swivelQuat).multiply(chairRestQuat);
    }

    // Apply Glasses_Glint scale & opacity
    if (glassesGlint) {
      glassesGlint.scale.setScalar(glintScale);
      glassesGlint.visible = glintScale > 0.015;
    }
    glassesGlintMaterials.forEach((mat) => {
      mat.opacity = glintScale > 0.02 ? Math.min(glintScale, 1) : 0;
    });

    // Apply MorphTargets across all primitives of Raka_Head (skin, outline, mouth, teeth)
    morphMeshes.forEach((mesh) => {
      const dict = mesh.morphTargetDictionary;
      const inf = mesh.morphTargetInfluences;
      if (!dict || !inf) return;

      for (let i = 0; i < inf.length; i++) {
        inf[i] = 0;
      }
      if (dict.Blink !== undefined) inf[dict.Blink] = blinkWeight;
      if (dict.Talk_A !== undefined) inf[dict.Talk_A] = talkA;
      if (dict.Talk_O !== undefined) inf[dict.Talk_O] = talkO;
      if (dict.Smirk !== undefined) inf[dict.Smirk] = smirkWeight;
      if (dict.Shocked !== undefined) inf[dict.Shocked] = shockedWeight;
      if (dict.Thinking !== undefined) inf[dict.Thinking] = thinkingWeight;
    });

    // Apply Camera Transform + Organic Sinusoidal Handheld Micro-Motion (SKILLS.md §6.3)
    camera.position.copy(camPos);
    camera.up.set(0, 1, 0);
    camera.lookAt(camTarget);

    const handheldPitch = Math.sin(frame * 0.08) * 0.004 + Math.cos(frame * 0.037) * 0.0018;
    const handheldYaw = Math.cos(frame * 0.065) * 0.004 + Math.sin(frame * 0.029) * 0.0018;
    const handheldRoll = deg(camRollDeg) + Math.sin(frame * 0.052) * 0.0022;

    const microQuat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(handheldPitch, handheldYaw, handheldRoll, "YXZ"),
    );
    camera.quaternion.multiply(microQuat);
    camera.fov = camFov;
    camera.near = 0.08;
    camera.far = 25;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }, [camera, f, fps, frame, sceneSetup, slideMeters]);

  return (
    <>
      <color attach="background" args={["#0D1224"]} />

      {/* Cool night fill + Cool cyan/blue rim lighting (#6BA4FF) */}
      <ambientLight color={RAKA_PALETTE.coolRimLight} intensity={0.68} />
      <directionalLight
        color={RAKA_PALETTE.coolRimLight}
        intensity={1.15}
        position={[-2.4, 2.2, -0.4]}
      />

      {/* Warm study key lighting (#FF9E44) */}
      <directionalLight
        color={RAKA_PALETTE.warmKeyLight}
        intensity={2.2}
        position={[0.85, 2.35, 0.95]}
      />
      <pointLight
        color={RAKA_PALETTE.warmKeyLight}
        intensity={1.35}
        distance={3.2}
        position={[-0.26, 1.18, -1.48]}
      />

      {/* Dynamic Laptop Screen Flare Light (#00D4FF) */}
      <pointLight
        ref={laptopLightRef}
        color={RAKA_PALETTE.cyanGlow}
        intensity={2.4}
        distance={2.2}
        position={[-1.16, 0.9, -1.48]}
      />

      {/* Glowing Chemistry Beaker Accent Light (#00FFAA) */}
      <pointLight
        ref={beakerLightRef}
        color={RAKA_PALETTE.cyanGreenGlow}
        intensity={1.7}
        distance={1.8}
        position={[-0.54, 0.88, -1.46]}
      />

      {/* Loaded Kamar Bedroom Environment + EP00 Raka Rig */}
      <primitive object={sceneSetup.kamarScene} />
      <primitive object={sceneSetup.ep00Scene} />

      {/* Comic Ink Outlines (<Outlines thickness={0.015} color="#0B0D14" />) attached to Raka & Hero Props */}
      {sceneSetup.outlineTargets.map((mesh) => (
        <React.Fragment key={mesh.uuid}>
          {createPortal(
            <Outlines thickness={0.015} color={RAKA_PALETTE.outlineInk} />,
            mesh,
          )}
        </React.Fragment>
      ))}

      {/* Procedural 3D Glass Cup on Study Desk next to Laptop */}
      <ProceduralSlidingGlass
        slideMeters={slideMeters}
        shiverRad={shiverRad}
        puddleStretch={puddleStretch}
      />
    </>
  );
};

function entryPosY(baseY: number, offset: number): number {
  return baseY + offset;
}

export const Ep00ThreeScene: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas
      width={width}
      height={height}
      gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
      camera={{ fov: 42, near: 0.08, far: 25, position: [-0.42, 1.08, -0.76] }}
    >
      <Ep00InnerScene />
    </ThreeCanvas>
  );
};
