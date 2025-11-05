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

float pcos(float val){ return 0.5 + cos(val)/2.0; }
float psin(float val){ return 0.5 + sin(val)/2.0; }
float tcos(float speed){ return pcos(speed * iTime); }
float tsin(float speed){ return psin(speed * iTime); }

vec2 getuv(){
    return (gl_FragCoord.xy * 2.0 - iResolution) / iResolution.y;
}

float tcosd(float speed){
    vec2 uv = getuv();
    float d  = length(uv);
    return pcos(speed* iTime * d);
}

float tsind(float speed){
    vec2 uv = getuv();
    float d  = length(uv);
    return psin(speed* iTime * d);
}

/** 
* Module le temps avec une fonction sinusoïdale
* @param val valeur à moduler
* @param timeCoeff coefficient de temps (vitesse)
* @param phase décalage de phase
*/
float nt(float val, float timeCoeff, float phase){
    return psin(val*mod(iTime, 6.28318*timeCoeff) + phase);
}

/**
* Dessine un cercle
* @param size La taille du cercle
*/
float circle(float size){
    return step(length(getuv()), size);
}

/**
* Dessine un carré
* @param size La taille du carré
*/
float square(float size){
    vec2 uv = getuv();
    return step(max(abs(uv.x), abs(uv.y)), size);
}

/**
* Dessine une croix
* @param size La taille de la croix
*/
float cross(float size){
    vec2 uv = getuv();
    return step(min(abs(uv.x), abs(uv.y)), size);
}

/**
* Dessine une spirale
* @param size La taille de la spirale
*/
float spiral(float size){
    vec2 uv     = getuv();
    float angle = atan(uv.y, uv.x);
    return sin(angle * (size/2.0) + length(uv) * size);
}

/**
* Dessine des rayons à partir du centre
* @param nb Le nombre de cercles
*/
float rays(float nb){
    vec2 uv = getuv();
    return abs(sin(atan(uv.y, uv.x) * nb));
}

/**
* Retourne en cycle la variable uniform iTime
* @param coeff Le coefficient de cycle
*/
float ntime(float coeff){
    return fract(iTime / coeff);
}

/**
* Décale le centre pour retourner la distance entre le point et ce centre décalé
* @param offsetx le décalage en X
* @param offsety le décalage en y
* @param finalOffset le décalage du vecteur renvoyé
*/
float dc(float offsetx, float offsety, float finalOffset){
    vec2 pos = gl_FragCoord.xy;
    vec2 uv = getuv();
    
    uv.x -= offsetx;
    uv.y -= offsety;

    return length(uv - finalOffset);
}

/**
* Retourne des valeurs selon un cycle
* @param maxValue La valeur maximale du cycle
* @param duration Temps en secondes pour un cycle complet (0→max→0)
*/
float cycle(float maxValue, float duration) {
    float t = iTime;
    float phase = mod(t / duration, 2.0); // 0→2
    float triangle = abs(phase - 1.0); // 0→1→0
    return triangle * maxValue; // 0→maxValue→0
}

/**
* Calcule une puissance de la longueur d'un vecteur
* @param v Le vecteur
* @param p La puissance
*/
float powlv(vec2 v, float p){
    return pow(length(v), p);
}

/**
* Calcule une puissance d'un vecteur
* @param v Le vecteur
* @param p La puissance
* @return Le vecteur avec p.x et p.y élevés à la puissance p
*/
vec2 powv(vec2 v, float p){
    return vec2(pow(v.x, p), pow(v.y, p));
}

/**
 * Implémente une puissance « signée » qui force toujours un résultat réel et qui conserve le signe de val, même pour des valeurs négatives avec des exposants décimaux ou pairs
 * @param val La base de la puissance
 * @param p L'exposant de la puissance
 * @returns Le résultat de la puissance
 */
float cpow(float val, float p) {
    return sign(val) * pow(abs(val), p);
}

// Version vec2 avec exposants vec2
vec2 cpow(vec2 val, vec2 p) {
    return sign(val) * pow(abs(val), p);
}

// Version vec2 avec exposant scalaire (bonus)
vec2 cpow(vec2 val, float p) {
    return sign(val) * pow(abs(val), vec2(p));
}

// Version vec3 avec exposants vec3
vec3 cpow(vec3 val, vec3 p) {
    return sign(val) * pow(abs(val), p);
}

// Version vec3 avec exposant scalaire (bonus)
vec3 cpow(vec3 val, float p) {
    return sign(val) * pow(abs(val), vec3(p));
}

