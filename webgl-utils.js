// webgl-utils.js
// Utilitaires pour WebGL

/**
 * Initialise le contexte WebGL
 */
export function initWebGL(canvas) {
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) {
        throw new Error('WebGL n\'est pas supporté par votre navigateur');
    }
    
    return gl;
}

/**
 * Compile un shader
 */
export function createShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    // Vérifier la compilation
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const info = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error('Erreur de compilation du shader: ' + info);
    }
    
    return shader;
}

/**
 * Crée un programme shader
 */
export function createProgram(gl, vertexShader, fragmentShader) {
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    
    // Vérifier le linkage
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const info = gl.getProgramInfoLog(program);
        gl.deleteProgram(program);
        throw new Error('Erreur de linkage du programme: ' + info);
    }
    
    return program;
}

/**
 * Crée un buffer pour un quad plein écran
 */
export function createFullScreenQuad(gl) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    
    const positions = [
        -1, -1,
         1, -1,
        -1,  1,
        -1,  1,
         1, -1,
         1,  1,
    ];
    
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    
    return buffer;
}

/**
 * Charge le contenu d'un script shader depuis le DOM
 */
export function loadShaderFromScript(scriptId) {
    const script = document.getElementById(scriptId);
    if (!script) {
        throw new Error(`Script avec l'id "${scriptId}" introuvable`);
    }
    return script.textContent;
}

/**
 * Charge un fichier shader externe
 */
export async function loadShaderFile(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Impossible de charger le shader: ${url}`);
    }
    return await response.text();
}