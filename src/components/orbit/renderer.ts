import { PITCH, RIM_PADDING, TURN, createView, pixelCoverage, surfaceAt, type OrbitView } from "@/lib/orbit/projection";
import { SLOT_COLUMNS, SLOT_COUNT, bandV, wrap, type FilmTheme } from "@/lib/orbit/belt";
import { rgba, tilePixels, type OrbitImages } from "./belt-images";

export interface OrbitRenderer {
  kind: "webgl" | "canvas2d";
  fps: number;
  resize: (view: OrbitView) => void;
  paint: (meridian: number, weather: number, night: number) => boolean;
  dispose: () => void;
}

const vertex = `attribute vec2 position;
void main(){gl_Position=vec4(position,0.,1.);}`;
const fragment = `precision highp float;
uniform sampler2D dayFilm, moonFilm, clouds, optical;
uniform vec2 pitch,latitudeRange,opticalRange;
uniform float density;
uniform vec3 profile;
uniform float radius,width,gutter,meridian,weather,night,sectors,nativeWidth,nativeHeight,border,curve;
// Area of a unit pixel on the inside of the local tangent, including diagonal edges.
float coverage(float distance,vec2 normal){
  vec2 n=abs(normal);
  float a=max(n.x,n.y), b=min(n.x,n.y), side=(a+b)*.5;
  if(distance<=-side)return 0.;
  if(distance>=side)return 1.;
  if(b<.0001 || abs(distance)<=(a-b)*.5)return .5+distance/a;
  float remaining=side-abs(distance);
  float sliver=remaining*remaining/(2.*a*b);
  return distance<0.?sliver:1.-sliver;
}
vec4 ray(vec2 pixel,float footprint){
  float east=(pixel.x-width*.5)/radius;
  float up=-1.+(pixel.y-gutter)/radius;
  float rr=east*east+up*up,inside=(1.-sqrt(rr))*radius;
  float d=inside/density;
  if(d < -profile.x)return vec4(0.);
  float r=sqrt(rr);
  float covered=coverage(inside/footprint,vec2(east,up)/max(r,.0001));
  float uRim=(.5+clamp((d+profile.x)/(profile.x+profile.y),0.,1.)*(profile.z-1.))/profile.z;
  float warm=clamp((cos(meridian-1.81514242)-.40)/.57,0.,1.);
  vec4 dayRim=mix(texture2D(optical,vec2(uRim,1./6.)),texture2D(optical,vec2(uRim,.5)),warm);
  vec4 moonRim=texture2D(optical,vec2(uRim,5./6.));
  float sunward=(east+.22-.42*warm)/.22, silver=(east+.18)/.20;
  dayRim.a*=.30+.47*exp(-sunward*sunward);
  moonRim.a*=.13+.28*exp(-silver*silver);
  vec4 air=vec4(mix(dayRim.rgb*dayRim.a,moonRim.rgb*moonRim.a,night),mix(dayRim.a,moonRim.a,night));
  if(covered<=0.)return air;
  // Subpixels just outside the ideal radius still see part of the last surface texel.
  east/=max(1.,r);up/=max(1.,r);
  float z=sqrt(max(0.,1.-rr));
  float lat=asin(clamp(up*pitch.x+z*pitch.y,-1.,1.));
  float lon=atan(east,z*pitch.x-up*pitch.y)+meridian;
  float t=clamp((latitudeRange.x-lat)/(latitudeRange.x-latitudeRange.y),0.,1.);
  float projected=(opticalRange.x-(sin(lat)*pitch.x-cos(lat)*pitch.y))/(opticalRange.x-opticalRange.y);
  float v=clamp(mix(t,projected,curve),0.,1.), station=lon/6.28318530718*sectors+.5;
  float slot=mod(floor(station),6.);
  vec2 origin=vec2(mod(slot,2.),floor(slot/2.));
  vec2 piece=vec2((border+.5+fract(station)*nativeWidth)/(nativeWidth+2.*border),(.5+v*(nativeHeight-1.))/nativeHeight);
  vec2 uv=(origin+piece)/vec2(2.,3.);
  vec3 day=texture2D(dayFilm,uv).rgb,moon=texture2D(moonFilm,uv).rgb;
  vec2 sky=vec2(lon/6.28318530718+.5+weather,.50-lat/3.14159265359);
  float vapor=texture2D(clouds,sky).r,shadow=texture2D(clouds,sky+vec2(.0018,-.0014)).r;
  day=mix(day*(1.-.038*shadow),vec3(.96,.97,.96),vapor*.105);
  day=mix(day,vec3(.53,.83,.94),.22*pow(1.-z,8.));
  vec3 ground=mix(day*(1.-dayRim.a),moon*(1.-moonRim.a),night);
  return vec4(air.rgb+covered*ground,air.a+covered*(1.-air.a));
}
void main(){
  vec2 p=gl_FragCoord.xy;
  float distance=radius-length(vec2(p.x-width*.5,p.y-gutter-radius));
  vec4 ink;
  if(abs(distance)<max(2.,3.*density)){
    // Filter grazing photograph detail as well as the silhouette. Combine premultiplied samples.
    ink=.25*(ray(p+vec2(-.25,-.25),.5)+ray(p+vec2(.25,-.25),.5)+ray(p+vec2(-.25,.25),.5)+ray(p+vec2(.25,.25),.5));
  } else { ink=ray(p,1.); }
  gl_FragColor=vec4(ink.rgb/max(ink.a,.00001),ink.a);
}`;

