#version 300 es

precision highp float;

out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_time;

#define FRAG_SETUP \
    vec2 pos = gl_FragCoord.xy; \
    vec2 uv  = (pos * 2.0 - u_resolution) / u_resolution.y; \
    float d  = length(uv); \
    float t  = u_time; \
    float x  = pos.x / u_resolution.x; \
    float y  = pos.y / u_resolution.y; \
    float xn = 0.5*uv.x+0.5; \
    float yn = 0.5*uv.y+0.5; \
    float invd        = 1.0-d; \
    float angle       = atan(uv.y, uv.x); \
    float pixelID     = pos.y * u_resolution.x + pos.x; \
    float totalPixels = u_resolution.x * u_resolution.y; \
    float pxid        = pixelID / totalPixels;

float pcos(float val){ return 0.5 + cos(val)/2.0; }
float psin(float val){ return 0.5 + sin(val)/2.0; }
float tcos(float speed){ return pcos(speed * u_time); }
float tsin(float speed){ return psin(speed * u_time); }

vec2 getuv(){
    return (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
}

float tcosd(float speed){
    vec2 uv = getuv();
    float d  = length(uv);
    return pcos(speed* u_time * d);
}

float tsind(float speed){
    vec2 uv = getuv();
    float d  = length(uv);
    return psin(speed* u_time * d);
}

float circle(float size){
    return step(length(getuv()), size);
}
float square(float size){
    vec2 uv = getuv();
    return step(max(abs(uv.x), abs(uv.y)), size);
}
float cross(float size){
    vec2 uv = getuv();
    return step(min(abs(uv.x), abs(uv.y)), size);
}
float spiral(float size){
    vec2 uv     = getuv();
    float angle = atan(uv.y, uv.x);
    return sin(angle * (size/2.0) + length(uv) * size);
}
float rays(float nb){
    vec2 uv = getuv();
    return abs(sin(atan(uv.y, uv.x) * nb));
}
float ntime(float coeff){
    return fract(u_time / coeff);
}
float dc(float offsetx, float offsety, float finalOffset){
    vec2 pos = gl_FragCoord.xy;
    vec2 uv = getuv();
    
    uv.x -= offsetx;
    uv.y -= offsety;

    return length(uv - finalOffset);
}    

vec2 rotated(vec2 uv, float c){
    float t = u_time;
    return vec2(
        uv.x * cos(c*t) - uv.y * sin(c*t),
        uv.x * sin(c*t) + uv.y * cos(c*t)
    );
}
vec2 zoom(float speed, float offsetCenter){
    vec2 uv = getuv();
    return uv * (offsetCenter + sin(speed*u_time));
}
vec2 grid(float nbCases){
    vec2 uv = getuv();
    return fract(0.5 * uv * nbCases);
}
vec2 fisheye(float speed, float offsetCenter){
    vec2 uv = getuv();
    return uv * (offsetCenter + length(uv) * speed);
}
vec2 wave(float hertz, float amplitude){
    vec2 uv = getuv();
    return uv + uv * sin(length(uv) * hertz*100.0 - u_time) * amplitude*100.0;
}

vec3 palette(float t) {
    vec3 a = vec3(0.5, 0.5, 0.5);  // Offset
    vec3 b = vec3(0.5, 0.5, 0.5);  // Amplitude
    vec3 c = vec3(1.0, 1.0, 1.0);  // Fréquence
    vec3 d = vec3(0.263, 0.416, 0.557); // Phase
    
    return a + b * cos(6.28318 * (c * t + d));
}

vec3 heatmap(float t) {
    // Bleu → Cyan → Vert → Jaune → Rouge
    vec3 cold = vec3(0.0, 0.0, 1.0);
    vec3 hot = vec3(1.0, 0.0, 0.0);
    return mix(cold, hot, t);
}

vec3 rainbow(float t) {
    float r = abs(sin(t * 6.28 + 0.0)) ;
    float g = abs(sin(t * 6.28 + 2.09));
    float b = abs(sin(t * 6.28 + 4.19));
    return vec3(r, g, b);
}

/**********SDF**********/
float sdSphere(vec3 p, vec3 center, float radius) {
    return length(p - center) - radius;
}

float map(vec3 p) {
    vec3 sphereCenter = vec3(0.0, 0.0, 5.0);
    float sphereRadius = 1.0;
    return sdSphere(p, sphereCenter, sphereRadius);
}

// Algorithme de ray marching
float rayMarch(vec3 ro, vec3 rd) {
    float t = 0.0;
    
    for(int i = 0; i < 100; i++) {
        vec3 p = ro + rd * t;  // Position actuelle le long du rayon
        float d = map(p);       // Distance à la surface
        
        if(d < 0.001) break;    // On a touché la surface
        
        t += d;                 // On avance de la distance retournée
        
        if(t > 100.0) break;    // Trop loin
    }
    
    return t;
}

vec3 calcNormal(vec3 p) {
    float eps = 0.001;
    vec2 e = vec2(eps, 0.0);
    
    return normalize(vec3(
        map(p + e.xyy) - map(p - e.xyy),
        map(p + e.yxy) - map(p - e.yxy),
        map(p + e.yyx) - map(p - e.yyx)
    ));
}

void main() {
    FRAG_SETUP

    // Configuration du zoom et offset pour explorer la fractale
    float zoom = 0.5 + 0.3 * sin(t * 0.2);
    vec2 offset = vec2(-0.5, 0.0);
    
    // Position dans l'espace complexe de Mandelbrot
    vec2 c = uv * zoom + offset;
    
    vec2 z = c;
    float iterations = 0.0;
    const float maxIter = 100.0;
    
    // Algorithme de la fractale de Mandelbrot
    for(float i = 0.0; i < maxIter; i++) {
        // Formule : z = z² + c
        z = vec2(
            z.x * z.x - z.y * z.y,
            2.0 * z.x * z.y
        ) + c;
        
        // Si le point diverge (s'échappe à l'infini)
        if(length(z) > 2.0) break;
        
        iterations++;
    }
    
    // Smooth iterations pour éviter les bandes
    float smooth_iter = iterations - log2(log2(length(z)));
    float norm = smooth_iter / maxIter;
    
    vec3 col = vec3(0.0);
    
    if(iterations < maxIter) {
        // Points qui divergent : on les colore
        
        // Méthode 1 : Palette animée
        col = palette(norm * 3.0 + t * 0.1);
        
        // Méthode 2 : Mélange avec rainbow
        vec3 col2 = rainbow(norm * 2.0 - t * 0.05);
        col = mix(col, col2, 0.5);
        
        // Bandes de couleur animées
        col *= 0.5 + 0.5 * sin(norm * 20.0 + t);
        
        // Effet de brillance sur les contours
        col += 0.2 * exp(-10.0 * abs(fract(norm * 10.0) - 0.5));
        
    } else {
        // Points qui convergent (intérieur de Mandelbrot) : noir/bleu foncé
        col = vec3(0.0, 0.0, 0.05 + 0.05 * sin(t));
    }
    
    // Vignette pour l'esthétique
    col *= 1.0 - 0.3 * length(uv);
    
    fragColor = vec4(col, 1.0);
}

// Version alternative : Fractale récursive avec vos fonctions
/*
void main() {
    FRAG_SETUP

    vec2 uv1 = uv;
    vec3 col = vec3(0.0);
    vec3 finalColor = vec3(0.0);
    
    for(float i = 0.0; i < 4.0; i++) {
        float dist = 0.0;
        
        for(float j = 0.0; j < 3.0; j++) {
            // Rotation et fractionnement
            uv = rotated(fract(uv * 2.0) - 0.5, i * j * 0.1);
            
            // Calcul de distance
            dist += length(uv) * (1.0 + i * 0.1);
            
            // Coloration basée sur la distance
            col += palette(dist - t * 0.3 + i * 0.2);
        }
        
        // Accumulation avec facteur d'échelle
        finalColor += col * dist * 0.1;
    }
    
    finalColor *= 0.5;
    gl_FragColor = vec4(finalColor, 1.0);
}
*/