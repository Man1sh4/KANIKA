import{r as X,j}from"./index-BAmKv-Fp.js";import{W as gt}from"./three.module-DbuL0GeC.js";import{m as ut}from"./BufferGeometryUtils-D0GGVmSZ.js";import{G as J,R as pt,P as mt,V as L,S as V,M as tt,a as ft,E as nt,B as $,C as xt,L as Mt,F as Pt,b as yt,c as St,d as st,e as wt,f as bt,g as At,h as Ct,i as it,j as Tt,k as at,l as Y,m as ct,n as et}from"./three.core-CkziOImI.js";const O=`
const vec3 DARK_BG  = vec3(0.047, 0.047, 0.051); // #0c0c0d
const vec3 PAPER_BG = vec3(0.953, 0.953, 0.941); // #f3f3f0
const vec3 ACCENT_ORANGE = vec3(1.0, 0.451, 0.059); // #ff730f

float paperAt(vec2 fc, vec2 screen, float polA, float polB, float progress, float cellSize) {
  if (abs(polA - polB) < 0.001) {
    return polA;
  }
  if (progress <= 0.0005) {
    return polA;
  }
  if (progress >= 0.9995) {
    return polB;
  }

  float cs = max(cellSize, 2.0);
  vec2 cell = floor(fc / cs) * cs + 0.5 * cs;
  float diag = 0.82 * (1.0 - cell.x / max(screen.x, 1.0)) + 0.18 * (cell.y / max(screen.y, 1.0));
  float t = smoothstep(diag - 0.18, diag + 0.18, progress * 1.36 - 0.18);

  vec2 local = fract(fc / cs) - 0.5;
  float d = length(local);
  float edge = 0.055;
  float maxR = 0.72;
  float r = mix(-edge, maxR + edge, t);
  float dotMask = 1.0 - smoothstep(r - edge, r + edge, d);

  return mix(polA, polB, dotMask);
}
`,zt=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,Bt=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;
uniform float uTime;
varying vec2 vUv;

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);
  vec2 centered = vUv - 0.5;
  float vignette = dot(centered, centered);

  // Subtle deterministic film grain (time-quantized at 16fps; freezes cleanly when uTime is frozen)
  float grainStep = floor(uTime * 16.0);
  float g = grainHash(gl_FragCoord.xy + vec2(grainStep * 19.37, grainStep * 47.13)) - 0.5;

  vec3 darkCol = DARK_BG * (1.0 - vignette * 0.16) + g * 0.026;
  vec3 paperCol = PAPER_BG - vec3(vignette * 0.024) + g * 0.018;
  gl_FragColor = vec4(clamp(mix(darkCol, paperCol, p), 0.0, 1.0), 1.0);
}
`,Rt=`
attribute float aSeam;
varying float vDist;
varying float vSeam;
varying vec3 vWorldPos;

void main() {
  vSeam = aSeam;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vec4 mvPos = viewMatrix * wp;
  vDist = -mvPos.z;
  gl_Position = projectionMatrix * mvPos;
}
`,Gt=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;
varying float vDist;
varying float vSeam;
varying vec3 vWorldPos;

void main() {
  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);
  float distFade = smoothstep(16.5, 2.0, vDist);
  float frontFade = 1.0 - smoothstep(1.8, 3.3, vWorldPos.z);
  float fade = distFade * frontFade;

  // Razor-sharp room perspective lines & accentuated structural corner seams
  vec3 lineDark = mix(vec3(0.245, 0.245, 0.265), vec3(0.355, 0.355, 0.382), vSeam);
  vec3 linePaper = mix(vec3(0.790, 0.790, 0.775), vec3(0.660, 0.660, 0.642), vSeam);
  vec3 col = mix(lineDark, linePaper, p);

  float darkAlpha = mix(0.42, 0.76, vSeam);
  float paperAlpha = mix(0.46, 0.78, vSeam);
  float alpha = fade * mix(darkAlpha, paperAlpha, p);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
}
`,Ft=`
uniform float uPixelRatio;
varying float vDist;
varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vec4 mvPos = viewMatrix * wp;
  vDist = -mvPos.z;
  gl_PointSize = clamp(2.1 * uPixelRatio * (5.2 / max(vDist, 1.0)), 1.0, 3.4 * uPixelRatio);
  gl_Position = projectionMatrix * mvPos;
}
`,It=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;
varying float vDist;
varying vec3 vWorldPos;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);
  float fade = smoothstep(16.0, 2.0, vDist) * (1.0 - smoothstep(1.8, 3.2, vWorldPos.z));
  vec3 dotDark = vec3(0.38, 0.38, 0.41);
  vec3 dotPaper = vec3(0.62, 0.62, 0.60);
  float alpha = (1.0 - smoothstep(0.22, 0.5, d)) * fade * 0.48;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(mix(dotDark, dotPaper, p), alpha);
}
`,kt=`
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;

void main() {
  vLocalPos = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Dt=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;
uniform float uTime;

varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;

void main() {
  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);

  vec3 keyDir = normalize(vec3(0.38, 0.85, 0.58));
  float diff = max(dot(N, keyDir), 0.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5);

  float r = length(vLocalPos.xz);
  float topMask = smoothstep(0.45, 0.9, N.y);
  float sideMask = 1.0 - topMask;

  // Sleek subtle top platter + razor-sharp rim highlight (anti-aliased via fwidth)
  float radialFw = max(fwidth(r), 0.004);
  float outerRim = (1.0 - smoothstep(0.0, radialFw * 2.2, abs(r - 1.545))) * topMask;
  float subtleGrooves = smoothstep(0.96, 1.0, cos(r * 28.0)) * topMask * 0.018;

  vec3 darkTop = mix(DARK_BG, PAPER_BG, 0.056) + diff * 0.022 + rim * 0.055 + subtleGrooves + outerRim * 0.20;
  vec3 paperTop = mix(PAPER_BG, DARK_BG, 0.055) + diff * 0.020 - rim * 0.045 - subtleGrooves - outerRim * 0.18;

  vec3 darkSide = mix(DARK_BG, PAPER_BG, 0.08 + diff * 0.09 + rim * 0.11);
  vec3 paperSide = mix(PAPER_BG, DARK_BG, 0.14 + (1.0 - diff) * 0.08 + rim * 0.04);

  vec3 darkCol = mix(darkSide, darkTop, topMask);
  vec3 paperCol = mix(paperSide, paperTop, topMask);

  gl_FragColor = vec4(mix(darkCol, paperCol, p), 1.0);
}
`,Et=`
attribute float aAccent;
uniform float uPixelRatio;
uniform float uTime;
varying float vAccent;

void main() {
  vAccent = aAccent;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  float sz = mix(1.4, 2.7, aAccent) * uPixelRatio * (4.2 / max(-mvPos.z, 0.8));
  gl_PointSize = clamp(sz, 1.1, 4.8 * uPixelRatio);
  gl_Position = projectionMatrix * mvPos;
}
`,Lt=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;
varying float vAccent;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);
  vec3 baseCol = mix(vec3(0.45, 0.45, 0.48), vec3(0.35, 0.35, 0.37), p);
  vec3 col = mix(baseCol, ACCENT_ORANGE, vAccent);
  float alpha = (1.0 - smoothstep(0.18, 0.5, d)) * mix(0.42, 0.90, vAccent);
  gl_FragColor = vec4(col, alpha);
}
`,_t=`
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Nt=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;
uniform float uOpacity;
uniform float uSide;

varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  if (uOpacity <= 0.01) discard;
  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);
  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(vec3(-0.45, 0.72, 0.55));
  float ndotl = clamp(dot(N, L), 0.0, 1.0);

  vec3 fg = mix(PAPER_BG, DARK_BG, p);
  vec3 bg = mix(DARK_BG, PAPER_BG, p);

  // Crisp high-contrast front face + directional-lit extruded bevels
  vec3 frontCol = mix(fg, bg, 0.03 * (1.0 - ndotl));
  float sideFactor = mix(0.17 + 0.56 * ndotl, 0.14 + 0.50 * ndotl, p);
  vec3 sideCol = mix(bg, fg, sideFactor);

  vec3 col = mix(frontCol, sideCol, uSide);
  gl_FragColor = vec4(col, uOpacity);
}
`,Wt=`
attribute vec3 posA;
attribute vec3 posB;
attribute float lumA;
attribute float lumB;
attribute float accentA;
attribute float accentB;
attribute vec3 aRand;

uniform float uMix;
uniform float uPortrait;
uniform float uTime;
uniform float uEnter;
uniform float uVortexFade;
uniform float uVortexSpin;
uniform float uVortexGather;
uniform float uVortexBurst;
uniform float uMotion;
uniform float uPixelRatio;
uniform vec3 uMouse;
uniform vec3 uMouseVel;
uniform float uMouseActive;
uniform vec3 uPulse;
uniform float uPulseAge;

varying float vLum;
varying float vAccent;
varying float vVortexFade;
varying float vSwirlShape;
varying float vIsRibbon;
varying float vPulse;
varying float vCursorGlow;

vec3 flow(vec3 p, float t) {
  float x = sin(p.y * 2.3 + t * 0.90) * cos(p.z * 1.9 - t * 0.70);
  float y = sin(p.z * 2.1 - t * 0.80) * cos(p.x * 2.5 + t * 0.60);
  float z = sin(p.x * 2.0 + t * 0.75) * cos(p.y * 2.2 - t * 0.85);
  return vec3(x, y, z);
}

// (2, 5) torus-knot swirling orbital ribbon + outer stippled particle halo
vec3 swirlPos(vec3 rnd, float spin, float squeeze) {
  vec3 center = vec3(0.0, 1.06, 0.0);
  vec3 q;
  if (rnd.z > 0.86) {
    // 14% spherical/circular stippled halo shell
    float u = rnd.x * 2.0 - 1.0;
    float theta = rnd.y * 6.2831853 + spin * 0.18;
    float r = (0.74 + 0.16 * fract(rnd.x * 13.37)) * squeeze;
    float s = sqrt(max(0.0, 1.0 - u * u));
    q = vec3(r * s * cos(theta), r * u, r * s * sin(theta));
  } else {
    // 86% (2, 5) torus knot multi-stream luminous ribbon
    float phi = rnd.x * 6.2831853 + spin * 0.34;
    float tube = 0.175 * squeeze;
    float ring = 0.42 * squeeze + tube * cos(5.0 * phi);
    float jAng = rnd.y * 6.2831853;
    float jRad = (0.010 + 0.032 * pow(fract(rnd.z * 17.3), 1.6)) * squeeze;
    q = vec3(
      ring * cos(2.0 * phi) + cos(jAng) * jRad,
      ring * sin(2.0 * phi) + sin(jAng) * jRad,
      tube * sin(5.0 * phi) + (rnd.y - 0.5) * 0.042 * squeeze
    );
  }

  // 3D tumble rotation
  float a = spin * 0.24;
  float b = 0.45 + sin(spin * 0.16) * 0.32;
  float ca = cos(a), sa = sin(a);
  float cb = cos(b), sb = sin(b);
  vec3 r1 = vec3(q.x * ca - q.z * sa, q.y, q.x * sa + q.z * ca);
  vec3 r2 = vec3(r1.x, r1.y * cb - r1.z * sb, r1.y * sb + r1.z * cb);
  return center + r2;
}

void main() {
  // Avalanche staggered morph across particles
  float stagger = aRand.x * 0.42;
  float localMix = smoothstep(stagger, stagger + 0.58, clamp(uMix, 0.0, 1.0));
  float burst = sin(localMix * 3.14159265);

  vec3 p = mix(posA, posB, localMix);

  // Subtle living chest breathing & silky outer-silhouette ambient shimmer
  float chestMask = 1.0 - smoothstep(0.45, 1.02, p.y);
  float breath = sin(uTime * 1.42) * 0.012 * uMotion * chestMask;
  p.xz *= 1.0 + breath;
  p.y += breath * 0.35;

  // Keep facial core crisp while letting outer hair/edges breathe lightly
  float facePin = exp(-pow(length(p.xy - vec2(0.0, 1.36)) / 0.42, 2.0));
  vec3 turb = flow(p * 1.45 + aRand * 2.2, uTime);
  p += turb * ((0.006 + 0.010 * (1.0 - facePin)) * uMotion + 0.32 * burst * uMotion);

  // Phased elemental (2,5) torus-knot & halo vortex -> portrait assembly
  float shaped = 1.0;
  if (uEnter < 0.999) {
    float squeeze = mix(1.06, 0.68, clamp(uVortexGather, 0.0, 1.0));
    vec3 swirl = swirlPos(aRand, uVortexSpin, squeeze);
    float tb = clamp((uVortexBurst - aRand.x * 0.34) / 0.66, 0.0, 1.0);
    shaped = 1.0 - pow(1.0 - tb, 4.0);
    vec3 outward = normalize(swirl - vec3(0.0, 1.06, 0.0) + vec3(0.0001, 0.001, 0.0));
    float overshoot = sin(3.14159265 * tb) * (0.07 + aRand.z * 0.16);
    p = mix(swirl, p, shaped) + outward * overshoot;
  }

  // Fluid cursor interaction: velocity silk wake + tangential swirl + gentle Z ripple (no ugly hole)
  float cursorGlow = 0.0;
  if (uMouseActive > 0.001) {
    vec3 toPt = p - uMouse;
    float dist = length(toPt);
    float mFalloff = smoothstep(0.62, 0.0, dist) * uMouseActive;
    vec3 dir = normalize(toPt + vec3(0.0001, 0.0002, 0.0001));
    vec3 tangent = normalize(cross(vec3(0.0, 0.0, 1.0), dir) + vec3(0.0001, 0.0001, 0.0));
    float wave = cos(dist * 12.0 - uTime * 4.8) * 0.026 * mFalloff;
    float swirlDir = mix(-1.0, 1.0, step(0.5, aRand.y));
    p += dir * (mFalloff * 0.068)
       + tangent * (mFalloff * 0.052 * swirlDir * sin(uTime * 1.8 + aRand.x * 6.283))
       + uMouseVel * (mFalloff * 0.085)
       + vec3(0.0, 0.0, wave + mFalloff * 0.045);
    cursorGlow = mFalloff;
  }

  // Click shockwave ripple
  float ring = 0.0;
  if (uPulseAge > 0.001 && uPulseAge < 2.6) {
    vec3 fromPulse = p - uPulse;
    float pDist = length(fromPulse);
    float waveRadius = uPulseAge * 2.65;
    ring = exp(-pow((pDist - waveRadius) * 4.2, 2.0)) * exp(-uPulseAge * 1.7);
    p += normalize(fromPulse + vec3(0.0001, 0.025, 0.0001)) * ring * 0.16;
  }

  vLum = mix(lumA, lumB, localMix);
  vAccent = mix(accentA, accentB, localMix);
  vVortexFade = uVortexFade;
  vSwirlShape = shaped;
  vIsRibbon = 1.0 - step(0.86, aRand.z);
  vPulse = ring;
  vCursorGlow = cursorGlow;

  vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
  // Calibrated ultra-crisp stipple point sizing for 120,000 points
  float baseSize = mix(0.95, 2.35, pow(vLum, 1.06)) * (1.0 + uPortrait * 0.16) + vAccent * 0.85 + ring * 1.35 + cursorGlow * 0.75 + burst * 0.42;
  float vortexScale = mix(mix(0.78, 1.02, vIsRibbon), 1.0, shaped);
  gl_PointSize = clamp(
    baseSize * vortexScale * uPixelRatio * (3.85 / max(-mvPos.z, 0.65)),
    0.95 * uPixelRatio,
    4.9 * uPixelRatio
  );
  gl_Position = projectionMatrix * mvPos;
}
`,Vt=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;