function webGL(canvas: HTMLCanvasElement, images: OrbitImages): OrbitRenderer | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const f = images.index,
    tw = f.coreWidth + 2 * f.gutter;
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  if (max < Math.max(tw * SLOT_COLUMNS, (f.height * SLOT_COUNT) / SLOT_COLUMNS)) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const triangle = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const location = (k: string) => gl.getUniformLocation(program, k);
  const textures = ["dayFilm", "moonFilm", "clouds", "optical"].map((name, i) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (i === 3)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        f.limb.steps,
        3,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(images.limb),
      );
    else if (i === 2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images.cloud);
    else
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        tw * SLOT_COLUMNS,
        (f.height * SLOT_COUNT) / SLOT_COLUMNS,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(location(name), i);
    return tex;
  });
  gl.uniform2f(location("pitch"), Math.cos(PITCH), Math.sin(PITCH));
  gl.uniform2f(location("latitudeRange"), (f.north * Math.PI) / 180, (f.south * Math.PI) / 180);
  gl.uniform2f(
    location("opticalRange"),
    Math.sin((f.north * Math.PI) / 180 - PITCH),
    Math.sin((f.south * Math.PI) / 180 - PITCH),
  );
  gl.uniform3f(location("profile"), f.limb.outside, f.limb.inside, f.limb.steps);
  gl.uniform1f(location("nativeWidth"), f.coreWidth);
  gl.uniform1f(location("nativeHeight"), f.height);
  gl.uniform1f(location("border"), f.gutter);
  gl.uniform1f(location("sectors"), f.count);
  gl.uniform1f(location("curve"), f.curve);
  const yaw = location("meridian"),
    drift = location("weather"),
    blend = location("night");
  const slots: Record<FilmTheme, string[]> = { day: [], moon: [] };
  return {
    kind: "webgl",
    fps: 48,
    resize(view) {
      const scale = Math.min(window.devicePixelRatio || 1, Math.min(max, 4096) / view.width);
      canvas.width = Math.max(1, Math.round(view.width * scale));
      canvas.height = Math.max(1, Math.round(view.height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(location("width"), canvas.width);
      gl.uniform1f(location("radius"), view.radius * scale);
      gl.uniform1f(location("gutter"), RIM_PADDING * scale);
      gl.uniform1f(location("density"), scale);
    },
    paint(meridian, weather, night) {
      const sectors = images.window(meridian, night);
      if (!sectors) return false;
      for (const sector of sectors) {
        const slot = wrap(sector.n, SLOT_COUNT);
        for (const mode of ["day", "moon"] as const) {
          const tile = sector[mode];
          if (!tile || slots[mode][slot] === tile.id) continue;
          gl.activeTexture(mode === "day" ? gl.TEXTURE0 : gl.TEXTURE1);
          gl.texSubImage2D(
            gl.TEXTURE_2D,
            0,
            (slot % SLOT_COLUMNS) * tw,
            Math.floor(slot / SLOT_COLUMNS) * f.height,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            tile.image,
          );
          slots[mode][slot] = tile.id;
        }
      }
      gl.uniform1f(yaw, meridian);
      gl.uniform1f(drift, weather);
      gl.uniform1f(blend, night);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    dispose() {
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(triangle);
      gl.deleteProgram(program);
    },
  };
}

/** A graphics-context fallback samples the same native strips. Ray coordinates only change on resize. */
function software(canvas: HTMLCanvasElement, images: OrbitImages): OrbitRenderer {
  const ctx = canvas.getContext("2d")!;
  const f = images.index,
    tw = f.coreWidth + 2 * f.gutter,
    cw = images.cloud.naturalWidth,
    ch = images.cloud.naturalHeight;
  const clouds = rgba(images.cloud);
  let u = new Float32Array(),
    rows = new Int32Array(),
    vertical = new Float32Array(),
    cloudRow = new Int32Array(),
    haze = new Float32Array(),
    edge = new Int16Array(),
    covered = new Float32Array(),
    east = new Float32Array(),
    dayLight = new Float32Array(),
    moonLight = new Float32Array();
  let frame: ImageData;
  const ground: Array<Uint8ClampedArray | undefined> = [],
    rock: Array<Uint8ClampedArray | undefined> = [];
  return {
    kind: "canvas2d",
    fps: 24,
    resize(view) {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, 1920 / view.width);
      canvas.width = Math.max(1, Math.round(view.width * scale));
      canvas.height = Math.max(1, Math.round(view.height * scale));
      frame = ctx.createImageData(canvas.width, canvas.height);
      const n = canvas.width * canvas.height;
      u = new Float32Array(n);
      rows = new Int32Array(n).fill(-1);
      vertical = new Float32Array(n);
      cloudRow = new Int32Array(n);
      haze = new Float32Array(n);
      edge = new Int16Array(n).fill(-1);
      covered = new Float32Array(n);
      east = new Float32Array(canvas.width);
      dayLight = new Float32Array(canvas.width);
      moonLight = new Float32Array(canvas.width);
      for (let x = 0; x < east.length; x++) east[x] = ((x + 0.5) / scale - view.width / 2) / view.radius;
      for (let i = 0; i < n; i++) {
        const x = ((i % canvas.width) + 0.5) / scale,
          y = (Math.floor(i / canvas.width) + 0.5) / scale;
        const d = view.radius - Math.hypot(x - view.width / 2, y - view.centerY);
        if (d >= -f.limb.outside && d <= f.limb.inside)
          edge[i] = Math.round(((d + f.limb.outside) / (f.limb.inside + f.limb.outside)) * (f.limb.steps - 1));
        const length = view.radius - d;
        const fraction =
          d * scale >= 1
            ? 1
            : d * scale <= -1
              ? 0
              : pixelCoverage(d * scale, (x - view.width / 2) / length, (view.centerY - y) / length);
        if (!fraction) continue;
        covered[i] = fraction;
        const factor = d >= 0 ? 1 : (view.radius - 0.2 / scale) / length;
        const p = surfaceAt(
          view.width / 2 + (x - view.width / 2) * factor,
          view.centerY + (y - view.centerY) * factor,
          view,
        );
        if (!p) continue;
        const textureY = bandV(p.latitude, f) * (f.height - 1);
        rows[i] = Math.floor(textureY) * tw;
        vertical[i] = textureY - Math.floor(textureY);
        u[i] = (p.longitude / TURN) * f.totalWidth + f.coreWidth / 2;
        cloudRow[i] = Math.floor(Math.max(0, Math.min(ch - 1, (0.5 - p.latitude / Math.PI) * ch))) * cw;
        haze[i] = 0.22 * (1 - p.facing) ** 8;
        frame.data[i * 4 + 3] = 255;
      }
    },
    paint(meridian, weather, night) {
      const sectors = images.window(meridian, night);
      if (!sectors) return false;
      for (const sec of sectors) {
        const slot = wrap(sec.n, SLOT_COUNT);
        if (sec.day) ground[slot] = tilePixels(sec.day);
        if (sec.moon) rock[slot] = tilePixels(sec.moon);
      }
      const shift = (meridian / TURN) * f.totalWidth,
        cloudScale = cw / f.totalWidth;
      const warm = Math.max(0, Math.min(1, (Math.cos(meridian - 1.81514242) - 0.4) / 0.57));
      const lut = images.limb,
        steps = f.limb.steps;
      for (let x = 0; x < east.length; x++) {
        dayLight[x] = 0.3 + 0.47 * Math.exp(-(((east[x] + 0.22 - 0.42 * warm) / 0.22) ** 2));
        moonLight[x] = 0.13 + 0.28 * Math.exp(-(((east[x] + 0.18) / 0.2) ** 2));
      }
      for (let i = 0; i < rows.length; i++) {
        if (rows[i] < 0) {
          if (edge[i] < 0) continue;
          const base = edge[i] * 4,
            dus = base + steps * 4,
            lunar = base + steps * 8,
            column = i % canvas.width;
          const a = ((lut[base + 3] * (1 - warm) + lut[dus + 3] * warm) / 255) * dayLight[column] * (1 - night);
          const m = (lut[lunar + 3] / 255) * moonLight[column] * night;
          for (let k = 0; k < 3; k++)
            frame.data[i * 4 + k] =
              (a * (lut[base + k] * (1 - warm) + lut[dus + k] * warm) + m * lut[lunar + k]) / Math.max(0.0001, a + m);
          frame.data[i * 4 + 3] = (a + m) * 255;
          continue;
        }
        const x = u[i] + shift,
          ix = Math.floor(x),
          n = Math.floor(ix / f.coreWidth),
          slot = wrap(n, SLOT_COUNT);
        const a = (rows[i] + ix - n * f.coreWidth + f.gutter) * 4,
          dy = rows[i] < tw * (f.height - 1) ? tw * 4 : 0;
        const dx = x - ix,
          fy = vertical[i],
          w0 = (1 - dx) * (1 - fy),
          w1 = dx * (1 - fy),
          w2 = (1 - dx) * fy,
          w3 = dx * fy;
        const day = ground[slot],
          moon = rock[slot];
        const fog =
          night === 1
            ? 0
            : (clouds[
                (cloudRow[i] + wrap(Math.floor((x - f.coreWidth / 2) * cloudScale + (0.5 + weather) * cw), cw)) * 4
              ] /
                255) *
              0.105;
        for (let k = 0; k < 3; k++) {
          const q = a + k;
          let d = 0,
            m = 0;
          if (day && night < 1) {
            d = day[q] * w0 + day[q + 4] * w1 + day[q + dy] * w2 + day[q + dy + 4] * w3;
            d = d * (1 - fog) + 245 * fog;
            d = d * (1 - haze[i]) + (k === 0 ? 135 : k === 1 ? 212 : 239) * haze[i];
          }
          if (moon && night > 0) m = moon[q] * w0 + moon[q + 4] * w1 + moon[q + dy] * w2 + moon[q + dy + 4] * w3;
          if (edge[i] >= 0) {
            const base = edge[i] * 4,
              dus = base + steps * 4,
              lunar = base + steps * 8,
              column = i % canvas.width;
            const da = ((lut[base + 3] * (1 - warm) + lut[dus + 3] * warm) / 255) * dayLight[column];
            const ma = (lut[lunar + 3] / 255) * moonLight[column];
            const area = covered[i],
              air = da * (1 - night) + ma * night,
              alpha = air + area * (1 - air);
            d = area * d * (1 - da) + (lut[base + k] * (1 - warm) + lut[dus + k] * warm) * da;
            m = area * m * (1 - ma) + lut[lunar + k] * ma;
            frame.data[i * 4 + k] = (d * (1 - night) + m * night) / Math.max(0.00001, alpha);
            if (k === 0) frame.data[i * 4 + 3] = 255 * alpha;
            continue;
          }
          frame.data[i * 4 + k] = d * (1 - night) + m * night;
        }
      }
      ctx.putImageData(frame, 0, 0);
      return true;
    },
    dispose() {
      canvas.width = 0;
      ground.length = 0;
      rock.length = 0;
    },
  };
}
export function mountRenderer(host: HTMLDivElement, images: OrbitImages, forceSoftware = false) {
  let canvas = document.createElement("canvas");
  let renderer = forceSoftware ? null : webGL(canvas, images);
  if (!renderer) {
    canvas = document.createElement("canvas");
    renderer = software(canvas, images);
  }
  host.replaceChildren(canvas);
  const rect = host.getBoundingClientRect();
  renderer.resize(createView(rect.width, rect.height));
  return renderer;
}
