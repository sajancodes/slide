import { CanvasTexture, LinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';

function hash3(ix: number, iy: number, iz: number): number {
  const s = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3D(x: number, y: number, z: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1.9;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    value += amp * smoothNoise3(x * freq, y * freq, z * freq);
    norm += amp;
    freq *= 2.04;
    amp *= 0.5;
  }
  return value / norm;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export interface EarthTextures {
  readonly colorMap: CanvasTexture;
  readonly roughnessMap: CanvasTexture;
  readonly bumpMap: CanvasTexture;
  readonly cloudsMap: CanvasTexture;
  readonly dispose: () => void;
}

/**
 * Generates seamless 3D-noise equirectangular Earth albedo, roughness,
 * bump relief, and swirling cloud textures completely offline (zero external files).
 */
export function createEarthTextures(anisotropy = 4): EarthTextures {
  const width = 768;
  const height = 384;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorCtx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d');

  const cloudsCanvas = document.createElement('canvas');
  cloudsCanvas.width = width;
  cloudsCanvas.height = height;
  const cloudsCtx = cloudsCanvas.getContext('2d');

  if (colorCtx && roughCtx && bumpCtx && cloudsCtx) {
    const cImg = colorCtx.createImageData(width, height);
    const rImg = roughCtx.createImageData(width, height);
    const bImg = bumpCtx.createImageData(width, height);
    const clImg = cloudsCtx.createImageData(width, height);

    for (let y = 0; y < height; y += 1) {
      const v = y / (height - 1);
      const phi = v * Math.PI;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      const latNorm = Math.abs(cosPhi); // 0 equator -> 1 poles

      for (let x = 0; x < width; x += 1) {
        const u = x / width;
        const theta = u * Math.PI * 2;
        const sx = sinPhi * Math.cos(theta);
        const sy = cosPhi;
        const sz = sinPhi * Math.sin(theta);

        const idx = (y * width + x) * 4;

        // Domain-warped spherical elevation for natural continents & archipelagos
        const warp = fbm3D(sx + 2.1, sy - 1.4, sz + 3.2, 3) - 0.5;
        const continent = fbm3D(
          sx * 1.15 + warp * 0.48 + 4.2,
          sy * 1.15 + warp * 0.35 - 1.1,
          sz * 1.15 + warp * 0.48 + 2.8,
          5,
        );
        const detail = fbm3D(sx * 4.5 + 8.1, sy * 4.5 + 1.9, sz * 4.5 + 5.7, 3);
        const moisture = fbm3D(sx * 2.2 - 3.4, sy * 2.2 + 5.1, sz * 2.2 - 1.2, 3);

        const seaLevel = 0.495;
        const southIceEdge = 0.855 + (detail - 0.5) * 0.08 + warp * 0.06;
        const northIceEdge = 0.905 + (detail - 0.5) * 0.07;
        const isSouthIce = -sy > southIceEdge;
        const isNorthIce = sy > northIceEdge;
        const isIce = isSouthIce || isNorthIce;

        const landMask = smoothstep(seaLevel - 0.014, seaLevel + 0.016, continent);
        const elev = Math.max(0, Math.min(1, (continent - seaLevel) / 0.28));

        // Base ocean color: deep orbital navy with turquoise continental shelves
        const oceanDepth = Math.max(0, Math.min(1, continent / seaLevel));
        const shelf = smoothstep(0.76, 1.0, oceanDepth);
        let r = lerp(4, 14, oceanDepth);
        let g = lerp(14, 42, oceanDepth);
        let b = lerp(34, 82, oceanDepth);
        r = lerp(r, 18, shelf * 0.65);
        g = lerp(g, 72, shelf * 0.68);
        b = lerp(b, 108, shelf * 0.6);

        // Land biome tinting: coastal deep forest -> muted olive -> warm desert belt -> alpine rock/snow
        const desertBelt = smoothstep(0.18, 0.42, latNorm) * (1 - smoothstep(0.45, 0.7, latNorm));
        const arid = smoothstep(0.46, 0.72, 1 - moisture) * desertBelt;
        const mountain = smoothstep(0.48, 0.84, elev + (detail - 0.5) * 0.18);
        const snowPeak = smoothstep(0.78, 0.95, elev + detail * 0.14);

        let lr = lerp(18, 38, detail);
        let lg = lerp(48, 72, moisture * 0.75 + detail * 0.25);
        let lb = lerp(36, 48, detail);

        // Blend desert / savanna
        lr = lerp(lr, 118, arid * 0.78);
        lg = lerp(lg, 98, arid * 0.7);
        lb = lerp(lb, 72, arid * 0.62);

        // Blend rocky mountains & alpine snow
        lr = lerp(lr, 78, mountain * 0.65);
        lg = lerp(lg, 82, mountain * 0.65);
        lb = lerp(lb, 88, mountain * 0.65);
        lr = lerp(lr, 198, snowPeak);
        lg = lerp(lg, 210, snowPeak);
        lb = lerp(lb, 222, snowPeak);

        r = lerp(r, lr, landMask);
        g = lerp(g, lg, landMask);
        b = lerp(b, lb, landMask);

        // Roughness: water velvety satin (~0.58) so glint is soft, land matte (~0.94)
        let roughVal = lerp(146 + detail * 28, 236 + detail * 18, landMask);
        let bumpVal = lerp(108, 128 + elev * 112 + detail * 24, landMask);

        // Organic polar ice caps with smooth feathered edges
        if (isIce) {
          const iceBlend = isSouthIce
            ? smoothstep(southIceEdge, southIceEdge + 0.045, -sy)
            : smoothstep(northIceEdge, northIceEdge + 0.04, sy);
          const iceShade = 0.88 + 0.12 * detail;
          r = lerp(r, 212 * iceShade, iceBlend);
          g = lerp(g, 226 * iceShade, iceBlend);
          b = lerp(b, 240 * iceShade, iceBlend);
          roughVal = lerp(roughVal, 206, iceBlend);
          bumpVal = lerp(bumpVal, 155 + detail * 45, iceBlend);
        }

        cImg.data[idx] = clampByte(r);
        cImg.data[idx + 1] = clampByte(g);
        cImg.data[idx + 2] = clampByte(b);
        cImg.data[idx + 3] = 255;

        const rv = clampByte(roughVal);
        rImg.data[idx] = rv;
        rImg.data[idx + 1] = rv;
        rImg.data[idx + 2] = rv;
        rImg.data[idx + 3] = 255;

        const bv = clampByte(bumpVal);
        bImg.data[idx] = bv;
        bImg.data[idx + 1] = bv;
        bImg.data[idx + 2] = bv;
        bImg.data[idx + 3] = 255;

        // Soft swirling trade-wind clouds
        const swirl = fbm3D(sx * 1.6 + 11.3, sy * 2.1 - 3.7, sz * 1.6 + 6.4, 3) - 0.5;
        const cNoise = fbm3D(
          sx * 2.3 + swirl * 0.9 - 2.1,
          sy * 3.1 + 4.4,
          sz * 2.3 + swirl * 0.9 + 1.5,
          4,
        );
        const cloudAlpha = smoothstep(0.51, 0.72, cNoise) * (0.72 + 0.28 * detail);
        clImg.data[idx] = 232;
        clImg.data[idx + 1] = 240;
        clImg.data[idx + 2] = 250;
        clImg.data[idx + 3] = clampByte(cloudAlpha * 215);
      }
    }

    colorCtx.putImageData(cImg, 0, 0);
    roughCtx.putImageData(rImg, 0, 0);
    bumpCtx.putImageData(bImg, 0, 0);
    cloudsCtx.putImageData(clImg, 0, 0);
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean): CanvasTexture => {
    const tex = new CanvasTexture(canvas);
    if (isColor) {
      tex.colorSpace = SRGBColorSpace;
    }
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
    tex.minFilter = LinearFilter;
    tex.anisotropy = anisotropy;
    return tex;
  };

  const colorMap = configure(colorCanvas, true);
  const roughnessMap = configure(roughCanvas, false);
  const bumpMap = configure(bumpCanvas, false);
  const cloudsMap = configure(cloudsCanvas, true);

  return {
    colorMap,
    roughnessMap,
    bumpMap,
    cloudsMap,
    dispose: () => {
      colorMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      cloudsMap.dispose();
    },
  };
}
