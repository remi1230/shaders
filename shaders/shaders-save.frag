#version 300 es

precision highp float;

out vec4 fragColor;

uniform vec2 iResolution;
uniform vec2 iMouse;
uniform float iTime;

#define FRAG_SETUP \
    float PI  = 3.14159265359; \
    vec2 pos  = gl_FragCoord.xy; \
    vec2 mpos = iMouse.xy; \
    vec2 m   = (mpos * 2.0 - iResolution) / iResolution.y; \
    float dm = length(m); \
    float mx = m.x; \
    float my = 1.0 - m.y; \
    vec2 uv  = (pos * 2.0 - iResolution) / iResolution.y; \
    vec2 uvn = normalize(uv); \
    float d  = length(uv); \
    float ds = d*9./16.; \
    float w  = iResolution.x; \
    float h  = iResolution.y; \
    vec2  c  = vec2 (w/2.0, h/2.0); \
    vec2  o  = vec2(0.0, 0.0); \
    float t  = iTime; \
    float T  = 2.0*abs(mod(t * 0.5, 2.0) - 1.0)-1.0; \
    float x  = uv.x; \
    float y  = uv.y; \
    float xp = pos.x / iResolution.x; \
    float yp = pos.y / iResolution.y; \
    float xn = -xp; \
    float yn = -yp; \
    float xpos = pos.x; \
    float ypos = pos.y; \
    vec2 uvpos = vec2(pos.x - c.x, pos.y - c.y); \
    float dpos = length(uvpos); \
    float invd        = 1.0-d; \
    float invds       = 1.0-ds; \
    float angle       = atan(uv.y, uv.x); \
    float pixelID     = pos.y * iResolution.x + pos.x; \
    float totalPixels = iResolution.x * iResolution.y; \
    float pxid        = pixelID / totalPixels;

float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;

    for(int i = 0; i < 5; i++) {
        value += amplitude * noise(p * frequency);
        frequency *= 2.0;
        amplitude *= 0.5;
    }
    return value;
}

//Tunel du nuages
void main() {
    FRAG_SETUP

    vec3 col = vec3(ds)*fbm(-uvn*t+uv);

    col.xy = col.xz*1.3;
    

    fragColor = (vec4(col, 1.0));
}



/**
 * Dessine un cercle creux (anneau) avec des bords antialiasés
 * 
 * @param uv - Coordonnées UV du fragment (généralement entre 0 et 1)
 * @param center - Position du centre du cercle par rapport au centre du canvas
 * @param radius - Rayon extérieur du cercle
 * @param thickness - Épaisseur du trait du cercle
 * @param smoothOuter - Douceur/flou du bord extérieur (plus grand = plus flou)
 * @param smoothInner - Douceur/flou du bord intérieur (plus grand = plus flou)
 * @returns Valeur entre 0 et 1 représentant l'intensité du cercle creux
 * 
 * @example
 * // Cercle fin et net
 * float circle = hollowCircle(uv, vec2(0.5, 0.5), 0.3, 0.02, 0.005, 0.005);
 * 
 * @example
 * // Cercle épais avec bords doux
 * float circle = hollowCircle(uv, vec2(0.3, 0.7), 0.2, 0.08, 0.03, 0.03);
 */
float hollowCircle(vec2 uv, vec2 center, float radius, float thickness, float smoothOuter, float smoothInner) {
    vec2 centeredCenter = center - 0.0;

    // Distance du point courant au centre du cercle
    float d = distance(uv, centeredCenter);
    
    // Rayon extérieur et intérieur
    float outerRadius = radius;
    float innerRadius = radius - thickness;
    
    // Bord extérieur : 1 à l'intérieur, 0 à l'extérieur
    float outer = 1.0 - smoothstep(outerRadius - smoothOuter, outerRadius + smoothOuter, d);
    
    // Bord intérieur : 0 à l'intérieur, 1 à l'extérieur
    float inner = smoothstep(innerRadius - smoothInner, innerRadius + smoothInner, d);
    
    // Combinaison : on multiplie pour garder seulement l'anneau
    return outer * inner;
}

void main() {
    FRAG_SETUP

    vec3 col = vec3(0.0);

    for(float i = 0.0; i < 3.0; i+=0.1){
        col += hollowCircle(uv, vec2(0.5*cos(2.0*t*i), 0.5*sin(2.0*t-i)), 0.2*i, 0.02, 0.05, 0.01);
    }

    fragColor = vec4(col, 1.0);
}