// Version vec4 avec exposants vec4
vec4 cpow(vec4 val, vec4 p) {
    return sign(val) * pow(abs(val), p);
}

// Version vec4 avec exposant scalaire (bonus)
vec4 cpow(vec4 val, float p) {
    return sign(val) * pow(abs(val), vec4(p));
}

/**
* Calcule le modulo de la longueur d'un vecteur
* @param v Le vecteur
* @param modulo Le modulo
*/
float modlv(vec2 v, float modulo){
    return mod(length(v), modulo);
}

/**
* Calcule le modulo d'un vecteur
* @param v Le vecteur
* @param modulo Le modulo
*/
vec2 modv(vec2 v, float modulo){
    return vec2(mod(v.x, modulo), mod(v.y, modulo));
}

/**
* Calcule le modulo d'un vecteur
* @param v Le vecteur
* @param modulo Le modulo
*/
vec2 modv(vec2 v, vec2 modulo){
    return vec2(mod(v.x, modulo.x), mod(v.y, modulo.y));
}

/**
* Retourne le vecteur uv rotationné selon un angle et en fonction du temps par rapport au centre du canvas
* @param uv Le vecteur uv
* @param c L'angle de rotation
*/
vec2 rottime(vec2 uv, float c){
    float t = iTime;
    return vec2(
        uv.x * cos(c*t) - uv.y * sin(c*t),
        uv.x * sin(c*t) + uv.y * cos(c*t)
    );
}

/**
* Retourne le vecteur p rotationné par rapport au centre du canvas
* @param p Le vecteur a rotationné
* @param angle L'angle de rotation
*/
vec2 rot(vec2 p, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return vec2(
        p.x * c - p.y * s,
        p.x * s + p.y * c
    );
}

/**
* Retourne le vecteur p rotationné par rapport au centre du canvas
* @param p Le vecteur a rotationné
* @param p2 L'angle de rotation pour une rotation de p2.x, puis p2.y
*/
vec2 rot(vec2 p, vec2 p2) {
    p = rot(p, p2.x);

    return rot(p, p2.y);
}

float cfract(float val){
    return fract(abs(val));
}
vec2 cfract(vec2 val) {
    return fract(abs(val));
}
vec3 cfract(vec3 val) {
    return fract(abs(val));
}
vec4 cfract(vec4 val) {
    return fract(abs(val));
}

/**
* Zoom sur uv en fonction du temps
* @param speed La vitesse du zoom
* @param offsetCenter La phase
*/
vec2 zoom(float speed, float offsetCenter){
    vec2 uv = getuv();
    return uv * (offsetCenter + sin(speed*iTime));
}

/**
* Dessiner une grille
* @param nbCases Le nombre de cases
*/
vec2 grid(float nbCases){
    vec2 uv = getuv();
    return fract(0.5 * uv * nbCases);
}

/**
* Dessiner une forme en oeil de poisson
* @param speed La vitesse du zoom
* @param offsetCenter La phase
*/
vec2 fisheye(float speed, float offsetCenter){
    vec2 uv = getuv();
    return uv * (offsetCenter + length(uv) * speed);
}

/**
* Créer des vagues
* @param hertz La fréqence
* @param amplitude L'amplitude des vagues
*/
vec2 wave(float hertz, float amplitude){
    vec2 uv = getuv();
    return uv + uv * sin(length(uv) * hertz*100.0 - iTime) * amplitude*100.0;
}

/**
* Créer une palette de couleurs en retournant un vecteur3 
* @param t Habituellement le temps
*/
vec3 palette(float t) {
    vec3 a = vec3(0.5, 0.5, 0.5);  // Offset
    vec3 b = vec3(0.5, 0.5, 0.5);  // Amplitude
    vec3 c = vec3(1.0, 1.0, 1.0);  // Fréquence
    vec3 d = vec3(0.263, 0.416, 0.557); // Phase
    
    return a + b * cos(6.28318 * (c * t + d));
}

/**
* Créer une palette de couleurs de type hitmap en retournant un vecteur3 
* @param t Habituellement le temps
*/
vec3 heatmap(float t) {
    // Bleu → Cyan → Vert → Jaune → Rouge
    vec3 cold = vec3(0.0, 0.0, 1.0);
    vec3 hot = vec3(1.0, 0.0, 0.0);
    return mix(cold, hot, t);
}

/**
* Créer une palette de couleurs arc-en-ciel en retournant un vecteur3 
* @param t Habituellement le temps
*/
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

// ============================================
// 1. METABALLS - Effet de fusion liquide
// ============================================