varying float vLum;
varying float vAccent;
varying float vVortexFade;
varying float vSwirlShape;
varying float vIsRibbon;
varying float vPulse;
varying float vCursorGlow;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);

  // Faithful photographic tonal curve (no harsh mid-shadow crushing) + luminous loading vortex
  float lumC = mix(vLum, smoothstep(0.04, 0.96, vLum), 0.35);
  float vortexLum = mix(0.55, 0.98, vIsRibbon);
  float effectiveLum = mix(vortexLum, lumC, vSwirlShape);

  // Dark stage: natural photographic highlights & smooth greyscale stippling; Paper stage: crisp ink
  vec3 darkCol = mix(vec3(0.16, 0.16, 0.18), vec3(0.98, 0.98, 0.96), effectiveLum);
  vec3 paperCol = mix(vec3(0.68, 0.68, 0.66), vec3(0.045, 0.045, 0.052), effectiveLum);
  vec3 baseCol = mix(darkCol, paperCol, p);

  float accentMix = clamp(vAccent + vPulse * 0.85 + vCursorGlow * 0.28, 0.0, 1.0) * vSwirlShape;
  vec3 finalCol = mix(baseCol, ACCENT_ORANGE, accentMix);

  float softEdge = 1.0 - smoothstep(0.17, 0.5, d);
  float lumAlpha = mix(0.26, 0.98, max(pow(effectiveLum, 0.80), accentMix));
  float alpha = softEdge * lumAlpha * vVortexFade;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(finalCol, alpha);
}
`,Ot=`
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec2 vUv;
varying vec3 vLocalNormal;

