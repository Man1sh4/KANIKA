import{V as p,s as h,M as f,t as d,S as m,p as u,C as v,K as g}from"./three.core-CkziOImI.js";function x(c){const t={zenith:{value:new h},horizon:{value:new h},light:{value:new h},sun:{value:new p},time:{value:0},clarity:{value:1}},a=new f(new d(1,32,20),new m({side:u,depthWrite:!1,uniforms:t,vertexShader:`
      varying vec3 dir;
      void main() {
        dir = position;
        gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.)).xyww;
      }
    `,fragmentShader:`
      varying vec3 dir;
      uniform vec3 zenith, horizon, light, sun;
      uniform float time, clarity;
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * .1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
                   mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
      }
      void main() {
        vec3 ray = normalize(dir);
        float h = max(0., ray.y);
        float d = length(ray-sun);
        vec3 color = mix(horizon, zenith, 1.-exp(-h*4.8));
        color += light * clarity * (0.16*exp(-d*3.) + .55*exp(-d*12.) + 5.*(1.-smoothstep(.017,.021,d)));
        if (h > .005) {
          float night = 1.-smoothstep(.014,.075, zenith.b);
          vec2 p = ray.xz / (h+.12) * vec2(2.,3.8) + time*.007;
          float clouds = noise(p)*.53 + noise(p*2.2)*.27 + noise(p*4.8)*.14 + noise(p*10.1)*.06;
          float density = smoothstep(.42,.75,clouds)*smoothstep(.005,.14,h);
          color = mix(color, horizon*.6 + light*(.32+clouds)*(1.-night*.97), density*.72);
          vec2 stars = ray.xz/(h+1.) * 380.;
          color += night*step(.992,hash(floor(stars)))*(1.-smoothstep(.06,.36,length(fract(stars)-.5)))*clarity;
        }
        gl_FragColor = vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}));return a.frustumCulled=!1,a.renderOrder=10,c.add(a),(o,e,i,r=1)=>{o.background instanceof h&&t.zenith.value.copy(o.background),o.fog&&t.horizon.value.copy(o.fog.color),t.light.value.copy(e.color).multiplyScalar(e.intensity*.6),t.sun.value.subVectors(e.position,e.target.position).normalize(),t.time.value=i,t.clarity.value=r}}function z(c,t=c,a=!1){const o=document.createElement("canvas");o.width=o.height=256;const e=o.getContext("2d"),i=e.createImageData(256,256);let r=7781;for(let s=0;s<i.data.length;s+=4){r=Math.imul(r,1664525)+1013904223>>>0;const l=152+(r>>>25);i.data.set([l,l,l,255],s)}if(e.putImageData(i,0,0),a){e.strokeStyle="#333",e.lineWidth=2,e.strokeRect(0,0,256,256),e.strokeStyle="#eee",e.lineWidth=1,e.strokeRect(3,3,250,250);for(const s of[11,245])for(const l of[11,245])e.fillRect(s-2,l-2,4,4)}const n=new v(o);return n.wrapS=n.wrapT=g,n.repeat.set(c,t),n.anisotropy=4,n}export{x as a,z as s};