float metaball(vec2 p, vec2 center, float radius) {
    float d = length(p - center);
    return radius / (d * d + 0.001);
}

vec3 metaballsEffect(vec2 uv) {
    float t = iTime;
    
    // Plusieurs metaballs animées
    vec2 ball1 = vec2(sin(t * 0.5) * 0.3, cos(t * 0.7) * 0.3);
    vec2 ball2 = vec2(cos(t * 0.3) * 0.4, sin(t * 0.5) * 0.2);
    vec2 ball3 = vec2(sin(t * 0.8) * 0.2, cos(t * 0.4) * 0.4);
    vec2 ball4 = vec2(cos(t * 0.6) * 0.3, sin(t * 0.9) * 0.3);
    
    float value = 0.0;
    value += metaball(uv, ball1, 0.15);
    value += metaball(uv, ball2, 0.12);
    value += metaball(uv, ball3, 0.10);
    value += metaball(uv, ball4, 0.18);
    
    // Seuil pour la forme liquide
    float threshold = 1.5;
    float liquid = smoothstep(threshold - 0.1, threshold + 0.1, value);
    
    // Coloration avec gradient
    vec3 color1 = vec3(0.1, 0.4, 0.8);
    vec3 color2 = vec3(0.0, 0.8, 0.9);
    vec3 color = mix(color1, color2, value * 0.5);
    
    // Highlight
    float highlight = pow(max(value - threshold, 0.0), 2.0) * 3.0;
    color += vec3(highlight);
    
    return color * liquid;
}

// ============================================
// 2. VAGUES ONDULANTES
// ============================================

vec3 wavesEffect(vec2 uv) {
    float t = iTime;
    
    // Vagues superposées
    float wave1 = sin(uv.x * 10.0 + t * 2.0) * 0.5 + 0.5;
    float wave2 = sin(uv.y * 8.0 - t * 1.5) * 0.5 + 0.5;
    float wave3 = sin((uv.x + uv.y) * 6.0 + t) * 0.5 + 0.5;
    
    float waves = (wave1 + wave2 + wave3) / 3.0;
    
    // Ondulations circulaires
    float dist = length(uv);
    float ripple = sin(dist * 15.0 - t * 3.0) * 0.5 + 0.5;
    ripple *= smoothstep(1.0, 0.0, dist);
    
    float liquid = waves * 0.7 + ripple * 0.3;
    
    // Couleurs
    vec3 color = mix(
        vec3(0.1, 0.2, 0.5),
        vec3(0.3, 0.7, 1.0),
        liquid
    );
    color = mix(color, vec3(0.8, 0.9, 1.0), pow(liquid, 3.0));
    
    return color;
}

// ============================================
// 3. DISTORSION RÉFRACTIVE (à travers l'eau)
// ============================================

vec3 refractiveEffect(vec2 uv) {
    float t = iTime * 0.5;
    
    // Distorsion avec FBM
    vec2 distortion = vec2(
        fbm(uv * 5.0 + t) * 0.05,
        fbm(uv * 5.0 - t) * 0.05
    );
    
    vec2 distortedUV = uv + distortion;
    
    // Pattern derrière
    float pattern = sin(distortedUV.x * 20.0) * sin(distortedUV.y * 20.0);
    pattern = pattern * 0.5 + 0.5;
    
    // Caustiques (lumière à travers l'eau)
    float caustic = pow(pattern, 0.5);
    
    vec3 color = vec3(0.2, 0.5, 0.8) * caustic;
    color += vec3(0.8, 0.9, 1.0) * pow(caustic, 4.0);
    
    return color;
}

// ============================================
// 4. GOUTTES QUI TOMBENT
// ============================================

float drop(vec2 uv, vec2 center, float t) {
    float dist = length(uv - center);
    
    // Goutte qui tombe
    float fallSpeed = 2.0;
    float y = center.y + t * fallSpeed;
    float splash = max(0.0, 1.0 - abs(uv.y - y) * 10.0);
    
    // Onde lors de l'impact
    float ripple = 0.0;
    if(t > 0.5) {
        float impactTime = (t - 0.5) * 3.0;
        ripple = sin(dist * 30.0 - impactTime * 10.0);
        ripple *= exp(-impactTime * 2.0) * splash;
    }
    
    float dropShape = smoothstep(0.05, 0.03, dist) * (1.0 - splash);
    
    return dropShape + ripple * 0.5;
}

