import * as THREE from "three";

/**
 * Official Raka 2.5D Studio Hex Palette (SKILLS.md §3)
 */
export const RAKA_PALETTE = {
  skinBase: "#FAD1B8",
  skinShadow: "#D98A7C",
  hairBase: "#1E222D",
  hairShadow: "#0E1017",
  shirtBase: "#F2F4F8",
  shirtShadow: "#B8C4D9",
  pantsBase: "#6E7A8A",
  pantsShadow: "#434C59",
  accentRedBase: "#D9383A",
  accentRedShadow: "#8C1D1E",
  cyanGlow: "#00D4FF",
  cyanGreenGlow: "#00FFAA",
  cyanShadow: "#005B82",
  outlineInk: "#0B0D14",
  warmKeyLight: "#FF9E44",
  coolRimLight: "#6BA4FF",
} as const;

export type ToonPair = {
  readonly base: string;
  readonly shadow: string;
};

/**
 * Complete material palette mapping for Raka + Kamar (.glb) assets.
 * Note: Many GLB materials use KHR_materials_unlit without baseColorFactor,
 * which GLTFLoader imports as pure white MeshBasicMaterial unless mapped by name.
 */
const TOON_MATERIAL_MAP: Record<string, ToonPair> = {
  // Raka Character Materials
  MAT_Toon_Skin: { base: RAKA_PALETTE.skinBase, shadow: RAKA_PALETTE.skinShadow },
  MAT_Toon_Hair: { base: RAKA_PALETTE.hairBase, shadow: RAKA_PALETTE.hairShadow },
  MAT_Toon_Shirt_White: { base: RAKA_PALETTE.shirtBase, shadow: RAKA_PALETTE.shirtShadow },
  MAT_Toon_Pants_Grey: { base: RAKA_PALETTE.pantsBase, shadow: RAKA_PALETTE.pantsShadow },
  MAT_Toon_Shoes_Dark: { base: RAKA_PALETTE.hairBase, shadow: RAKA_PALETTE.hairShadow },
  MAT_Toon_Glasses_Frame: { base: RAKA_PALETTE.hairBase, shadow: RAKA_PALETTE.hairShadow },
  MAT_Toon_Eye_Iris: { base: "#2A2430", shadow: RAKA_PALETTE.hairShadow },
  MAT_Toon_Accent_Red: { base: RAKA_PALETTE.accentRedBase, shadow: RAKA_PALETTE.accentRedShadow },
  MAT_Toon_Pen_Cyan: { base: RAKA_PALETTE.cyanGlow, shadow: RAKA_PALETTE.cyanShadow },

  // Study Room Architecture & Furniture (Night-time warm/cool cel palette)
  MAT_Desk_Wood: { base: "#8F5E3C", shadow: "#523222" },
  MAT_Room_Floor: { base: "#6E4B35", shadow: "#3D271D" },
  MAT_Room_Wall: { base: "#2C354D", shadow: "#1A2033" },
  MAT_Board_Surface: { base: "#1C3B35", shadow: "#102420" },
  MAT_Metal_Dark: { base: "#2A303F", shadow: "#141822" },
  MAT_Chrome_Toon: { base: "#B8C4D9", shadow: "#6E7A8A" },
  MAT_Fabric_Sheet: { base: "#DCE4F2", shadow: "#9AA9C4" },
  MAT_Fabric_Bed: { base: "#374B73", shadow: "#202C47" },
  MAT_Book_Green: { base: "#2D8A68", shadow: "#19523D" },
  MAT_Book_Red: { base: RAKA_PALETTE.accentRedBase, shadow: RAKA_PALETTE.accentRedShadow },
  MAT_Book_Yellow: { base: "#E6A832", shadow: "#966515" },
  MAT_Wire_Blue: { base: "#2B7FFF", shadow: "#164694" },
  MAT_Wire_Red: { base: RAKA_PALETTE.accentRedBase, shadow: RAKA_PALETTE.accentRedShadow },
  MAT_Wire_Yellow: { base: "#FFD13B", shadow: "#9E7B14" },
  MAT_Breadboard_White: { base: "#EEF2F7", shadow: "#B0BCCF" },
  MAT_Laptop_Silver: { base: "#9AA6B8", shadow: "#576275" },
  MAT_PCB_Teal: { base: "#127A6D", shadow: "#094740" },
  MAT_Sticker_Orange: { base: "#FF8533", shadow: "#A84A10" },
  MAT_Tech_Accent: { base: RAKA_PALETTE.cyanGlow, shadow: RAKA_PALETTE.cyanShadow },
  MAT_Sticker_Purple: { base: "#8A4FFF", shadow: "#4E269E" },
  MAT_Sticker_Lime: { base: "#5CE65C", shadow: "#2D8A2D" },
  MAT_Brass_Gold: { base: "#E0AE43", shadow: "#8C641C" },
  Cel_Night_Frame: { base: RAKA_PALETTE.hairBase, shadow: RAKA_PALETTE.hairShadow },
  Cel_Night_Hands: { base: RAKA_PALETTE.hairBase, shadow: RAKA_PALETTE.hairShadow },
  Cel_Night_Accent: { base: RAKA_PALETTE.accentRedBase, shadow: RAKA_PALETTE.accentRedShadow },
  Cel_Night_Dial: { base: RAKA_PALETTE.shirtBase, shadow: RAKA_PALETTE.shirtShadow },
};

