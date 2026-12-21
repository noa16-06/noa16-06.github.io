// One place per [data-stop] section, in page order. `side` puts the exhibit
// opposite the text panel (1 = right, -1 = left); `stills` are the numbers of
// the landscape and portrait fallback images.
export const places = [
  { title: "Atomic model", side: 1, stills: [0, 6], inks: ["#070e21", "#183c6a", "#31b9d1", "#ebffdf"] },
  { title: "Double helix", side: -1, stills: [1, 7], inks: ["#180f26", "#592659", "#ed7998", "#fff1c8"] },
  { title: "Binary tree", side: 1, stills: [2, 8], inks: ["#061811", "#125341", "#6fdc93", "#efffd9"] },
  { title: "Padlock", side: 1, stills: [14, 15], inks: ["#171305", "#594912", "#ecc949", "#fffbe0"] },
  { title: "Server rack", side: -1, stills: [3, 9], inks: ["#1e100c", "#75321d", "#ff9348", "#fff1ce"] },
  { title: "Geometry lab", side: 1, stills: [4, 10], inks: ["#100c2b", "#393587", "#a099ff", "#faf1ff"] },
  { title: "Satellite link", side: -1, stills: [5, 11], inks: ["#081522", "#20496d", "#62c7ed", "#fff0cd"] },
];

export const screenVertex = `
  varying vec2 coord;
  void main() {
    coord = position.xy * .5 + .5;
    gl_Position = vec4(position.xy, 1., 1.);
  }
`;

export const background = `
  varying vec2 coord;
  uniform mat4 worldRay;
  uniform vec3 eye, light;
  uniform float seconds, place, power, angle;

  float hash(vec2 p) {
    vec3 n = fract(p.xyx * vec3(.1031, .11369, .13787));
    n += dot(n, n.yzx + 19.19);
    return fract((n.x+n.y)*n.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }

  float cloud(vec2 p) {
    return noise(p)*.54 + noise(p*2.1)*.27 + noise(p*4.3)*.13 + noise(p*9.1)*.06;
  }

  float floorGrid(vec3 d) {
    float depth = eye.y / max(.001, -d.y);
    vec2 p = (eye.xz + d.xz * depth) / 4.;
    vec2 line = abs(fract(p + .5) - .5);
    float grid = 1.-smoothstep(.0,.015+depth*.00055,min(line.x,line.y));
    float pulse = exp(-12.*abs(fract(p.y*.09+seconds*.43)-.5));
    float trace = step(.87, hash(vec2(floor(p.x),0.))) * step(line.x,.04);
    return (.55*grid + trace*pulse*.85) * exp(-depth*.009);
  }

  void main() {
    vec3 d = normalize((worldRay*vec4(coord*2.-1.,1.,1.)).xyz);
    vec2 uv = vec2(atan(d.x,-d.z),d.y);
    vec2 p = uv * vec2(3.,7.) + vec2(seconds*.017,eye.z*.002);
    float mist = cloud(p + cloud(p*.59));
    float c = .014 + .32*smoothstep(.33,.86,mist);
    float star = hash(floor(uv*244.));
    c += step(.996,star)*(.63+.27*sin(seconds*1.7+star*7000.));
    float glow = length(d-normalize(light-eye));
    c += (.23+power*.55)*exp(-glow*6.);
    if (d.y < 0.) c = mix(c,.045 + floorGrid(d),smoothstep(.0,.27,-d.y));
    gl_FragColor = vec4(vec3(c),1.);
  }
`;

export const objectVertex = `
  attribute vec2 surface;
  varying float value;
  varying float distanceToEye;
  uniform float seconds, angle, power;
  mat2 rotate2(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }

  void main() {
    vec3 p = position;
    float tone = surface.x;
    float kind = surface.y;
    if (kind >= 1. && kind <= 4.) {
      p.y -= 18.;
      if (kind >= 2.) {
        float track = kind-2.;
        float t = angle*4. + track*2.35;
        p.xy += rotate2(track*1.047198)*vec2(14.*cos(t),4.7*sin(t));
        p.z += 6.*sin(t);
      }
      p.xy = rotate2(angle*.29)*p.xy;
      p.xz = rotate2(.32*sin(angle))*p.xz;
      p.y += 18.;
      tone += .27*power;
    } else if (kind == 5.) {
      p.z += 90.;
      p.xz = rotate2(seconds*.52)*p.xz;
      p.xy = rotate2(-.36)*(p.xy-vec2(0.,18.))+vec2(0.,18.);
      p.z -= 90.;
    } else if (kind == 6.) {
      tone += .58*pow(max(0.,cos(p.y*.21+seconds*2.4)),6.);
    } else if (kind == 7. || kind == 8.) {
      if (kind == 8.) tone *= .62+.38*sin(seconds*4.+p.x*3.+p.y);
      p.xz = rotate2(-.46)*vec2(p.x,p.z+360.)-vec2(0.,360.);
    } else if (kind == 9.) {
      p.xy = rotate2(seconds*.1)*(p.xy-vec2(0.,18.))+vec2(0.,18.);
    } else if (kind == 10.) {
      p.xy = rotate2(.41+.12*sin(seconds*.6))*(p.xy-vec2(0.,18.))+vec2(0.,18.);
      p.xz = rotate2(.33*sin(seconds*.4))*vec2(p.x,p.z+540.)-vec2(0.,540.);
    } else if (kind == 11.) {
      p.xz = rotate2(.42+.3*sin(seconds*.5))*vec2(p.x,p.z+270.)-vec2(0.,270.);
    }
    vec4 view = modelViewMatrix * vec4(p,1.);
    distanceToEye = -view.z;
    value = tone;
    gl_Position = projectionMatrix * view;
  }
`;

export const objectFragment = `
  varying float value, distanceToEye;
  void main() {
    float alpha = smoothstep(7.,23.,distanceToEye)*(1.-smoothstep(66.,97.,distanceToEye));
    if (alpha < .01) discard;
    gl_FragColor = vec4(vec3(value), alpha);
  }
`;

export const post = `
  varying vec2 coord;
  uniform sampler2D source;
  uniform vec2 beacon;
  uniform float strength, blend;
  uniform vec3 fromInk[4], toInk[4];

  float bayer2(vec2 p) {
    vec2 b = mod(floor(p),2.);
    return 2.*abs(b.x-b.y)+b.y;
  }

  float bayer8(vec2 p) {
    return (16.*bayer2(p)+4.*bayer2(p*.5)+bayer2(p*.25)+.5)/64.;
  }

  void main() {
    float l = texture2D(source,coord).r;
    vec2 delta = (beacon-coord)/14.;
    vec2 p = coord;
    float rays = 0., weight = 1.;
    for (int i=0; i<14; i++) {
      p += delta;
      rays += smoothstep(.7,1.,texture2D(source,p).r)*weight;
      weight *= .88;
    }
    vec2 q = coord-.5;
    l = (l + rays*.095*strength)*(1.-dot(q,q)*.68);
    float v = pow(clamp(l,0.,1.),.92)*3.;
    int ink = int(min(3.,floor(v)+step(bayer8(gl_FragCoord.xy),fract(v))));
    gl_FragColor = vec4(mix(fromInk[ink],toInk[ink],blend),1.);
  }
`;
