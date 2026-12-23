/** Clear glass: soft-box and window reflections, a bright rim and a visible wall thickness. */
export const glassVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const glassFragment = /* glsl */ `
  uniform float uWarmth;
  uniform vec2 uShift;
  varying vec3 vN;
  varying vec3 vV;

  float box(vec2 p, vec2 c, vec2 h, float soft) {
    vec2 d = abs(p - c) - h;
    return (1.0 - smoothstep(-soft, soft, d.x)) * (1.0 - smoothstep(-soft, soft, d.y));
  }

  void main() {
    vec3 n = normalize(vN);
    float facing = clamp(dot(n, normalize(vV)), 0.0, 1.0);
    float radius = sqrt(1.0 - facing * facing);
    float fresnel = 0.04 + 0.96 * pow(1.0 - facing, 4.2);
    // Position on the sphere as longitude and latitude: reflections curve with the glass.
    vec2 p = vec2(atan(n.x, n.z), asin(clamp(n.y, -1.0, 1.0))) + uShift;

    vec3 cream = vec3(1.0, 0.93, 0.82);
    vec3 gold = vec3(1.0, 0.64, 0.24);
    vec3 night = vec3(0.42, 0.58, 0.78);

    // A tall window reflected at the top left, with its four panes.
    vec2 w = p - vec2(-0.78, 0.62);
    w.x += w.y * 0.28;
    float pane = box(w, vec2(-0.105, 0.115), vec2(0.088, 0.1), 0.012)
               + box(w, vec2( 0.105, 0.115), vec2(0.088, 0.1), 0.012)
               + box(w, vec2(-0.105,-0.115), vec2(0.088, 0.1), 0.012)
               + box(w, vec2( 0.105,-0.115), vec2(0.088, 0.1), 0.012);
    vec3 light = mix(gold, cream, 0.62) * pane * (0.10 + 0.72 * smoothstep(-0.26, 0.24, w.y + w.x * 0.35));
    // A thin, crisp highlight following the shoulder of the globe.
    light += cream * exp(-pow((radius - 0.905) / 0.011, 2.0)) * smoothstep(0.35, 1.0, dot(normalize(n.xy), vec2(-0.62, 0.78))) * 0.55;
    light += gold * exp(-pow((radius - 0.90) / 0.02, 2.0)) * smoothstep(0.72, 1.0, dot(normalize(n.xy), vec2(0.86, -0.5))) * 0.5 * uWarmth;

    // Long soft strip on the right, a broad sheen on top, a small echo below.
    light += cream * box(p, vec2(1.06, 0.18), vec2(0.03, 0.50), 0.035) * 0.42 * smoothstep(-0.5, 0.4, p.y);
    light += night * smoothstep(0.55, 1.35, p.y) * 0.05;
    light += gold * box(p, vec2(0.72, -0.40), vec2(0.13, 0.035), 0.05) * 0.26 * uWarmth;

    // Rim: cool night above, warm glow from the house below.
    vec3 rim = mix(gold * 1.15 * uWarmth, mix(night, cream, 0.12), smoothstep(-0.55, 0.65, n.y));
    light += rim * fresnel * 0.95;
    // Inner edge of the glass wall.
    float wall = exp(-pow((radius - 0.952) / 0.0085, 2.0));
    light += rim * wall * 0.24;

    // The glass darkens a little where it is thick.
    float thick = smoothstep(0.80, 0.985, radius) * 0.42;
    thick += smoothstep(-0.46, -0.74, n.y) * 0.55;
    float alpha = clamp(thick + max(light.r, max(light.g, light.b)) * 0.55, 0.0, 1.0);
    // Soften the silhouette.
    float edge = smoothstep(0.0, 0.05, facing);
    gl_FragColor = vec4(light * edge, alpha * edge);
    #include <colorspace_fragment>
  }
`;

/** One shader for the snow inside and outside the globe. Every flake is moved on the GPU. */
export const flakeVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uInside;
  attribute vec4 seed;
  varying float vAlpha;
  varying float vWarm;
  void main() {
    vec3 p = position;
    float speed = 0.035 + seed.x * 0.045;
    if (uInside > 0.5) {
      float y = mod(p.y - uTime * speed + 0.46, 1.36) - 0.46;
      float room = sqrt(max(0.0, 0.93 * 0.93 - y * y));
      float a = seed.y * 6.2832 + uTime * (0.10 + seed.z * 0.12);
      float r = room * sqrt(seed.w) + sin(uTime * 0.7 + seed.y * 20.0) * 0.012;
      p = vec3(cos(a) * r, y, sin(a) * r);
      vAlpha = smoothstep(-0.46, -0.38, y) * smoothstep(0.90, 0.76, y);
      vWarm = smoothstep(0.75, 0.1, length(p - vec3(0.0, -0.25, 0.3)));
    } else {
      p.y = mod(p.y - uTime * speed * 1.5 + 1.9, 3.8) - 1.9;
      p.x += sin(uTime * 0.4 + seed.y * 20.0) * 0.07;
      vAlpha = smoothstep(1.02, 1.3, length(p.xy) + max(0.0, p.z)) * smoothstep(-1.75, -1.2, p.y);
      vWarm = smoothstep(1.9, 0.9, length(p));
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vec2 ndc = abs(gl_Position.xy / gl_Position.w);
    vAlpha *= smoothstep(1.0, 0.72, max(ndc.x, ndc.y)) * (0.45 + 0.55 * seed.z);
    gl_PointSize = uScale * (0.55 + seed.x * 0.9) / -mv.z;
  }
`;

export const flakeFragment = /* glsl */ `
  varying float vAlpha;
  varying float vWarm;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.25, d) * vAlpha;
    vec3 c = mix(vec3(0.80, 0.86, 0.94), vec3(1.0, 0.84, 0.58), vWarm);
    gl_FragColor = vec4(c * a, a * 0.9);
  }
`;

/** Soft additive glow, always facing the camera. */
export const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uPower;
  varying vec2 vUv;
  void main() {
    float d = clamp(1.0 - length(vUv), 0.0, 1.0);
    float a = d * d * d * uPower;
    gl_FragColor = vec4(uColor * a, a * 0.35);
  }
`;

/** Table: warm light spilling around a soft contact shadow. */
export const tableFragment = /* glsl */ `
  uniform float uPower;
  varying vec2 vUv;
  void main() {
    float r = length(vUv);
    float fade = smoothstep(1.0, 0.25, r);
    float glow = fade * 0.30 * uPower;
    float shadow = smoothstep(0.72, 0.52, r) * 0.93;
    vec3 c = vec3(1.0, 0.60, 0.22) * glow * (1.0 - shadow * 0.92);
    gl_FragColor = vec4(c, max(shadow, glow * 0.4));
  }
`;