/**
 * Unmapped / Emissive 2.5D Glow Materials (SKILLS.md §2.2)
 */
const UNLIT_GLOW_MAP: Record<string, { color: string; opacity?: number; backSide?: boolean }> = {
  MAT_Laptop_Screen: { color: RAKA_PALETTE.cyanGlow },
  MAT_Chem_Glow_CyanGreen: { color: RAKA_PALETTE.cyanGreenGlow },
  MAT_Glasses_Glint: { color: "#FFFFFF", opacity: 0.96 },
  MAT_Chalk_White: { color: "#EBF3FF" },
  MAT_Chalk_Cyan: { color: RAKA_PALETTE.cyanGlow },
  MAT_LED_Green: { color: RAKA_PALETTE.cyanGreenGlow },
  MAT_LED_Red: { color: RAKA_PALETTE.accentRedBase },
  MAT_IDE_SyntaxPink: { color: "#FF4D7E" },
  MAT_IDE_SyntaxGold: { color: "#FFC247" },
  MAT_IDE_DarkBG: { color: "#0D1526" },
  MAT_Liquid_Amber: { color: "#FF9E44" },
  MAT_Liquid_Blue: { color: "#2E86FF" },
  MAT_Liquid_Magenta: { color: "#FF3B7F" },
  MAT_Twilight_Sky: { color: "#131D3B" },
  MAT_City_Silhouette: { color: "#0B0E1A" },
  MAT_City_Window: { color: "#FFB347" },
  MAT_Moon_Glow: { color: "#FFE88A" },
  MAT_Watch_LCD: { color: RAKA_PALETTE.cyanGreenGlow },
  MAT_Eye_Sclera: { color: "#F4F6FA" },
  MAT_Outline_Dark: { color: RAKA_PALETTE.outlineInk, backSide: true },
};

/**
 * Translucent stylized anime glass & water materials
 */
const TRANSLUCENT_GLASS_MAP: Record<string, { color: string; opacity: number }> = {
  MAT_Lab_Glass: { color: "#9CE8FF", opacity: 0.34 },
  MAT_Drinking_Glass: { color: "#B8F0FF", opacity: 0.38 },
  MAT_Drinking_Water: { color: "#5CD6FF", opacity: 0.55 },
  MAT_Condensation_Puddle: { color: "#7CE0FF", opacity: 0.42 },
  MAT_Glasses_Lens: { color: "#BCEFFF", opacity: 0.24 },
};

let cachedGradientTexture: THREE.DataTexture | null = null;

/**
 * Creates a 2-pixel NearestFilter DataTexture so lighting snaps cleanly
 * between shadow (pixel 0) and lit (pixel 1) with zero smooth gradient.
 */
export function createToonGradient(shadowByte = 0, baseByte = 255): THREE.DataTexture {
  if (shadowByte === 0 && baseByte === 255 && cachedGradientTexture) {
    return cachedGradientTexture;
  }

  const data = new Uint8Array([shadowByte, baseByte]);
  const texture = new THREE.DataTexture(
    data,
    2,
    1,
    THREE.RedFormat,
    THREE.UnsignedByteType,
  );
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  if (shadowByte === 0 && baseByte === 255) {
    cachedGradientTexture = texture;
  }

  return texture;
}

/**
 * Builds a 2-step hard-edged MeshToonMaterial with exact artistic base & shadow hex colors.
 */