void main() {
  vUv = uv;
  vLocalNormal = normalize(normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Yt=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;
uniform float uHover;
uniform sampler2D uLabelTex;
uniform float uHasLabel;

varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec2 vUv;
varying vec3 vLocalNormal;

void main() {
  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(vec3(0.4, 0.85, 0.6));

  float diff = max(dot(N, L), 0.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4);

  // Dual-polarity ceramic/carbon package: crisp ceramic ivory on dark, matte carbon on paper
  vec3 darkBody = vec3(0.84, 0.84, 0.825) + diff * 0.11 + rim * 0.05;
  vec3 paperBody = vec3(0.11, 0.11, 0.125) + diff * 0.08 + rim * 0.14;
  vec3 col = mix(darkBody, paperBody, p);

  // Top face etched label texture (keeps #ff730f pin-1 dot crisp in both polarities)
  float isTop = smoothstep(0.65, 0.95, vLocalNormal.y);
  if (uHasLabel > 0.5 && isTop > 0.01) {
    vec4 tex = texture2D(uLabelTex, vUv);
    float isOrangeDot = smoothstep(0.12, 0.35, tex.r - tex.b);
    vec3 inkCol = mix(vec3(0.06, 0.06, 0.07), vec3(0.96, 0.96, 0.94), p);
    inkCol = mix(inkCol, ACCENT_ORANGE, uHover * 0.72);
    vec3 labelCol = mix(inkCol, ACCENT_ORANGE, isOrangeDot);
    col = mix(col, labelCol, tex.a * isTop * 0.95);
  }

  // Hover #ff730f rim highlight
  col = mix(col, ACCENT_ORANGE, rim * uHover * 0.75);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`,Ht=`
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,qt=`
precision highp float;
${O}

uniform vec2 uScreen;
uniform float uPolA;
uniform float uPolB;
uniform float uProgress;
uniform float uCell;
uniform float uHover;

varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  float p = paperAt(gl_FragCoord.xy, uScreen, uPolA, uPolB, uProgress, uCell);
  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(vec3(0.45, 0.85, 0.55));
  float diff = max(dot(N, L), 0.0);

  vec3 metalDark = vec3(0.44, 0.45, 0.48) + diff * 0.24;
  vec3 metalPaper = vec3(0.62, 0.63, 0.66) + diff * 0.24;
  vec3 col = mix(metalDark, metalPaper, p);
  col = mix(col, ACCENT_ORANGE, uHover * 0.85);

  gl_FragColor = vec4(col, 1.0);
}
`;function Xt(t=.3,e=.19,o=.042,n=.025){const c=t*.5,h=e*.5,s=new ft;s.moveTo(-c+n,-h),s.lineTo(c-n,-h),s.quadraticCurveTo(c,-h,c,-h+n),s.lineTo(c,h-n),s.quadraticCurveTo(c,h,c-n,h),s.lineTo(-c+n,h),s.quadraticCurveTo(-c,h,-c,h-n),s.lineTo(-c,-h+n),s.quadraticCurveTo(-c,-h,-c+n,-h);const l=new nt(s,{depth:o,bevelEnabled:!0,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:4});l.rotateX(-Math.PI/2),l.translate(0,-o*.5,0);const a=l.getAttribute("position"),m=l.getAttribute("uv"),i=t+.016,r=e+.016;for(let p=0;p<a.count;p++){const x=a.getX(p),u=a.getZ(p);m.setXY(p,x/i+.5,.5-u/r)}return m.needsUpdate=!0,l.computeBoundingSphere(),l}function jt(t=.3,e=.19){const o=[],c=e*.72;for(let s=0;s<4;s++){const l=-c*.5+s/3*c;for(const a of[-1,1]){const m=new $(.026,.01,.018);m.translate(a*(t*.5+.013),-.002,l),o.push(m);const i=new $(.011,.02,.018);i.translate(a*(t*.5+.024),-.01,l),o.push(i);const r=new $(.024,.009,.019);r.translate(a*(t*.5+.034),-.018,l),o.push(r)}}const h=ut(o,!1);for(const s of o)s.dispose();return h??new $(.05,.01,.02)}function Ut(t){const e=document.createElement("canvas");e.width=512,e.height=330;const o=e.getContext("2d");if(o){o.clearRect(0,0,e.width,e.height),o.strokeStyle="rgba(255, 255, 255, 0.48)",o.lineWidth=4,o.strokeRect(20,20,e.width-40,e.height-40),o.fillStyle="rgba(255, 255, 255, 0.55)",o.fillRect(16,16,16,4),o.fillRect(16,16,4,16),o.fillStyle="rgba(255, 115, 15, 1.0)",o.beginPath(),o.arc(50,50,10,0,Math.PI*2),o.fill();const c=t.toUpperCase(),h=c.length>12?42:c.length>8?50:58;o.font=`700 ${h}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`,o.textAlign="center",o.textBaseline="middle",o.fillStyle="#ffffff",o.fillText(c,e.width/2,e.height/2+4,e.width-68)}const n=new xt(e);return n.anisotropy=4,n.needsUpdate=!0,n}class Zt{group=new J;sharedBodyGeo;sharedPinsGeo;paperRefs;chips=[];raycaster=new pt;hitMeshes=[];hoveredChip=null;draggedChip=null;dragPlane=new mt;dragLastWorld=new L;dragStartClient={x:0,y:0};dragMovedPx=0;onHover;onPress;onClick;constructor(e,o){this.paperRefs=e,this.onHover=o.onHover,this.onPress=o.onPress,this.onClick=o.onClick,this.sharedBodyGeo=Xt(),this.sharedPinsGeo=jt()}setChips(e){if(this.clearChips(),!e||e.length===0)return;const o=e.length;for(let n=0;n<o;n++){const c=e[n],h=n%2===0?-1:1,s=Math.floor(n/2),l=h*(.98+s*.12)+(h>0?.04:-.04),a=1.09+s*.04,m=h<0?.62+s*.37:.72+s*.39,i=Ut(c.label),r=new V({vertexShader:Ot,fragmentShader:Yt,uniforms:{uScreen:this.paperRefs.uScreen,uPolA:this.paperRefs.uPolA,uPolB:this.paperRefs.uPolB,uProgress:this.paperRefs.uProgress,uCell:this.paperRefs.uCell,uHover:{value:0},uLabelTex:{value:i},uHasLabel:{value:1}}}),p=new V({vertexShader:Ht,fragmentShader:qt,uniforms:{uScreen:this.paperRefs.uScreen,uPolA:this.paperRefs.uPolA,uPolB:this.paperRefs.uPolB,uProgress:this.paperRefs.uProgress,uCell:this.paperRefs.uCell,uHover:{value:0}}}),x=new J,u=new tt(this.sharedBodyGeo,r),d=new tt(this.sharedPinsGeo,p);x.add(u,d);const P={spec:c,group:x,bodyMesh:u,pinsMesh:d,bodyMat:r,pinsMat:p,labelTex:i,anchorAngle:l,anchorRadius:a,anchorY:m,phase:n*1.47,baseTiltX:.46+n%2*.14,baseTiltZ:-h*.16,offset:new L,velocity:new L,hoverAmount:0};u.userData.chipInstance=P,d.userData.chipInstance=P,this.chips.push(P),this.hitMeshes.push(u,d),this.group.add(x)}}clearChips(){this.hoveredChip&&(this.hoveredChip=null,this.onHover(null)),this.draggedChip=null;for(const e of this.chips)this.group.remove(e.group),e.bodyMat.dispose(),e.pinsMat.dispose(),e.labelTex.dispose();this.chips=[],this.hitMeshes=[]}pickChip(e,o){if(this.hitMeshes.length===0)return null;this.raycaster.setFromCamera(e,o);const n=this.raycaster.intersectObjects(this.hitMeshes,!1);return n.length===0?null:n[0].object.userData.chipInstance??null}handlePointerDown(e,o,n,c){const h=this.pickChip(e,c);if(!h)return!1;this.draggedChip=h,this.dragStartClient={x:o,y:n},this.dragMovedPx=0,h.velocity.set(0,0,0);const s=new L;h.group.getWorldPosition(s);const l=new L;return c.getWorldDirection(l),this.dragPlane.setFromNormalAndCoplanarPoint(l.negate(),s),this.raycaster.setFromCamera(e,c),this.raycaster.ray.intersectPlane(this.dragPlane,this.dragLastWorld),this.onPress(!0,o,n),!0}handlePointerMove(e,o,n,c,h){if(this.draggedChip){this.dragMovedPx=Math.max(this.dragMovedPx,Math.hypot(o-this.dragStartClient.x,n-this.dragStartClient.y)),this.raycaster.setFromCamera(e,c);const l=new L;if(this.raycaster.ray.intersectPlane(this.dragPlane,l)){const a=l.clone().sub(this.dragLastWorld);this.draggedChip.offset.add(a);const m=Math.max(h,.008);this.draggedChip.velocity.copy(a).divideScalar(m).clampLength(0,8.5),this.dragLastWorld.copy(l)}this.onHover({chip:this.draggedChip.spec,screenX:o,screenY:n});return}const s=this.pickChip(e,c);this.hoveredChip=s,s?this.onHover({chip:s.spec,screenX:o,screenY:n}):this.onHover(null)}handlePointerUp(e,o){if(!this.draggedChip)return!1;const n=this.draggedChip,c=this.dragMovedPx<7;return this.draggedChip=null,this.onPress(!1,e,o),c&&this.onClick(n.spec),!0}update(e,o,n,c=1,h=!1){const s=Math.min(o,.05),l=h?.84:1;for(const a of this.chips){const m=this.hoveredChip===a||this.draggedChip===a?1:0;if(a.hoverAmount+=(m-a.hoverAmount)*Math.min(1,s*12),a.bodyMat.uniforms.uHover.value=a.hoverAmount,a.pinsMat.uniforms.uHover.value=a.hoverAmount,this.draggedChip!==a){const v=-15*a.offset.x-5.2*a.velocity.x,g=-15*a.offset.y-5.2*a.velocity.y,y=-15*a.offset.z-5.2*a.velocity.z;a.velocity.x+=v*s,a.velocity.y+=g*s,a.velocity.z+=y*s,a.offset.addScaledVector(a.velocity,s)}const i=Math.sin(e*.45+a.phase)*.07*n,r=Math.sin(e*1.15+a.phase*1.3)*.05*n,p=a.anchorAngle+i,x=Math.sin(p)*a.anchorRadius*l,u=Math.cos(p)*a.anchorRadius*.66+.14,d=a.anchorY+r;a.group.position.set(x+a.offset.x,d+a.offset.y,u+a.offset.z),a.group.rotation.set(a.baseTiltX+Math.sin(e*.8+a.phase)*.06*n,-p*.42+a.offset.x*.4,a.baseTiltZ+Math.cos(e*.7+a.phase)*.05*n);const M=(h?.92:1)*(1+a.hoverAmount*.1)*c;a.group.scale.setScalar(Math.max(.001,M))}}dispose(){this.clearChips(),this.sharedBodyGeo.dispose(),this.sharedPinsGeo.dispose()}}class Kt extends Mt{constructor(e){super(e)}load(e,o,n,c){const h=this,s=new Pt(this.manager);s.setPath(this.path),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(l){const a=h.parse(JSON.parse(l));o&&o(a)},n,c)}parse(e){return new $t(e)}}class $t{constructor(e){this.isFont=!0,this.type="Font",this.data=e}generateShapes(e,o=100){const n=[],c=Qt(e,o,this.data);for(let h=0,s=c.length;h<s;h++)n.push(...c[h].toShapes());return n}}function Qt(t,e,o){const n=Array.from(t),c=e/o.resolution,h=(o.boundingBox.yMax-o.boundingBox.yMin+o.underlineThickness)*c,s=[];let l=0,a=0;for(let m=0;m<n.length;m++){const i=n[m];if(i===`
`)l=0,a-=h;else{const r=Jt(i,c,l,a,o);l+=r.offsetX,s.push(r.path)}}return s}function Jt(t,e,o,n,c){const h=c.glyphs[t]||c.glyphs["?"];if(!h){console.error('THREE.Font: character "'+t+'" does not exists in font family '+c.familyName+".");return}const s=new yt;let l,a,m,i,r,p,x,u;if(h.o){const d=h._cachedOutline||(h._cachedOutline=h.o.split(" "));for(let P=0,M=d.length;P<M;)switch(d[P++]){case"m":l=d[P++]*e+o,a=d[P++]*e+n,s.moveTo(l,a);break;case"l":l=d[P++]*e+o,a=d[P++]*e+n,s.lineTo(l,a);break;case"q":m=d[P++]*e+o,i=d[P++]*e+n,r=d[P++]*e+o,p=d[P++]*e+n,s.quadraticCurveTo(r,p,m,i);break;case"b":m=d[P++]*e+o,i=d[P++]*e+n,r=d[P++]*e+o,p=d[P++]*e+n,x=d[P++]*e+o,u=d[P++]*e+n,s.bezierCurveTo(r,p,x,u,m,i);break}}return{offsetX:h.ha*e,path:s}}const ot={depth:.38,bevelEnabled:!0,bevelThickness:.024,bevelSize:.018,bevelSegments:3,curveSegments:6},U=1;function lt(t,e,o,n){const c=new ft;c.moveTo(t,e),c.lineTo(t+o,e),c.lineTo(t+o,e+o),c.lineTo(t,e+o),c.closePath();const h=t+n,s=e+n,l=o-n*2;{const a=new St;a.moveTo(h,s),a.lineTo(h,s+l),a.lineTo(h+l,s+l),a.lineTo(h+l,s),a.closePath(),c.holes.push(a)}return c}function te(t){const e=t*.48,o=t*.056,n=t*.08,c=lt(t*.25,n+t*.25,e,o),h=lt(.02,n,e,o),s={...ot,depth:.32,bevelThickness:.01,bevelSize:.006,bevelSegments:2},l={...ot,depth:.38,bevelThickness:.01,bevelSize:.006,bevelSegments:2},a=new nt(c,s),m=new nt(h,l),i=ut([a,m],!0);return a.dispose(),m.dispose(),{geometry:i??new $(e,e,ot.depth),advance:t*.82}}async function ee(){try{return await new Kt().loadAsync("/fonts/archivo-title.json")}catch{return null}}function ht(t,e){let o=(2166136261^e)>>>0;for(let n=0;n<t.length;n++)o^=t.charCodeAt(n),o=Math.imul(o,16777619);return(o>>>0)%1e4/1e4}function oe(t,e,o=1.34){const n=e.toUpperCase();if(!t){const g=Array.from(n).filter(A=>A!==" "),y=Math.min(Math.PI*.72,g.length*.14),S=g.map((A,w)=>{const b=new $(.11,.18,.06),C=g.length>1?w/(g.length-1)-.5:0;return{char:A,geometry:b,angle:C*y,radius:o,height:.18,pivotY:.09,seed:ht(n,w)}});return{text:n,letters:S}}const c=t.data,h=c.resolution??1e3,s=c.glyphs??{},l=U/h,a=U*.068,m=ot.bevelSize??.018,i=[];let r=0;for(const g of n){if(g===" "){const w=s[" "],b=w?.ha?w.ha*l:U*.24;r+=b+a;continue}if(g==="⧉"){const{geometry:w,advance:b}=te(U);w.computeBoundingBox();const C=w.boundingBox,z=(C.min.x+C.max.x)*.5,B=(C.min.z+C.max.z)*.5,G=C.min.y+m<0?-(C.min.y+m):0,T=m+G;i.push({char:g,geo:w,centerX:r+z,centerZ:B,baseY:-T,height:C.max.y+T}),r+=b+a;continue}const y=s[g]??s[g==="—"?"-":g];if(!y||!y.o){r+=U*.34;continue}const S=t.generateShapes(g,U),A=y.ha?y.ha*l:U*.55;if(S.length>0){const w=new nt(S,ot);w.computeBoundingBox();const b=w.boundingBox,C=(b.min.x+b.max.x)*.5,z=(b.min.z+b.max.z)*.5,B=b.min.y+m<0?-(b.min.y+m):0,G=m+B;i.push({char:g,geo:w,centerX:r+C,centerZ:z,baseY:-G,height:b.max.y+G})}r+=A+a}if(i.length===0)return{text:n,letters:[]};const p=Math.max(.01,r-a),x=p*.5,u=Math.PI*.6,d=.265,P=o*u/p,M=Math.min(d,P),f=Math.min(.22,M*.86),v=i.map((g,y)=>{g.geo.computeBoundingBox();const S=g.geo.boundingBox,A=(S.min.x+S.max.x)*.5,w=-g.baseY,b=(S.min.y+w+(S.max.y+w))*.5;g.geo.translate(-A,w-b,-g.centerZ),g.geo.scale(M,M,f),g.geo.computeBoundingBox(),g.geo.computeBoundingSphere();const C=g.geo.boundingBox,z=Math.max(.02,C.max.y-C.min.y),B=Math.max(.01,b*M),T=(g.centerX-x)*M/o;return{char:g.char,geometry:g.geo,angle:T,radius:o,height:z,pivotY:B,seed:ht(n,y)}});return{text:n,letters:v}}const F=12e4,rt=[.44,.76,.48];function vt(t){let e=t>>>0;return()=>{e=e+1831565813>>>0;let o=Math.imul(e^e>>>15,1|e);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296}}function _(t,e,o,n,c,h){let s=t,l=e,a=o;if(n!==0){const m=Math.cos(n),i=Math.sin(n),r=l*m-a*i,p=l*i+a*m;l=r,a=p}if(c!==0){const m=Math.cos(c),i=Math.sin(c),r=s*m+a*i,p=-s*i+a*m;s=r,a=p}if(h!==0){const m=Math.cos(h),i=Math.sin(h),r=s*m-l*i,p=s*i+l*m;s=r,l=p}return[s,l,a]}function Q(t,e,o,n){const c=Math.hypot(t,e,o)||1,h=t/c*rt[0]+e/c*rt[1]+o/c*rt[2],s=.56+.44*Math.max(0,h*.5+.5);return n*s}class q{positions=new Float32Array(F*3);lum=new Float32Array(F);accent=new Float32Array(F);index=0;rand;constructor(e){this.rand=vt(e)}get remaining(){return F-this.index}add(e,o,n,c,h=0){if(this.index>=F)return;const s=this.index*3;this.positions[s]=e,this.positions[s+1]=o,this.positions[s+2]=n,this.lum[this.index]=Math.max(.04,Math.min(1,c)),this.accent[this.index]=Math.max(0,Math.min(1,h)),this.index++}addSegment(e,o,n,c,h,s,l,a,m,i=0){if(!(l<=0))for(let r=0;r<l&&this.index<F;r++){const p=(r+this.rand())/l,x=this.rand()*Math.PI*2,u=a*Math.sqrt(this.rand()),d=e+(c-e)*p+Math.cos(x)*u,P=o+(h-o)*p+(this.rand()-.5)*a*1.4,M=n+(s-n)*p+Math.sin(x)*u;this.add(d,P,M,m*(.9+.1*this.rand()),i)}}addArc(e,o,n,c,h,s,l,a,m,i,r=0,p=0,x=0,u=0){if(!(a<=0))for(let d=0;d<a&&this.index<F;d++){const P=(d+this.rand())/a,M=s+(l-s)*P,f=m*(this.rand()-.5)*2,v=m*(this.rand()-.5)*2,g=(c+f)*Math.cos(M),y=(h+f)*Math.sin(M),[S,A,w]=_(g,v,y,p,x,u);this.add(e+S,o+A,n+w,i*(.9+.1*this.rand()),r)}}addSphere(e,o,n,c,h,s,l=0,a=.88){if(h<=0)return;const m=Math.PI*(3-Math.sqrt(5));for(let i=0;i<h&&this.index<F;i++){const r=1-(i+this.rand())/h*2,p=(i*m+this.rand()*.4)%(Math.PI*2),x=Math.sqrt(Math.max(0,1-r*r)),u=c*(a+(1-a)*Math.cbrt(this.rand())),d=x*Math.cos(p),P=r,M=x*Math.sin(p);this.add(e+u*d,o+u*P,n+u*M,Q(d,P,M,s),l)}}addFrustum(e,o,n,c,h,s,l,a,m=0,i=!0,r=.006){if(!(l<=0))for(let p=0;p<l&&this.index<F;p++){const x=(p+this.rand())/l,u=this.rand()*Math.PI*2,d=c+(h-c)*x,P=i?d+(this.rand()-.5)*r:d*Math.sqrt(this.rand()),M=Math.cos(u),f=Math.sin(u);this.add(e+M*P,o+x*s,n+f*P,Q(M,.25,f,a),m)}}addDisk(e,o,n,c,h,s,l,a=0,m=!1){if(s<=0)return;const i=c*c,r=h*h;for(let p=0;p<s&&this.index<F;p++){const x=(p+this.rand())/s*Math.PI*2*13,u=this.rand(),d=Math.sqrt(i+(r-i)*u),P=m&&u>.85?1.15:1;this.add(e+Math.cos(x)*d,o+(this.rand()-.5)*.004,n+Math.sin(x)*d,l*P,a)}}addTorus(e,o,n,c,h,s,l,a=0,m=0,i=0,r=0){if(!(s<=0))for(let p=0;p<s&&this.index<F;p++){const x=(p+this.rand())/s*Math.PI*2,u=this.rand()*Math.PI*2,d=Math.cos(u),P=Math.sin(u),M=Math.cos(x),f=Math.sin(x),v=c+h*d,[g,y,S]=_(v*M,h*P,v*f,m,i,r),[A,w,b]=_(d*M,P,d*f,m,i,r);this.add(e+g,o+y,n+S,Q(A,w,b,l),a)}}addBox(e,o,n,c,h,s,l,a,m,i,r=0,p=0,x=0,u=0,d=0,P=.0045){const M=c*.5,f=h*.5,v=s*.5,g=[[-M,-f,-v],[M,-f,-v],[M,f,-v],[-M,f,-v],[-M,-f,v],[M,-f,v],[M,f,v],[-M,f,v]],y=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];if(l>0){const S=Math.max(1,Math.floor(l/y.length));for(const[A,w]of y){const b=g[A],C=g[w];for(let z=0;z<S&&this.index<F;z++){const B=(z+this.rand())/S,G=b[0]+(C[0]-b[0])*B+(this.rand()-.5)*P*2,T=b[1]+(C[1]-b[1])*B+(this.rand()-.5)*P*2,R=b[2]+(C[2]-b[2])*B+(this.rand()-.5)*P*2,[I,E,k]=_(G,T,R,x,u,d);this.add(e+I,o+E,n+k,m,r)}}}if(a>0)for(let S=0;S<a&&this.index<F;S++){const A=S%6,w=(this.rand()*2-1)*M,b=(this.rand()*2-1)*f,C=(this.rand()*2-1)*v;let z=0,B=0,G=0,T=0,R=0,I=0;A===0?(z=w,B=b,G=v,I=1):A===1?(z=w,B=b,G=-v,I=-1):A===2?(z=M,B=b,G=C,T=1):A===3?(z=-M,B=b,G=C,T=-1):A===4?(z=w,B=f,G=C,R=1):(z=w,B=-f,G=C,R=-1);const[E,k,D]=_(z,B,G,x,u,d),[N,W,K]=_(T,R,I,x,u,d);this.add(e+E,o+k,n+D,Q(N,W,K,i),p)}}finalize(){for(;this.index<F;){const e=Math.floor(this.rand()*Math.max(1,this.index)),o=e*3;this.add(this.positions[o]+(this.rand()-.5)*.003,Math.max(.01,this.positions[o+1]+(this.rand()-.5)*.003),this.positions[o+2]+(this.rand()-.5)*.003,this.lum[e],this.accent[e])}return{positions:this.positions,lum:this.lum,accent:this.accent}}}function se(){const t=new q(100);t.addSphere(0,1.48,.04,.34,46e3,.92,0,.72),t.addFrustum(0,1,-.02,.16,.125,.24,12e3,.74,0,!0,.008);for(let e=0;e<62e3;e++){const o=t.rand(),n=t.rand()*Math.PI*2,c=.94-.62*Math.pow(o,1.45),h=.34-.18*Math.pow(o,1.4),s=.84+.16*t.rand(),l=Math.cos(n)*c*s,a=Math.sin(n)*h*s,m=Math.cos(Math.min(1,Math.abs(l)/.96)*Math.PI*.5)*.12,i=.01+o*(.9+m),r=Math.sin(i*42)>.1?.92:.28,p=Q(Math.cos(n),.35,Math.sin(n),r);t.add(l,Math.max(.01,Math.min(2.05,i)),a,p,0)}return t.finalize()}async function ne(){try{const t=await fetch("/models/portrait-dots.json");if(!t.ok)throw new Error(`HTTP ${t.status}`);const e=await t.json();if(!e||!Array.isArray(e.positions)||!Array.isArray(e.lum)||e.count<=0)throw new Error("Invalid portrait-dots.json payload");const o=new Float32Array(F*3),n=new Float32Array(F),c=new Float32Array(F),h=Math.min(e.count,Math.floor(e.positions.length/3),e.lum.length),s=vt(42);for(let l=0;l<F;l++){const a=l<h?l:Math.floor(s()*h),m=a*3,i=l*3,r=l<h?0:(s()-.5)*.003;o[i]=Math.max(-1.25,Math.min(1.25,e.positions[m]+r)),o[i+1]=Math.max(.005,Math.min(2.15,e.positions[m+1]+r)),o[i+2]=Math.max(-1.25,Math.min(1.25,e.positions[m+2]+r)),n[l]=Math.max(.04,Math.min(1,e.lum[a])),c[l]=0}return{positions:o,lum:n,accent:c}}catch{return se()}}function ae(){const t=new q(101);t.addDisk(.04,.012,.08,0,.92,4600,.34,0,!0),t.addTorus(.04,.016,.08,.92,.011,2200,.88,0),t.addTorus(.04,.016,.08,.6,.006,1200,.62,0);for(let u=0;u<12;u++){const d=u/12*Math.PI*2;t.addSegment(.04+Math.cos(d)*.82,.017,.08+Math.sin(d)*.82,.04+Math.cos(d)*.91,.017,.08+Math.sin(d)*.91,50,.003,.92,u%3===0?.85:0)}const e=-.38,o=.04;t.addDisk(e,.018,o,0,.43,2600,.68,0,!0),t.addTorus(e,.036,o,.43,.02,2200,.92,0),t.addFrustum(e,.055,o,.435,.115,.785,13400,.74,0,!0,.006);for(const u of[.35,-.45,2.55])t.addSegment(e+Math.cos(u)*.43,.06,o+Math.sin(u)*.43,e+Math.cos(u)*.115,.84,o+Math.sin(u)*.115,600,.004,.96,0);for(let u=0;u<5;u++){const d=.16+u*.14,P=.055+d*.785,M=.435+(.115-.435)*d+.005,f=u%2===0?.46:.28;t.addArc(e,P,o,M,M,Math.PI*.5-f,Math.PI*.5+f,440,.003,.96,0)}t.addFrustum(e,.84,o,.115,.115,.39,4200,.88,0,!0,.005),t.addTorus(e,1.23,o,.134,.022,2e3,.98,0),t.addFrustum(e,.032,o,.39,.265,.41,6400,.9,.94,!1,.01);for(let u=0;u<2200;u++){const d=Math.sqrt(t.rand()),P=t.rand()*Math.PI*2,M=d*.265,f=Math.pow(d,3)*.028;t.add(e+Math.cos(P)*M,.44+f,o+Math.sin(P)*M,d>.88?1:.88,1)}t.addTorus(e,.468,o,.265,.007,1200,1,1);for(let u=0;u<22;u++){const d=u/21,P=u*1.45,M=(.14-d*.095)*(.5+.5*t.rand());t.addSphere(e+Math.cos(P)*M,.16+d*1.02,o+Math.sin(P)*M,.016+u%3*.005,80,1,1,.75)}const n=.46,c=.14;t.addTorus(n,.018,c,.27,.011,1500,.86,0),t.addTorus(n,.185,c,.22,.01,1300,.9,0);for(let u=0;u<3;u++){const d=u/3*Math.PI*2+.4;t.addSegment(n+Math.cos(d)*.27,.018,c+Math.sin(d)*.27,n+Math.cos(d)*.22,.185,c+Math.sin(d)*.22,400,.006,.88,0)}t.addSphere(n,.47,c,.34,12600,.82,0,.95),t.addTorus(n,.47,c,.34,.005,1100,.92,0,Math.PI*.5,.4,0),t.addTorus(n,.47,c,.34,.005,1100,.92,0,Math.PI*.5,-.8,0),t.addTorus(n,.785,c,.12,.014,1100,.92,0),t.addFrustum(n,.785,c,.105,.105,.38,4e3,.88,0,!0,.005),t.addTorus(n,1.165,c,.125,.02,1600,.96,0);for(let u=0;u<6600;u++){const d=-t.rand(),P=t.rand()*Math.PI*2,M=Math.sqrt(Math.max(0,1-d*d)),f=.295*Math.cbrt(t.rand());t.add(n+f*M*Math.cos(P),.47+f*d,c+f*M*Math.sin(P),.94,.94)}t.addDisk(n,.47,c,0,.3,1700,1,1,!0),t.addTorus(n,.475,c,.3,.007,1e3,1,1);const h=1.56,s=-.04,l=.28,a=-.14,m=.46,i=.78,r=[],p=[];for(let u=0;u<6;u++){const d=u/6*Math.PI*2,[P,M,f]=_(Math.cos(d)*m,0,Math.sin(d)*m,l,0,a);r.push([P,h+M,s+f,u%2===0]);const[v,g,y]=_(Math.cos(d)*i,0,Math.sin(d)*i,l,0,a);p.push([v,h+g,s+y])}const x=[0,h+.38,s];t.addTorus(0,h,s,.26,.011,3e3,1,1,l,0,a);for(let u=0;u<6;u++){const[d,P,M,f]=r[u],[v,g,y]=p[u];t.addSphere(d,P,M,f?.072:.062,1150,.96,f?.96:0,.72),t.addSphere(v,g,y,.044,620,.88,0,.75);const S=(u+1)%6,[A,w,b]=r[S];if(u%2===0){const C=(d+A)*.5,z=(M+b)*.5,B=Math.hypot(C,z-s)||1,G=C/B*.032,T=(z-s)/B*.032;t.addSegment(d+G,P,M+T,A+G,w,b+T,950,.008,.96,.9),t.addSegment(d-G,P,M-T,A-G,w,b-T,950,.008,.94,.2)}else t.addSegment(d,P,M,A,w,b,1300,.01,.9,0);t.addSegment(d,P,M,v,g,y,900,.008,.84,0),t.addSegment(d,P,M,x[0],x[1],x[2],660,.006,.78,u%2===0?.7:0)}return t.addSphere(x[0],x[1],x[2],.08,2600,1,1,.72),t.finalize()}function ie(){const t=new q(202),e=-.36,o=.28,n=(l,a,m=0)=>{const[i,r,p]=_(l,m,a,e,0,0);return[i,o+r,p]},c=[[-.94,-.64],[.94,-.64],[-.94,.64],[.94,.64]];for(const[l,a]of c){const[m,i,r]=n(l,a,-.02);t.addSegment(m,.012,r,m,i,r,700,.008,.86,0),t.addTorus(m,.016,r,.045,.007,400,.9,.75)}for(const[l,a,m,i,r]of[[1.92,1.32,3e3,.96,0],[1.82,1.22,2e3,.74,0]]){const p=l*.5,x=a*.5,u=Math.floor(m/4),d=n(-p,-x),P=n(p,-x),M=n(p,x),f=n(-p,x);t.addSegment(d[0],d[1],d[2],P[0],P[1],P[2],u,.005,i,r),t.addSegment(P[0],P[1],P[2],M[0],M[1],M[2],u,.005,i,r),t.addSegment(M[0],M[1],M[2],f[0],f[1],f[2],u,.005,i,r),t.addSegment(f[0],f[1],f[2],d[0],d[1],d[2],u,.005,i,r)}for(let l=-7;l<=7;l++){const a=l/7*.91,m=n(a,-.61),i=n(a,.61);t.addSegment(m[0],m[1],m[2],i[0],i[1],i[2],600,.003,l%3===0?.74:.44,0)}for(let l=-5;l<=5;l++){const a=l/5*.61,m=n(-.91,a),i=n(.91,a);t.addSegment(m[0],m[1],m[2],i[0],i[1],i[2],800,.003,l===0?.82:.48,0)}const h=[];for(let l=0;l<1e4;l++){const a=l/1e4,m=-.74+a*1.48,i=a*Math.PI*5.2,r=Math.sin(i*.5)*.14,p=-.1+Math.sin(i)*.19+Math.cos(i*2.15)*.075+r*.35,[x,u,d]=n(m,p,.018),P=Math.abs(Math.cos(i))<.18;t.add(x+(t.rand()-.5)*.006,u+(t.rand()-.5)*.004,d,.98,P?.96:.75),l%1660===800&&h.length<6&&h.push([x,u,d])}for(let l=0;l<4800;l++){const a=l/4800,m=-.66+a*1.32,i=.34+Math.sin(a*Math.PI*4)*.09+Math.sin(a*Math.PI*9)*.03,[r,p,x]=n(m,i,.016);t.add(r+(t.rand()-.5)*.005,p,x,.9,.25)}for(const[l,a,m]of h)t.addTorus(l,a+.01,m,.048,.005,400,1,1,e,0,0);const s=[[[-.78,.84,-.34,!1],[-.46,.86,.34,!0],[-.14,.85,-.32,!1],[.14,.85,.32,!1],[.46,.86,-.34,!0],[.78,.84,.34,!1]],[[-.64,1.24,.28,!0],[-.3,1.26,-.36,!1],[0,1.28,.38,!0],[.3,1.26,-.36,!1],[.64,1.24,.28,!0]],[[-.48,1.62,-.24,!0],[-.16,1.64,.3,!1],[.16,1.64,-.3,!1],[.48,1.62,.24,!0]],[[-.28,1.92,.12,!0],[.28,1.92,-.12,!0],[0,2,0,!0]]];for(const l of s)for(const[a,m,i,r]of l)t.addSphere(a,m,i,r?.064:.052,950,.98,r?.96:.1,.72),t.addTorus(a,m,i,r?.095:.078,.005,500,.92,r?.95:.15,.4,0,.3);for(let l=0;l<s.length-1;l++)for(const a of s[l])for(const m of s[l+1]){const i=a[3]&&m[3];t.addSegment(a[0],a[1],a[2],m[0],m[1],m[2],i?600:440,.0045,i?.96:.72,i?.92:.05)}for(let l=0;l<s[0].length;l++){const[a,m,i,r]=s[0][l],[p,x,u]=h[l%h.length];t.addSegment(p,x+.015,u,a,m,i,1800,.004,.88,r?.95:.45)}return t.addTorus(0,1.24,0,.82,.005,4200,.68,.12),t.addTorus(0,1.62,0,.62,.005,3600,.74,.45),t.finalize()}function re(){const t=new q(303),e=.21,o=.245,n=(i,r,p)=>{const[x,u,d]=_(i,r,p,e,0,0);return[x,o+u,d]};t.addBox(0,.032,.04,1.44,.04,.92,2800,2200,.88,.36,0,0),t.addFrustum(0,.052,.02,.38,.28,.12,2200,.74,0,!0);for(const i of[-1,1])t.addBox(i*.54,.21,.02,1,.022,1.14,2100,1e3,.86,.34,0,0,e,0,i*-.06);const c=n(0,-.01,-.56),h=n(0,-.01,.56);t.addSegment(c[0],c[1],c[2],h[0],h[1],h[2],2800,.016,.98,.95);for(let i=0;i<8;i++){const r=-.018+i*.011;for(const p of[-1,1]){const x=n(p*.04,r,.55),u=n(p*.98,r+.03,.55);t.addSegment(x[0],x[1],x[2],u[0],u[1],u[2],275,.003,.78,0)}}const s=18600;for(let i=0;i<s;i++){const r=i%2===0?-1:1,p=t.rand(),x=t.rand()*2-1,u=r*p*1,d=Math.sin(p*Math.PI)*.16-p*.03+.05,P=x*.55,M=p<.07||p>.95||Math.abs(x)>.9,[f,v,g]=n(u,d,P);t.add(f,v,g,M?.84:.24,0)}for(const i of[-1,1])for(let r=0;r<2;r++){const p=r===0?.11:.54,x=r===0?.46:.89;for(let u=0;u<16;u++){const d=-.78+u*.102,P=u===0||u===7;if(i===1&&r===1&&u>=8&&u<=13)continue;const f=P?310:210,v=P?p+(x-p)*.72:u%5===4?p+(x-p)*.62:x;for(let g=0;g<f;g++){const y=(g+t.rand())/f,S=p+(v-p)*y,A=Math.sin(S*Math.PI)*.16-S*.03+.054,[w,b,C]=n(i*S*1,A,d*.55);t.add(w,b,C,P?.98:.9,P?.92:0)}}}for(let i=0;i<3600;i++){const r=.54+t.rand()*.35,p=.08+t.rand()*.58,x=r<.56||r>.87||p<.11||p>.63,u=Math.abs(p-(.37+Math.sin((r-.54)*32)*.16))<.025,d=Math.sin(r*Math.PI)*.16-r*.03+.056,[P,M,f]=n(r*1,d,p*.55);t.add(P,M,f,x||u?.96:.35,u?.95:0)}const l=[.88,1.32,1.76],a=[];for(let i=0;i<l.length;i++){const r=l[i],p=.68-i*.11,x=.44-i*.06,u=.18*i;t.addBox(0,r,0,p*2,.028,x*2,3900,1200,.88,.3,i===2?.85:.25,0,.08,u,0);const d=[],P=6-i;for(let M=0;M<P;M++){const f=M/P*Math.PI*2+i*.55,v=Math.cos(f)*p*.68,g=Math.sin(f)*x*.64,y=(M+i)%2===0;d.push([v,r+.035,g,y]),t.addSphere(v,r+.035,g,.052,760,.98,y?.96:.15,.72),t.addTorus(v,r+.035,g,.078,.004,380,.92,y?.92:.1)}a.push(d)}for(let i=0;i<a.length-1;i++)for(const r of a[i])for(const p of a[i+1]){const x=r[3]&&p[3];t.addSegment(r[0],r[1],r[2],p[0],p[1],p[2],x?420:280,.004,.86,x?.94:.08)}const m=[0,1.98,0];t.addSphere(m[0],m[1],m[2],.068,1300,1,1,.72);for(const i of a[2])t.addSegment(i[0],i[1],i[2],m[0],m[1],m[2],380,.004,.94,.9);for(const[i,r,p]of a[0]){const[x,u,d]=n(i*.65,.08,p*.65);t.addSegment(x,u,d,i,r,p,860,.004,.92,.92)}for(let i=-2;i<=2;i++){const[r,p,x]=n(0,.05,i*.22);t.addSegment(r,p,x,i*.22,.88,i*.14,640,.0035,.94,.96)}return t.finalize()}function ce(){const t=new q(404);t.addTorus(0,.014,.02,.44,.008,2100,.92,.92),t.addTorus(0,.014,.02,.26,.006,1400,.86,.65),t.addSegment(-.44,.014,.02,.44,.014,.02,1100,.004,.9,.85),t.addSegment(0,.014,-.42,0,.014,.46,1100,.004,.9,.85),t.addDisk(0,.012,.02,.05,.42,3900,.42,.25);const e=1.54,o=-.02;t.addBox(0,e,o,.36,.12,.44,3200,2400,.94,.62,0,0),t.addSphere(0,e+.09,o,.08,1100,.92,.1,.72);for(const r of[-1,1])t.addSegment(r*.18,e-.18,o-.2,r*.18,e-.18,o+.2,700,.006,.88,0),t.addSegment(r*.14,e-.05,o-.1,r*.18,e-.18,o-.12,320,.005,.85,0),t.addSegment(r*.14,e-.05,o+.1,r*.18,e-.18,o+.12,320,.005,.85,0);t.addSphere(0,e-.15,o+.05,.078,1600,.98,.92,.75),t.addTorus(0,e-.18,o+.08,.056,.008,850,1,1,Math.PI*.38,0,0);const n=[Math.PI*.25,Math.PI*.75,Math.PI*1.25,Math.PI*1.75];for(let r=0;r<n.length;r++){const p=n[r],x=Math.cos(p)*.64,u=o+Math.sin(p)*.64;t.addSegment(0,e+.01,o,x,e+.08,u,1e3,.012,.9,0),t.addFrustum(x,e+.04,u,.042,.042,.08,800,.94,.85,!0),t.addTorus(x,e+.12,u,.23,.011,1950,.94,.15);const d=p+.35;t.addSegment(x-Math.cos(d)*.2,e+.125,u-Math.sin(d)*.2,x+Math.cos(d)*.2,e+.115,u+Math.sin(d)*.2,500,.007,.98,0),t.addSegment(x-Math.sin(d)*.2,e+.115,u+Math.cos(d)*.2,x+Math.sin(d)*.2,e+.125,u-Math.cos(d)*.2,500,.007,.98,0)}const c=e-.19,h=o+.04;for(let r=0;r<18;r++){const p=r/18*Math.PI*2;t.addSegment(Math.cos(p)*.04,c,h+Math.sin(p)*.04,Math.cos(p)*.43,.02,.02+Math.sin(p)*.43,460,.0035,.96,.96)}for(let r=1;r<=4;r++){const p=r/5;t.addTorus(0,c*(1-p)+.02*p,h*(1-p)+.02*p,.04+p*.39,.004,800,.94,.94)}const s=-.6,l=.08,a=.24;t.addBox(s,.045,l,.68,.07,.56,3400,2100,.92,.52,0,0,0,a,0),t.addBox(s,.52,l,.64,.88,.52,6600,2100,.9,.32,0,0,0,a,0),t.addBox(s,.98,l,.68,.05,.56,2500,1200,.92,.48,0,0,0,a,0),t.addFrustum(s,.085,l,.13,.17,.12,2400,.96,.92,!1),t.addBox(s,.6,l,.28,.38,.018,2700,2100,.96,.45,.1,0,0,a,0);for(let r=0;r<5;r++){const p=.024+r*.02;t.addArc(s,.6,l+.016,p,p*1.35,-Math.PI*.7,Math.PI*.7,340,.003,1,1,Math.PI*.5,a,0)}for(let r=0;r<2;r++){const p=r*Math.PI;for(let x=0;x<4e3;x++){const u=x/4e3,d=u*Math.PI*6+p,P=.05+u*.15+(t.rand()-.5)*.016;t.add(s+Math.cos(d)*P,.2+u*.68+(t.rand()-.5)*.012,l+Math.sin(d)*P,.96,.98)}}const m=.58,i=.12;t.addDisk(m,.015,i,.04,.24,1700,.72,0,!0),t.addTorus(m,.02,i,.24,.01,1300,.9,0),t.addFrustum(m,.02,i,.08,.045,.22,2200,.84,0,!0),t.addTorus(m,.44,i,.26,.068,12e3,.9,0,.76,-.26,-.18);for(let r=-3;r<=3;r++){const p=r*.24+Math.PI*.5,[x,u,d]=_(Math.cos(p)*.26,0,Math.sin(p)*.26,.76,-.26,-.18);t.addSphere(m+x,.44+u,i+d,.015,170,.96,.35)}t.addBox(m-.04,.62,i+.18,.18,.13,.08,2600,1400,.98,.68,.95,.4,.35,-.25,0),t.addTorus(m-.04,.65,i+.22,.045,.008,850,1,1,.35,-.25,0);for(let r=0;r<3;r++){const p=.14+r*.11,x=.12+r*.1;t.addTorus(m-.04,.64+x,i+.2+x*.25,p,.008,2200+r*400,.98,1,.55,-.25,0)}return t.finalize()}function le(){const t=new q(505),e=-.34,o=.16,n=.88,c=-.06,h=-.02,s=(T,R,I=0)=>{const[E,k,D]=_(T,R,I,e,o,0);return[c+E,n+k,h+D]},l=s(-.78,-.84,.04),a=s(.78,-.84,.04);t.addSegment(l[0],.014,l[2],a[0],.014,a[2],2600,.011,.88,0),t.addSegment(l[0],.014,l[2],l[0],l[1],l[2],950,.009,.86,0),t.addSegment(a[0],.014,a[2],a[0],a[1],a[2],950,.009,.86,0),t.addSegment(l[0],l[1],l[2],a[0],a[1],a[2],2300,.01,.94,0);for(const T of[-.46,.46]){const R=s(T,.64,-.02);t.addSegment(c+T,.014,-.38,R[0],R[1],R[2],2100,.009,.82,0)}t.addSegment(c-.46,.014,-.38,c+.46,.014,-.38,1700,.008,.82,0),t.addSegment(c-.46,.014,-.38,l[0]*.65,.014,l[2]*.65,1200,.007,.78,0),t.addSegment(c+.46,.014,-.38,a[0]*.65,.014,a[2]*.65,1200,.007,.78,0);for(let T=0;T<18e3;T++){const R=(t.rand()*2-1)*.7,I=(t.rand()*2-1)*.82,E=Math.abs(R)>.67||Math.abs(I)>.79,[k,D,N]=s(R,I,0);t.add(k,D,N,E?.96:.22,0)}for(const[T,R,I,E]of[[.72,.84,6e3,.96],[.67,.79,4400,.78]]){const k=s(-T,-R,.004),D=s(T,-R,.004),N=s(T,R,.004),W=s(-T,R,.004),K=Math.floor(I/4);t.addSegment(k[0],k[1],k[2],D[0],D[1],D[2],K,.003,E,0),t.addSegment(D[0],D[1],D[2],N[0],N[1],N[2],K,.003,E,0),t.addSegment(N[0],N[1],N[2],W[0],W[1],W[2],K,.003,E,0),t.addSegment(W[0],W[1],W[2],k[0],k[1],k[2],K,.003,E,0)}const m=s(-.56,.66,.005),i=s(.24,.66,.005);t.addSegment(m[0],m[1],m[2],i[0],i[1],i[2],1800,.008,.98,.85);const[r,p,x]=s(.46,.64,.006);t.addTorus(r,p,x,.085,.006,1200,.96,.92,e+Math.PI*.5,o,0),t.addTorus(r,p,x,.05,.004,700,.92,.25,e+Math.PI*.5,o,0);for(let T=0;T<16;T++){const R=.52-T*.048,I=T===0||T===6||T===12,E=I?.16:T%4===3?.34:.56,k=s(-.56,R,.005),D=s(E,R,.005);t.addSegment(k[0],k[1],k[2],D[0],D[1],D[2],I?1200:960,.003,I?.98:.88,I?.75:0)}const u=s(-.56,-.58,.004),d=s(.56,-.58,.004),P=s(.56,-.22,.004),M=s(-.56,-.22,.004);t.addSegment(u[0],u[1],u[2],d[0],d[1],d[2],950,.0025,.76,0),t.addSegment(d[0],d[1],d[2],P[0],P[1],P[2],600,.0025,.76,0),t.addSegment(P[0],P[1],P[2],M[0],M[1],M[2],950,.0025,.76,0),t.addSegment(M[0],M[1],M[2],u[0],u[1],u[2],600,.0025,.76,0);const f=.1,v=-.38;for(let T=0;T<15500;T++){const R=T/15500,I=-.48+R*.98,E=-.4+Math.sin(R*Math.PI*6.5)*.085+Math.cos(R*Math.PI*13)*.042+(R>.72?(R-.72)*.18:0),k=Math.hypot(I-f,E-v)<.34,[D,N,W]=s(I,E,.008);t.add(D+(t.rand()-.5)*.004,N+(t.rand()-.5)*.004,W,.98,k?.98:.12)}const[g,y,S]=s(f,v,.24),A=e+Math.PI*.5;t.addTorus(g,y,S,.36,.024,9200,.94,.08,A,o,0),t.addTorus(g,y,S,.33,.008,3800,.98,0,A,o,0),t.addArc(g,y,S,.3,.3,.35,1.35,1500,.003,.96,0,A,o,0);const w=s(f+.25,v-.25,.24),b=s(f+.58,v-.58,.26);t.addSegment(w[0],w[1],w[2],b[0],b[1],b[2],7e3,.036,.92,0),t.addSegment(w[0],w[1],w[2],b[0],b[1],b[2],2200,.04,.65,.2),t.addTorus(g,y,S,.25,.0045,4800,1,1,A,o,0),t.addTorus(g,y,S,.11,.004,3200,1,1,A,o,0);const C=s(f-.33,v,.24),z=s(f+.33,v,.24),B=s(f,v-.33,.24),G=s(f,v+.33,.24);t.addSegment(C[0],C[1],C[2],z[0],z[1],z[2],2700,.003,1,1),t.addSegment(B[0],B[1],B[2],G[0],G[1],G[2],2700,.003,1,1);for(let T=-3;T<=3;T++){if(T===0)continue;const R=T*.08,I=s(f+R,v-.018,.24),E=s(f+R,v+.018,.24);t.addSegment(I[0],I[1],I[2],E[0],E[1],E[2],200,.0025,1,1);const k=s(f-.018,v+R,.24),D=s(f+.018,v+R,.24);t.addSegment(k[0],k[1],k[2],D[0],D[1],D[2],200,.0025,1,1)}return t.finalize()}function he(){const t=new q(606),e=-.56,o=.22,n=.32;t.addBox(e,.05,o,.58,.08,.44,4e3,2800,.92,.52,0,0,0,n,0),t.addFrustum(e,.09,o,.16,.125,.95,8600,.82,0,!0,.007),t.addBox(e,.56,o,.34,.82,.04,3e3,2200,.86,.42,0,0,0,n,0),t.addBox(e,1.08,o,.6,.055,.46,4800,2800,.96,.64,0,0,-.24,n,0),t.addBox(e-.02,1.13,o+.02,.36,.014,.26,2e3,1600,.92,.72,.2,0,-.24,n,0);const c=[e+.14,1.14,o+.1];for(let v=0;v<2200;v++){const g=v/2200,y=c[0]+Math.sin(g*Math.PI)*.04-g*.02,S=c[1]+g*.26,A=c[2]+Math.sin(g*Math.PI*.8)*.07;t.add(y,S,A,.92,g>.88?.85:0)}t.addSphere(c[0]-.02,c[1]+.27,c[2]+.04,.036,1400,1,1,.75),t.addTorus(c[0]-.02,c[1]+.24,c[2]+.03,.042,.006,800,1,1,.4,0,0);const h=.28,s=1.24,l=-.18,a=-.22;t.addDisk(h,.016,l,0,.34,2800,.62,0,!0),t.addTorus(h,.024,l,.34,.012,2e3,.9,0),t.addFrustum(h,.02,l,.14,.085,.74,5200,.84,0,!0,.006),t.addBox(h,s,l,1.46,.96,.07,11e3,6200,.94,.28,0,0,0,a,0);const m=Math.cos(a),i=Math.sin(a),r=(v,g)=>[h+v*m,s+g,l-v*i+.042],p=r(-.67,.37),x=r(.67,.37);t.addSegment(p[0],p[1],p[2],x[0],x[1],x[2],1600,.004,.88,0);for(let v=0;v<3;v++){const[g,y,S]=r(-.62+v*.055,.415);t.addSphere(g,y,S,.014,320,1,v===0?1:.2)}const u=r(-.04,-.4),d=r(-.04,.36);t.addSegment(u[0],u[1],u[2],d[0],d[1],d[2],1200,.003,.75,0);const P=[0,.05,.1,.1,.05,0,0,.05,.11,.11,.16,.05,0,0],M=[.34,.4,.3,.24,.18,.28,.38,.34,.28,.22,.26,.18,.32,.2];for(let v=0;v<14;v++){const g=.31-v*.05,y=-.64+P[v],S=Math.min(-.09,y+M[v]),A=v===2||v===8||v===10,[w,b,C]=r(y,g),[z,B,G]=r(S,g);t.addSegment(w,b,C,z,B,G,1100,.005,A?1:.88,A?.96:0)}const f=[[.08,.26,!1],[.08,.1,!0],[.08,-.06,!1],[.32,.22,!0],[.32,.02,!1],[.32,-.1,!0],[.58,.14,!0],[.58,-.02,!1]];for(const[v,g,y]of f){const[S,A,w]=r(v,g);t.addSphere(S,A,w,.032,820,.98,y?.96:.1,.72),t.addTorus(S,A,w,.048,.004,480,.92,y?.95:.1,Math.PI*.5,a,0)}for(let v=0;v<3;v++)for(let g=3;g<6;g++){const[y,S,A]=r(f[v][0],f[v][1]),[w,b,C]=r(f[g][0],f[g][1]),z=f[v][2]&&f[g][2];t.addSegment(y,S,A,w,b,C,580,.0035,.84,z?.94:.1)}for(let v=3;v<6;v++)for(let g=6;g<8;g++){const[y,S,A]=r(f[v][0],f[v][1]),[w,b,C]=r(f[g][0],f[g][1]),z=f[v][2]&&f[g][2];t.addSegment(y,S,A,w,b,C,620,.0035,.9,z?.96:.2)}for(let v=0;v<20;v++){const g=.04+v*.031,y=.04+Math.abs(Math.sin(v*.65)*.12+Math.cos(v*1.3)*.05),S=v===6||v===13,[A,w,b]=r(g,-.36),[C,z,B]=r(g,-.36+y);t.addSegment(A,w,b,C,z,B,340,.005,.95,S?.98:.2)}for(let v=0;v<3;v++){const g=(v-1)*.055;for(let y=0;y<4500;y++){const S=y/4500,A=(e+.18)*(1-S)+(h-.1)*S,w=.016+Math.sin(S*Math.PI)*.024,b=(o+g)*(1-S)+(l+g)*S,C=Math.abs(S-.5)<.14||v===1;t.add(A+(t.rand()-.5)*.008,w+(t.rand()-.5)*.006,b+(t.rand()-.5)*.008,.9,C&&v===1?.96:0)}}return t.finalize()}function de(){const t=new q(707),e=-.44,o=.14;t.addFrustum(e,.012,o,.54,.51,.08,5e3,.8,0,!0,.006),t.addDisk(e,.092,o,.18,.51,3200,.45,0,!0),t.addFrustum(e,.092,o,.42,.39,.07,3400,.86,0,!0,.006),t.addDisk(e,.162,o,0,.39,2400,.5,0,!0),t.addFrustum(e,.162,o,.19,.14,.82,8e3,.86,0,!0,.007),t.addBox(e,1.02,o,.56,.055,.4,4200,2400,.96,.62,0,0,-.22,.28,0),t.addBox(e,1.06,o+.01,.32,.012,.22,1200,800,.92,.72,0,0,-.22,.28,0);const n=-.26,c=1.32,h=.22;for(let M=0;M<1600;M++){const f=M/1600,v=(e+.12)*(1-f)+n*f+Math.sin(f*Math.PI)*.03,g=1.06*(1-f)+(c-.03)*f,y=(o+.06)*(1-f)+h*f;t.add(v,g,y,.94,f>.85?.9:0)}t.addSphere(n,c,h,.038,1500,1,1,.75),t.addTorus(n,c-.025,h,.044,.006,700,1,1,.35,0,0);const s=.44,l=1.36,a=-.06,m=-.18;t.addDisk(s,.014,a,0,.31,2100,.56,0,!0),t.addTorus(s,.02,a,.31,.014,1700,.92,0),t.addFrustum(s,.02,a,.26,.13,.8,7200,.84,0,!0,.007),t.addTorus(s,.82,a,.17,.018,1500,.94,.1),t.addSegment(s,.82,a,s,l-.34,a,1200,.022,.9,0);const i=(M,f,v=0)=>{const[g,y,S]=_(M,f,v,0,m,0);return[s+g,l+y,a+S]};t.addTorus(s,l,a,.34,.022,5200,.96,.12,Math.PI*.5,m,0),t.addTorus(s,l,a,.27,.012,3200,.98,.9,Math.PI*.5,m,0);for(const M of[-1,1]){for(let f=0;f<1500;f++){const v=f/1500,g=-Math.PI*.72+v*(Math.PI*1.38),y=M*Math.cos(g)*.43,S=Math.sin(g)*.43,[A,w,b]=i(y,S,0);t.add(A,w,b,.92,.12)}for(let f=0;f<14;f++){const v=(f+.5)/14,g=-Math.PI*.68+v*(Math.PI*1.3),y=M*Math.cos(g)*.43,S=Math.sin(g)*.43,A=g+M*.45;for(const w of[-.42,.42]){const b=A+w,C=y+M*Math.cos(b)*.095,z=S+Math.sin(b)*.095,B=i(y,S,0),G=i(C,z,.015);t.addSegment(B[0],B[1],B[2],G[0],G[1],G[2],290,.012,.95,.05)}}}for(let M=0;M<8;M++){const f=M/8*Math.PI*2,v=M%2===0?.25:.14,g=M%2===0?.045:-.02,y=i(0,0,.02),S=i(Math.cos(f)*v,Math.sin(f)*v,g);t.addSegment(y[0],y[1],y[2],S[0],S[1],S[2],740,.01,1,.92);const A=(M+1)/8*Math.PI*2,w=(M+1)%2===0?.25:.14,b=i(Math.cos(A)*w,Math.sin(A)*w,(M+1)%2===0?.045:-.02);t.addSegment(S[0],S[1],S[2],b[0],b[1],b[2],500,.008,.96,.85)}const r=i(0,.11,.055),p=i(0,-.1,.055),x=i(-.045,.07,.055),u=i(-.055,-.1,.055),d=i(.055,-.1,.055);t.addSegment(r[0],r[1],r[2],p[0],p[1],p[2],900,.009,1,1),t.addSegment(x[0],x[1],x[2],r[0],r[1],r[2],450,.008,1,1),t.addSegment(u[0],u[1],u[2],d[0],d[1],d[2],500,.008,1,1),t.addSphere(s,l,a,.068,2200,1,.95,.65);const P=[.16,.3,.45,.62,.8];for(let M=0;M<P.length;M++){const f=P[M],v=4500+M*450;for(let g=-1;g<=1;g++){const y=f+g*.014,S=Math.floor(v/3);for(let A=0;A<S;A++){const w=(A+t.rand())/S,b=Math.PI*.22+w*Math.PI*.72,C=Math.sin(w*Math.PI)*.16,z=n+Math.cos(b)*y*.82,B=c+Math.sin(b)*y*.92,G=h+C*(M%2===0?1:-.6);B>.2&&B<2.04&&z>-1.16&&z<.06&&t.add(z,B,G,.98-M*.04,.98)}}}return t.finalize()}function Z(t){switch(t){case 1:return ae();case 2:return ie();case 3:return re();case 4:return ce();case 5:return le();case 6:return he();case 7:return de()}}async function ue(){return{0:await ne(),1:Z(1),2:Z(2),3:Z(3),4:Z(4),5:Z(5),6:Z(6),7:Z(7)}}function H(t){return Math.max(0,Math.min(1,t))}function dt(t,e,o){const n=H((o-t)/(e-t));return n*n*(3-2*n)}function pe(){const t=[],e=[],o=[],p=f=>-4.5+9*f/8,x=f=>-1.85+4.9*f/5,u=f=>-6.8+10*f/8,d=(f,v,g,y,S,A,w)=>{t.push(f,v,g,y,S,A),e.push(w,w)};for(const f of[-1.85,3.05]){const g=f===-1.85?.72:.42;for(let y=0;y<=8;y++){const S=p(y);d(S,f,-6.8,S,f,3.2,y===0||y===8?1:g)}for(let y=0;y<=8;y++){const S=u(y);d(-4.5,f,S,4.5,f,S,y===0?1:g)}}for(const f of[-4.5,4.5]){for(let v=1;v<5;v++){const g=x(v);d(f,g,-6.8,f,g,3.2,.56)}for(let v=0;v<=8;v++){const g=u(v);d(f,-1.85,g,f,3.05,g,v===0?1:.56)}}for(let f=1;f<8;f++){const v=p(f);d(v,-1.85,-6.8,v,3.05,-6.8,.54)}for(let f=1;f<5;f++){const v=x(f);d(-4.5,v,-6.8,4.5,v,-6.8,.54)}for(let f=0;f<=8;f++){const v=p(f);for(let g=0;g<=8;g++)o.push(v,-1.85,u(g));for(let g=0;g<=5;g++)o.push(v,x(g),-6.8)}for(const f of[-4.5,4.5])for(let v=1;v<5;v++){const g=x(v);for(let y=1;y<=8;y++)o.push(f,g,u(y))}const P=new at;P.setAttribute("position",new et(t,3)),P.setAttribute("aSeam",new et(e,1));const M=new at;return M.setAttribute("position",new et(o,3)),{gridGeo:P,dotsGeo:M}}function me(){const t=[],e=[];for(let h=0;h<96;h++){const s=h/96*Math.PI*2;t.push(Math.sin(s)*.86,.003,Math.cos(s)*.86),e.push(h%24===0?1:0)}const n=144;for(let h=0;h<n;h++){const s=h/n*Math.PI*2;t.push(Math.sin(s)*1.24,.003,Math.cos(s)*1.24),e.push(h%18===0?.85:0)}const c=new at;return c.setAttribute("position",new et(t,3)),c.setAttribute("aAccent",new et(e,1)),c}class fe{container;stops;onReady;canvas;renderer;scene;camera;stageGroup=new J;uScreen={value:new st(1440,900)};uPolA={value:0};uPolB={value:0};uProgress={value:0};uCell={value:14};uTime={value:0};uPixelRatio={value:1};bgGeo;bgMat;roomGridGeo;roomGridMat;roomDotsGeo;roomDotsMat;turntableGeo;turntableMat;ringGeo;ringMat;ringPoints;titleSlotA;titleSlotB;titleCache=new Map;pointsGeo;pointsMat;pointsCloud;shapes=null;currentShapeA=-1;currentShapeB=-1;chipsManager;currentChipsStop=-1;targetStop=0;smoothStop=0;activeStopIndex=0;paused=!1;disposed=!1;readyFired=!1;enterProgress=0;elapsedTime=0;lastFrameMs=0;rafId=0;dpr=1;viewportW=1440;viewportH=900;isPortrait=!1;pointerNdc=new st(0,0);leanCurrent=new st(0,0);leanTarget=new st(0,0);pointerDownPos={x:0,y:0};pointerMovedSinceDown=0;pointerInStage=!1;mouseActiveTarget=0;mouseActiveCurrent=0;mouseTargetLocal=new L(0,1.15,.18);mouseCurrentLocal=new L(0,1.15,.18);mousePrevLocal=new L(0,1.15,.18);mouseVelCurrent=new L;mousePlane=new mt(new L(0,0,1),0);raycaster=new pt;pulseAge=99;reducedMotion=!1;motionQuery=null;resizeObserver=null;constructor(e){this.container=e.container,this.stops=e.stops,this.onReady=e.onReady,this.canvas=document.createElement("canvas"),this.canvas.style.display="block",this.canvas.style.width="100%",this.canvas.style.height="100%";const o=this.canvas.getContext("webgl2",{antialias:!0,alpha:!1,powerPreference:"high-performance"});if(!o)throw new Error("WebGL 2 unavailable");this.container.appendChild(this.canvas),this.renderer=new gt({context:o,canvas:this.canvas,antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.autoClear=!0,this.scene=new wt,this.camera=new bt(38,16/9,.1,60),this.bgGeo=new At(2,2),this.bgMat=new V({vertexShader:zt,fragmentShader:Bt,uniforms:{uScreen:this.uScreen,uPolA:this.uPolA,uPolB:this.uPolB,uProgress:this.uProgress,uCell:this.uCell,uTime:this.uTime},depthTest:!1,depthWrite:!1});const n=new tt(this.bgGeo,this.bgMat);n.renderOrder=-100,n.frustumCulled=!1,this.scene.add(n);const{gridGeo:c,dotsGeo:h}=pe();this.roomGridGeo=c,this.roomDotsGeo=h,this.roomGridMat=new V({vertexShader:Rt,fragmentShader:Gt,uniforms:{uScreen:this.uScreen,uPolA:this.uPolA,uPolB:this.uPolB,uProgress:this.uProgress,uCell:this.uCell},transparent:!0,depthWrite:!1}),this.scene.add(new Ct(this.roomGridGeo,this.roomGridMat)),this.roomDotsMat=new V({vertexShader:Ft,fragmentShader:It,uniforms:{uScreen:this.uScreen,uPolA:this.uPolA,uPolB:this.uPolB,uProgress:this.uProgress,uCell:this.uCell,uPixelRatio:this.uPixelRatio},transparent:!0,depthWrite:!1}),this.scene.add(new it(this.roomDotsGeo,this.roomDotsMat)),this.scene.add(this.stageGroup),this.turntableGeo=new Tt(1.56,1.59,.14,128,1),this.turntableMat=new V({vertexShader:kt,fragmentShader:Dt,uniforms:{uScreen:this.uScreen,uPolA:this.uPolA,uPolB:this.uPolB,uProgress:this.uProgress,uCell:this.uCell,uTime:this.uTime}});const s=new tt(this.turntableGeo,this.turntableMat);s.position.y=-.07,this.stageGroup.add(s),this.ringGeo=me(),this.ringMat=new V({vertexShader:Et,fragmentShader:Lt,uniforms:{uScreen:this.uScreen,uPolA:this.uPolA,uPolB:this.uPolB,uProgress:this.uProgress,uCell:this.uCell,uPixelRatio:this.uPixelRatio,uTime:this.uTime},transparent:!0,depthWrite:!1}),this.ringPoints=new it(this.ringGeo,this.ringMat),this.stageGroup.add(this.ringPoints),this.titleSlotA=this.createTitleSlot(),this.titleSlotB=this.createTitleSlot(),this.stageGroup.add(this.titleSlotA.group,this.titleSlotB.group),this.pointsGeo=new at;const l=new Float32Array(F*3),a=new Float32Array(F*3),m=new Float32Array(F*3),i=new Float32Array(F),r=new Float32Array(F),p=new Float32Array(F),x=new Float32Array(F),u=new Float32Array(F*3);let d=1337;for(let P=0;P<F*3;P++)d=d*1664525+1013904223>>>0,u[P]=d/4294967296;this.pointsGeo.setAttribute("position",new Y(l,3)),this.pointsGeo.setAttribute("posA",new Y(a,3)),this.pointsGeo.setAttribute("posB",new Y(m,3)),this.pointsGeo.setAttribute("lumA",new Y(i,1)),this.pointsGeo.setAttribute("lumB",new Y(r,1)),this.pointsGeo.setAttribute("accentA",new Y(p,1)),this.pointsGeo.setAttribute("accentB",new Y(x,1)),this.pointsGeo.setAttribute("aRand",new Y(u,3)),this.pointsMat=new V({vertexShader:Wt,fragmentShader:Vt,uniforms:{uScreen:this.uScreen,uPolA:this.uPolA,uPolB:this.uPolB,uProgress:this.uProgress,uCell:this.uCell,uMix:{value:0},uPortrait:{value:1},uTime:this.uTime,uEnter:{value:0},uVortexFade:{value:0},uVortexSpin:{value:0},uVortexGather:{value:0},uVortexBurst:{value:0},uMotion:{value:1},uPixelRatio:this.uPixelRatio,uMouse:{value:new L},uMouseVel:{value:new L},uMouseActive:{value:0},uPulse:{value:new L(0,1,.2)},uPulseAge:{value:99}},transparent:!0,depthWrite:!1}),this.pointsCloud=new it(this.pointsGeo,this.pointsMat),this.pointsCloud.frustumCulled=!1,this.stageGroup.add(this.pointsCloud),this.chipsManager=new Zt({uScreen:this.uScreen,uPolA:this.uPolA,uPolB:this.uPolB,uProgress:this.uProgress,uCell:this.uCell},{onHover:e.onChipHover,onPress:e.onChipPress,onClick:e.onChipClick}),this.stageGroup.add(this.chipsManager.group),typeof window<"u"&&"matchMedia"in window&&(this.motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)"),this.reducedMotion=this.motionQuery.matches,this.motionQuery.addEventListener("change",this.handleMotionChange)),this.reducedMotion&&this.applyReducedMotionImmediate(),this.updateSize(),typeof ResizeObserver<"u"&&(this.resizeObserver=new ResizeObserver(()=>this.updateSize()),this.resizeObserver.observe(this.container)),window.addEventListener("resize",this.handleResize),window.addEventListener("pointermove",this.handlePointerMove,{passive:!0}),this.canvas.addEventListener("pointerdown",this.handlePointerDown),window.addEventListener("pointerup",this.handlePointerUp),this.canvas.addEventListener("pointerleave",this.handlePointerLeave),this.syncActiveStopChips(0),this.initAssets()}createTitleSlot(){const e={value:0},o=s=>new V({vertexShader:_t,fragmentShader:Nt,uniforms:{uScreen:this.uScreen,uPolA:this.uPolA,uPolB:this.uPolB,uProgress:this.uProgress,uCell:this.uCell,uOpacity:e,uSide:{value:s}},transparent:!0}),n=o(0),c=o(1),h=new J;return h.visible=!1,{group:h,frontMat:n,sideMat:c,materials:[n,c],opacity:e,textKey:"",letters:[]}}bindTitleSlot(e,o){if(e.textKey===o)return;e.textKey=o,e.group.clear(),e.letters=[];const n=this.titleCache.get(o);if(n)for(const c of n.letters){const h=new J;h.position.set(Math.sin(c.angle)*c.radius,0,Math.cos(c.angle)*c.radius),h.rotation.y=c.angle;const s=new tt(c.geometry,e.materials);s.position.set(0,c.pivotY+.002,0),h.add(s),e.group.add(h),e.letters.push({spec:c,anchor:h,mesh:s})}}applyLetterChoreography(e,o,n){const c=e.letters,h=c.length;if(h!==0){if(this.reducedMotion){for(const s of c)s.mesh.position.y=s.spec.pivotY+.002,s.mesh.rotation.set(0,0,0),s.mesh.scale.setScalar(1);return}if(!n&&o>=.999){for(const s of c)s.mesh.position.y=s.spec.pivotY+.002,s.mesh.rotation.set(0,0,0),s.mesh.scale.setScalar(1);return}for(let s=0;s<h;s++){const l=c[s];if(n){const a=h>1?s/(h-1)*.24:0,m=H((o-a)/.76),i=s%2===0?1:-1;l.mesh.position.y=l.spec.pivotY+.002-m*.04,l.mesh.rotation.set(-m*.26,0,i*m*.22),l.mesh.scale.setScalar(Math.max(.001,1-m*.22))}else{const a=h>1?s/(h-1)*.38:0,m=H((o-a)/.62),i=1-m,r=m<=0?.001:Math.min(1.12,1-i*i*i+Math.sin(m*Math.PI)*.14*i),p=Math.pow(i,1.9)*.56+Math.abs(Math.sin(m*Math.PI*1.5))*i*.15,x=s%2===0?1:-1,u=Math.pow(i,1.55)*x*(.78+l.spec.seed*.48),d=Math.pow(i,1.6)*((l.spec.seed-.5)*.9)+Math.sin(m*Math.PI)*i*.24;l.mesh.position.y=l.spec.pivotY+.002+p,l.mesh.rotation.set(d,0,u),l.mesh.scale.setScalar(Math.max(.001,r))}}}}applyReducedMotionImmediate(){this.enterProgress=1,this.pointsMat.uniforms.uMotion.value=0,this.pointsMat.uniforms.uEnter.value=1,this.pointsMat.uniforms.uVortexFade.value=1,this.pointsMat.uniforms.uVortexGather.value=1,this.pointsMat.uniforms.uVortexBurst.value=1}async initAssets(){const[e,o]=await Promise.all([ue(),ee()]);if(!this.disposed){this.shapes=e;for(const n of this.stops)this.titleCache.has(n.turntableText)||this.titleCache.set(n.turntableText,oe(o,n.turntableText,1.34));this.syncShapePair(0,0),this.syncTitleSlots(0,0,0),this.lastFrameMs=performance.now(),this.renderFrame(.016),this.readyFired||(this.readyFired=!0,this.onReady()),this.rafId=requestAnimationFrame(this.tick)}}setTargetStop(e){const o=Math.max(0,this.stops.length-1);this.targetStop=Math.max(0,Math.min(o,e))}setActiveStopIndex(e){const o=Math.max(0,Math.min(this.stops.length-1,e));o!==this.activeStopIndex&&(this.activeStopIndex=o,this.syncActiveStopChips(o))}setPaused(e){this.paused=e,e||(this.lastFrameMs=performance.now())}triggerPulse(){this.pointsMat.uniforms.uPulse.value.set(0,1.05,.25),this.pulseAge=.01}syncActiveStopChips(e){if(e===this.currentChipsStop)return;this.currentChipsStop=e;const o=this.stops[e];this.chipsManager.setChips(o?o.chips:[])}syncShapePair(e,o){if(this.shapes){if(this.currentShapeA!==e){const n=this.shapes[e],c=this.pointsGeo.getAttribute("posA"),h=this.pointsGeo.getAttribute("lumA"),s=this.pointsGeo.getAttribute("accentA");c.array.set(n.positions),h.array.set(n.lum),s.array.set(n.accent),c.needsUpdate=!0,h.needsUpdate=!0,s.needsUpdate=!0,this.currentShapeA=e}if(this.currentShapeB!==o){const n=this.shapes[o],c=this.pointsGeo.getAttribute("posB"),h=this.pointsGeo.getAttribute("lumB"),s=this.pointsGeo.getAttribute("accentB");c.array.set(n.positions),h.array.set(n.lum),s.array.set(n.accent),c.needsUpdate=!0,h.needsUpdate=!0,s.needsUpdate=!0,this.currentShapeB=o}}}syncTitleSlots(e,o,n){const c=this.stops[e],h=this.stops[o];if(!c||!h)return;this.bindTitleSlot(this.titleSlotA,c.turntableText),this.bindTitleSlot(this.titleSlotB,h.turntableText);const s=this.reducedMotion?1:H((this.enterProgress-.08)/.92);if(e===o||c.turntableText===h.turntableText)this.titleSlotA.group.visible=!0,this.titleSlotB.group.visible=!1,this.titleSlotA.opacity.value=this.reducedMotion?1:H(s*3.8),this.titleSlotB.opacity.value=0,this.applyLetterChoreography(this.titleSlotA,s,!1);else{const l=H(n/.46),a=H((n-.4)/.6);this.titleSlotA.group.visible=l<.99,this.titleSlotB.group.visible=a>.005,this.titleSlotA.opacity.value=Math.max(0,1-l),this.titleSlotB.opacity.value=Math.min(1,a*3.2),this.applyLetterChoreography(this.titleSlotA,l,!0),this.applyLetterChoreography(this.titleSlotB,a,!1)}}updateSize(){const e=this.container.getBoundingClientRect(),o=Math.max(1,Math.round(e.width||window.innerWidth)),n=Math.max(1,Math.round(e.height||window.innerHeight));this.viewportW=o,this.viewportH=n,this.dpr=Math.min(window.devicePixelRatio||1,2),this.isPortrait=o/n<1.2,this.renderer.setPixelRatio(this.dpr),this.renderer.setSize(o,n,!1),this.uScreen.value.set(o*this.dpr,n*this.dpr),this.uCell.value=14*this.dpr,this.uPixelRatio.value=this.dpr;const c=o/n;this.camera.aspect=c,this.camera.fov=this.isPortrait?c<.7?47:42:38,this.camera.updateProjectionMatrix()}handleResize=()=>{this.updateSize()};handleMotionChange=e=>{this.reducedMotion=e.matches,this.pointsMat.uniforms.uMotion.value=this.reducedMotion?0:1,this.reducedMotion&&this.applyReducedMotionImmediate()};updatePointerNdc(e,o){const n=this.canvas.getBoundingClientRect(),c=Math.max(1,n.width),h=Math.max(1,n.height);this.pointerNdc.set((e-n.left)/c*2-1,-((o-n.top)/h)*2+1)}handlePointerMove=e=>{if(this.disposed||this.paused)return;this.updatePointerNdc(e.clientX,e.clientY),this.pointerInStage=!0,this.mouseActiveTarget=1,this.leanTarget.set(Math.max(-1,Math.min(1,this.pointerNdc.x)),Math.max(-1,Math.min(1,this.pointerNdc.y))),this.pointerMovedSinceDown=Math.max(this.pointerMovedSinceDown,Math.hypot(e.clientX-this.pointerDownPos.x,e.clientY-this.pointerDownPos.y));const o=Math.max(.008,(performance.now()-this.lastFrameMs)/1e3);this.chipsManager.handlePointerMove(this.pointerNdc,e.clientX,e.clientY,this.camera,o);const n=new L;this.camera.getWorldDirection(n),this.mousePlane.setFromNormalAndCoplanarPoint(n.negate(),new L(0,1.12,.18)),this.raycaster.setFromCamera(this.pointerNdc,this.camera);const c=new L;this.raycaster.ray.intersectPlane(this.mousePlane,c)&&(this.pointsCloud.worldToLocal(c),this.mouseTargetLocal.copy(c))};handlePointerDown=e=>{if(this.disposed||this.paused)return;this.updatePointerNdc(e.clientX,e.clientY),this.pointerDownPos={x:e.clientX,y:e.clientY},this.pointerMovedSinceDown=0,this.chipsManager.handlePointerDown(this.pointerNdc,e.clientX,e.clientY,this.camera)&&(this.canvas.style.cursor="grabbing")};handlePointerUp=e=>{if(this.disposed)return;const o=this.chipsManager.handlePointerUp(e.clientX,e.clientY);if(this.canvas.style.cursor="",!(o||this.paused)&&e.target===this.canvas&&this.pointerMovedSinceDown<7&&this.pointerInStage){this.updatePointerNdc(e.clientX,e.clientY);const n=new L;this.camera.getWorldDirection(n),this.mousePlane.setFromNormalAndCoplanarPoint(n.negate(),new L(0,1.12,.18)),this.raycaster.setFromCamera(this.pointerNdc,this.camera);const c=new L;this.raycaster.ray.intersectPlane(this.mousePlane,c)?(this.pointsCloud.worldToLocal(c),this.pointsMat.uniforms.uPulse.value.copy(c)):this.pointsMat.uniforms.uPulse.value.set(0,1.05,.25),this.pulseAge=.01}};handlePointerLeave=()=>{this.pointerInStage=!1,this.mouseActiveTarget=0,this.leanTarget.set(0,0)};tick=e=>{if(this.disposed)return;this.rafId=requestAnimationFrame(this.tick);const o=(e-this.lastFrameMs)/1e3;this.lastFrameMs=e;const n=Math.min(.05,Math.max(.001,o));this.paused||this.renderFrame(n)};renderFrame(e){const o=this.reducedMotion?0:1;this.elapsedTime+=e*o,this.uTime.value=this.elapsedTime,this.enterProgress<1&&(this.enterProgress=this.reducedMotion?1:Math.min(1,this.enterProgress+e/1.22)),this.pointsMat.uniforms.uEnter.value=this.enterProgress,this.reducedMotion||this.enterProgress>=.999?(this.pointsMat.uniforms.uVortexFade.value=1,this.pointsMat.uniforms.uVortexGather.value=1,this.pointsMat.uniforms.uVortexBurst.value=1):(this.pointsMat.uniforms.uVortexFade.value=dt(0,.14,this.enterProgress),this.pointsMat.uniforms.uVortexSpin.value=this.elapsedTime*2.1+this.enterProgress*5,this.pointsMat.uniforms.uVortexGather.value=dt(.14,.5,this.enterProgress),this.pointsMat.uniforms.uVortexBurst.value=H((this.enterProgress-.42)/.58));const n=this.reducedMotion?1:Math.min(1,e*8.5);this.smoothStop+=(this.targetStop-this.smoothStop)*n,Math.abs(this.targetStop-this.smoothStop)<2e-4&&(this.smoothStop=this.targetStop);const c=Math.max(0,this.stops.length-1),h=Math.min(c,Math.max(0,Math.floor(this.smoothStop))),s=Math.min(c,h+1),l=h===s?0:this.smoothStop-h,a=this.stops[h],m=this.stops[s];this.uPolA.value=a?.polarity==="paper"?1:0,this.uPolB.value=m?.polarity==="paper"?1:0;const i=l*l*(3-2*l);this.uProgress.value=i,this.pointsMat.uniforms.uMix.value=i,this.pointsMat.uniforms.uPortrait.value=h===0?1-i:0,a&&m&&(this.syncShapePair(a.shapeId,m.shapeId),this.syncTitleSlots(h,s,i)),this.mouseActiveCurrent+=(this.mouseActiveTarget-this.mouseActiveCurrent)*Math.min(1,e*8),this.pointsMat.uniforms.uMouseActive.value=this.mouseActiveCurrent*o,this.mousePrevLocal.copy(this.mouseCurrentLocal),this.mouseCurrentLocal.lerp(this.mouseTargetLocal,Math.min(1,e*15));const r=Math.max(e,.008),p=this.mouseCurrentLocal.clone().sub(this.mousePrevLocal).divideScalar(r).clampLength(0,2.4);this.mouseVelCurrent.lerp(p,Math.min(1,e*12)),this.pointsMat.uniforms.uMouse.value.copy(this.mouseCurrentLocal),this.pointsMat.uniforms.uMouseVel.value.copy(this.mouseVelCurrent.clone().multiplyScalar(this.mouseActiveCurrent*o)),this.pulseAge<3?(this.pulseAge+=e,this.pointsMat.uniforms.uPulseAge.value=this.pulseAge):this.pointsMat.uniforms.uPulseAge.value=99,this.leanCurrent.lerp(this.leanTarget,Math.min(1,e*6)),this.pointsCloud.rotation.y=this.leanCurrent.x*.25*o+Math.sin(this.elapsedTime*.55)*.032*o,this.pointsCloud.rotation.x=-this.leanCurrent.y*.095*o;const x=this.leanCurrent.x*.16*o+Math.sin(this.elapsedTime*.28)*.045*o,u=this.leanCurrent.y*.08*o,d=this.viewportW/Math.max(1,this.viewportH),P=this.isPortrait?d<.7?8.45:6.55:5.75,M=this.isPortrait?d<.7?1.26:1.34:1.4,f=ct.smoothstep(this.viewportH,690,840)*(1-ct.smoothstep(d,.49,.62))*(h===0?1-i:0),v=this.isPortrait?d<.7?-.78+f*.44:.04:.58;this.camera.position.set(Math.sin(x)*P,M+u*1.4,Math.cos(x)*P),this.camera.lookAt(0,v,0),this.ringPoints.rotation.y=this.elapsedTime*.08,this.chipsManager.update(this.elapsedTime,e,o,1,this.isPortrait),this.renderer.render(this.scene,this.camera)}dispose(){if(!this.disposed){this.disposed=!0,cancelAnimationFrame(this.rafId),this.resizeObserver?.disconnect(),window.removeEventListener("resize",this.handleResize),window.removeEventListener("pointermove",this.handlePointerMove),this.canvas.removeEventListener("pointerdown",this.handlePointerDown),window.removeEventListener("pointerup",this.handlePointerUp),this.canvas.removeEventListener("pointerleave",this.handlePointerLeave),this.motionQuery?.removeEventListener("change",this.handleMotionChange),this.chipsManager.dispose();for(const e of this.titleCache.values())for(const o of e.letters)o.geometry.dispose();this.titleCache.clear(),this.titleSlotA.group.clear(),this.titleSlotB.group.clear(),this.titleSlotA.frontMat.dispose(),this.titleSlotA.sideMat.dispose(),this.titleSlotB.frontMat.dispose(),this.titleSlotB.sideMat.dispose(),this.bgGeo.dispose(),this.bgMat.dispose(),this.roomGridGeo.dispose(),this.roomGridMat.dispose(),this.roomDotsGeo.dispose(),this.roomDotsMat.dispose(),this.turntableGeo.dispose(),this.turntableMat.dispose(),this.ringGeo.dispose(),this.ringMat.dispose(),this.pointsGeo.dispose(),this.pointsMat.dispose(),this.renderer.dispose(),this.canvas.remove()}}}function Pe({stops:t,targetStop:e,activeStopIndex:o,paused:n,ready:c,onReady:h,onWebGLFallback:s,onChipHover:l,onChipPress:a,onChipClick:m}){const i=X.useRef(null),r=X.useRef(null),p=X.useRef({onReady:h,onWebGLFallback:s,onChipHover:l,onChipPress:a,onChipClick:m});return p.current={onReady:h,onWebGLFallback:s,onChipHover:l,onChipPress:a,onChipClick:m},X.useEffect(()=>{const x=i.current;if(!x)return;let u=null;try{u=new fe({container:x,stops:t,onReady:()=>p.current.onReady(),onChipHover:d=>p.current.onChipHover(d),onChipPress:(d,P,M)=>p.current.onChipPress(d,P,M),onChipClick:d=>p.current.onChipClick(d)}),r.current=u}catch{document.documentElement.dataset.flat="true",p.current.onWebGLFallback(),p.current.onReady()}return()=>{r.current=null,u?.dispose()}},[t]),X.useEffect(()=>{r.current?.setTargetStop(e)},[e]),X.useEffect(()=>{r.current?.setActiveStopIndex(o)},[o]),X.useEffect(()=>{r.current?.setPaused(n)},[n]),j.jsxs(j.Fragment,{children:[j.jsx("div",{className:"canvas",ref:i,"aria-hidden":"true"}),j.jsx("div",{className:"loader","data-done":c?"true":void 0,"aria-hidden":c,children:j.jsxs("div",{className:"loaderInner",children:[j.jsx("span",{children:"Initializing Forensic Stage"}),j.jsx("div",{className:"loaderBar"})]})})]})}export{Pe as StageCanvas};
