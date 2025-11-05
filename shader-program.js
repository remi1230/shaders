// shader-program.js
// Classe pour gérer un programme shader

import { createShader, createProgram, createFullScreenQuad } from './webgl-utils.js';

export class ShaderProgram {
    constructor(gl, vertexSource, fragmentSource) {
        this.gl = gl;
        
        // Compiler les shaders
        const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
        const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
        
        // Créer le programme
        this.program = createProgram(gl, vertexShader, fragmentShader);
        
        // Récupérer les emplacements
        this.locations = {
            attributes: {},
            uniforms: {}
        };
        
        // Buffer pour le quad
        this.positionBuffer = createFullScreenQuad(gl);
    }
    
    /**
     * Récupère l'emplacement d'un attribut
     */
    getAttributeLocation(name) {
        if (!(name in this.locations.attributes)) {
            this.locations.attributes[name] = this.gl.getAttribLocation(this.program, name);
        }
        return this.locations.attributes[name];
    }
    
    /**
     * Récupère l'emplacement d'un uniform
     */
    getUniformLocation(name) {
        if (!(name in this.locations.uniforms)) {
            this.locations.uniforms[name] = this.gl.getUniformLocation(this.program, name);
        }
        return this.locations.uniforms[name];
    }
    
    /**
     * Active le programme
     */
    use() {
        this.gl.useProgram(this.program);
    }
    
    /**
     * Configure les attributs de position
     */
    setupPositionAttribute() {
        const positionLoc = this.getAttributeLocation('a_position');
        this.gl.enableVertexAttribArray(positionLoc);
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
        this.gl.vertexAttribPointer(positionLoc, 2, this.gl.FLOAT, false, 0, 0);
    }
    
    /**
     * Définit un uniform vec2
     */
    setUniform2f(name, x, y) {
        const location = this.getUniformLocation(name);
        this.gl.uniform2f(location, x, y);
    }
    
    /**
     * Définit un uniform float
     */
    setUniform1f(name, value) {
        const location = this.getUniformLocation(name);
        this.gl.uniform1f(location, value);
    }
    
    /**
     * Dessine le quad
     */
    draw() {
        this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
    }
}