export function createTwoStepToonMaterial(
  baseHex: string,
  shadowHex: string,
  options?: {
    name?: string;
    doubleSided?: boolean;
  },
): THREE.MeshToonMaterial {
  const gradientMap = createToonGradient(0, 255);
  const baseColor = new THREE.Color(baseHex);
  const shadowColor = new THREE.Color(shadowHex);

  const mat = new THREE.MeshToonMaterial({
    name: options?.name ?? "RakaToonMaterial",
    color: baseColor,
    gradientMap,
    side: options?.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });

  // Inject exact cel shadow color so shadows preserve curated hues (#D98A7C peachy skin, #B8C4D9 lavender shirt)
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBaseColor = { value: baseColor };
    shader.uniforms.uShadowColor = { value: shadowColor };

    shader.fragmentShader = `uniform vec3 uBaseColor;\nuniform vec3 uShadowColor;\n${shader.fragmentShader}`;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float celLuminance = dot(reflectedLight.directDiffuse, vec3(0.3333));
      float baseRef = max(dot(diffuseColor.rgb, vec3(0.3333)) * 0.22, 0.02);
      float celStep = step(baseRef, celLuminance);
      vec3 celSurface = mix(uShadowColor, uBaseColor, celStep);
      vec3 lightTint = reflectedLight.directDiffuse * 0.22 + reflectedLight.indirectDiffuse * 0.12;
      outgoingLight = celSurface + lightTint * celSurface;
      #include <opaque_fragment>
      `,
    );
  };
  mat.customProgramCacheKey = () => `raka-2step-toon-v1`;

  return mat;
}

export type ToonShaderHandles = {
  readonly laptopScreenMaterials: THREE.MeshBasicMaterial[];
  readonly chemGlowMaterials: THREE.MeshBasicMaterial[];
  readonly glassesGlintMaterials: THREE.MeshBasicMaterial[];
  readonly outlineTargets: THREE.Mesh[];
};

const HERO_OUTLINE_NODE_PATTERN =
  /^(Raka_(Shirt|Pants|Arms|Shoes)|Prop_(Laptop|ESP32_Board|Breadboard))$/;

/**
 * Traverses a loaded GLTF scene, replacing PBR/unlit materials with our 2-step
 * MeshToonMaterial pipeline while preserving unmapped MeshBasicMaterial glows
 * on MAT_Laptop_Screen, MAT_Chem_Glow_CyanGreen, and Glasses_Glint.
 */
export function applyRakaToonShader(root: THREE.Object3D): ToonShaderHandles {
  const materialCache = new Map<string, THREE.Material>();
  const laptopScreenMaterials: THREE.MeshBasicMaterial[] = [];
  const chemGlowMaterials: THREE.MeshBasicMaterial[] = [];
  const glassesGlintMaterials: THREE.MeshBasicMaterial[] = [];
  const outlineTargets: THREE.Mesh[] = [];

  const convertMaterial = (orig: THREE.Material): THREE.Material => {
    const matName = orig.name || "Unnamed";
    const cached = materialCache.get(matName);
    if (cached) {
      return cached;
    }

    // 1. Bright unmapped emissive / glow materials (MeshBasicMaterial, toneMapped = false)
    if (matName in UNLIT_GLOW_MAP) {
      const cfg = UNLIT_GLOW_MAP[matName];
      const basic = new THREE.MeshBasicMaterial({
        name: matName,
        color: new THREE.Color(cfg.color),
        toneMapped: false,
        transparent: cfg.opacity !== undefined,
        opacity: cfg.opacity ?? 1,
        side: cfg.backSide ? THREE.BackSide : THREE.FrontSide,
      });

      if (matName === "MAT_Laptop_Screen") {
        laptopScreenMaterials.push(basic);
      } else if (matName === "MAT_Chem_Glow_CyanGreen") {
        chemGlowMaterials.push(basic);
      } else if (matName === "MAT_Glasses_Glint") {
        glassesGlintMaterials.push(basic);
      }

      materialCache.set(matName, basic);
      return basic;
    }

    // 2. Stylized translucent lab/drinking/eyeglass lenses
    if (matName in TRANSLUCENT_GLASS_MAP) {
      const cfg = TRANSLUCENT_GLASS_MAP[matName];
      const glassMat = new THREE.MeshBasicMaterial({
        name: matName,
        color: new THREE.Color(cfg.color),
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
      });
      materialCache.set(matName, glassMat);
      return glassMat;
    }

    // 3. Official 2-step cel-shaded MeshToonMaterial palette
    if (matName in TOON_MATERIAL_MAP) {
      const pair = TOON_MATERIAL_MAP[matName];
      const toon = createTwoStepToonMaterial(pair.base, pair.shadow, {
        name: matName,
        doubleSided: orig.side === THREE.DoubleSide,
      });
      materialCache.set(matName, toon);
      return toon;
    }

    // 4. Fallback for any arbitrary MeshStandardMaterial / unknown material
    const fallbackBase =
      "color" in orig && orig.color instanceof THREE.Color
        ? `#${orig.color.getHexString()}`
        : RAKA_PALETTE.shirtBase;
    const fallbackShadowColor = new THREE.Color(fallbackBase).multiplyScalar(0.62);
    const fallbackToon = createTwoStepToonMaterial(
      fallbackBase,
      `#${fallbackShadowColor.getHexString()}`,
      {
        name: matName,
        doubleSided: orig.side === THREE.DoubleSide,
      },
    );
    materialCache.set(matName, fallbackToon);
    return fallbackToon;
  };

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) {
      return;
    }

    const origMat = mesh.material;
    const isExistingOutlineMat =
      !Array.isArray(origMat) && origMat?.name === "MAT_Outline_Dark";

    if (Array.isArray(origMat)) {
      mesh.material = origMat.map(convertMaterial);
    } else if (origMat) {
      mesh.material = convertMaterial(origMat);
    }

    mesh.castShadow = false;
    mesh.receiveShadow = false;

    // Collect Raka & hero prop meshes for <Outlines thickness={0.015} color="#0B0D14" />
    const parentName = mesh.parent?.name ?? "";
    if (
      !isExistingOutlineMat &&
      (HERO_OUTLINE_NODE_PATTERN.test(mesh.name) ||
        HERO_OUTLINE_NODE_PATTERN.test(parentName))
    ) {
      outlineTargets.push(mesh);
    }
  });

  return {
    laptopScreenMaterials,
    chemGlowMaterials,
    glassesGlintMaterials,
    outlineTargets,
  };
}
