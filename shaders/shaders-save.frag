//Tunel du nuages
void main() {
    FRAG_SETUP

    vec3 col = vec3(ds)*fbm(-uvn*t+uv);

    col.xy = col.xz*1.3;
    

    gl_FragColor = (vec4(col, 1.0));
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

    gl_FragColor = vec4(col, 1.0);
}