vec3 dropsEffect(vec2 uv) {
    float t = iTime;
    
    // Plusieurs gouttes
    float d1 = drop(uv, vec2(-0.3, -0.8), fract(t * 0.5));
    float d2 = drop(uv, vec2(0.2, -0.8), fract(t * 0.5 + 0.3));
    float d3 = drop(uv, vec2(0.0, -0.8), fract(t * 0.5 + 0.6));
    
    float drops = d1 + d2 + d3;
    
    vec3 color = mix(vec3(0.1), vec3(0.2, 0.5, 0.8), drops);
    color = mix(color, vec3(0.8, 0.9, 1.0), pow(drops, 3.0));
    
    return color;
}

// ============================================
// 5. FBM FLUIDE
// ============================================

vec3 fbmLiquidEffect(vec2 uv) {
    float t = iTime * 0.3;
    
    // Mouvement fluide
    vec2 flow = vec2(
        fbm(uv * 2.0 + vec2(t, 0.0)),
        fbm(uv * 2.0 + vec2(0.0, t))
    );
    
    vec2 distorted = uv + flow * 0.3;
    float n = fbm(distorted * 3.0 + iTime * 0.2);
    
    float liquid = smoothstep(0.4, 0.6, n);
    
    vec3 color = mix(
        vec3(0.0, 0.3, 0.6),
        vec3(0.2, 0.8, 1.0),
        liquid
    );
    
    // Reflets
    color += vec3(pow(n, 4.0) * 2.0);
    
    return color;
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

/**
 * Dessine un arc de cercle creux
 * 
 * @param uv - Coordonnées UV
 * @param center - Centre du cercle
 * @param radius - Rayon du cercle
 * @param thickness - Épaisseur du trait
 * @param startAngle - Angle de début (en radians)
 * @param endAngle - Angle de fin (en radians)
 * @param smoothOuter - Douceur bord extérieur
 * @param smoothInner - Douceur bord intérieur
 * @param smoothAngle - Douceur des extrémités de l'arc
 * @returns Valeur entre 0 et 1
 */
float hollowArc(vec2 uv, vec2 center, float radius, float thickness, float startAngle, float endAngle, float smoothOuter, float smoothInner, float smoothAngle) {
    vec2 centeredCenter = center - 0.0;
    float d = distance(uv, centeredCenter);
    
    // Cercle creux classique
    float outerRadius = radius;
    float innerRadius = radius - thickness;
    float outer = 1.0 - smoothstep(outerRadius - smoothOuter, outerRadius + smoothOuter, d);
    float inner = smoothstep(innerRadius - smoothInner, innerRadius + smoothInner, d);
    float circle = outer * inner;
    
    // Calculer l'angle du point par rapport au centre
    vec2 dir = uv - centeredCenter;
    float angle = atan(dir.y, dir.x); // Angle entre -PI et PI
    
    // Normaliser les angles
    float normalizedAngle = angle;
    float normalizedStart = startAngle;
    float normalizedEnd = endAngle;
    
    // Gérer le cas où l'arc traverse 0 radian
    if (normalizedEnd < normalizedStart) {
        normalizedEnd += 6.28318530718; // 2*PI
        if (normalizedAngle < 0.0) {
            normalizedAngle += 6.28318530718;
        }
    }
    
    // Masque angulaire avec transitions douces
    float angleMask = smoothstep(normalizedStart - smoothAngle, normalizedStart + smoothAngle, normalizedAngle) * 
                      (1.0 - smoothstep(normalizedEnd - smoothAngle, normalizedEnd + smoothAngle, normalizedAngle));
    
    return circle * angleMask;
}

vec2 hash(vec2 p) {
    // Étape 1 : Produit scalaire avec des nombres "magiques"
    p = vec2(dot(p, vec2(127.1, 311.7)),
             dot(p, vec2(269.5, 183.3)));
    
    // Étape 2 : Sinus pour créer du chaos
    // Étape 3 : Partie fractionnaire pour obtenir [0, 1]
    return fract(sin(p) * 18.5453);
}

void main() {
    FRAG_SETUP

    vec3 col = vec3(0.0);
    vec2 ruv = vec2(0.0);

    for(float i = 0.0; i < 6.28; i+=6.28/6.0){
        ruv = rot(uv, i);
        float fig = hollowArc(vec2(ruv.x,ruv.y*2.5), o, 0.5, 0.02, 0.0, PI, 0.01, 0.01, 0.05);
        col += smoothstep(0.2, 1.0, fig/d*t);
        for(float j = 0.0; j < 6.28; j+=6.28/6.0){
            
        }
    }

    fragColor = vec4(col, 1.0);
}
