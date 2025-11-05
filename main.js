// app.js avec AnimationController et gestion correcte du plein écran
import { initWebGL, loadShaderFile } from './webgl-utils.js';
import { ShaderProgram } from './shader-program.js';
import { AnimationController } from './animation-controller.js';

async function main() {
    const canvas = document.getElementById('glCanvas');
    const gl = initWebGL(canvas);

    const mousePos = {x: 0.0, y: 0.0};
    
    // Charger les shaders
    const vertexSource = await loadShaderFile('./shaders/shader.vert');
    const fragmentSource = await loadShaderFile('./shaders/shader.frag');
    const shaderProgram = new ShaderProgram(gl, vertexSource, fragmentSource);
    
    // Créer le contrôleur d'animation
    const animation = new AnimationController();
    animation.start();
    
    // Gestion du plein écran
    let isFullscreen = false;
    
    // Fonction pour redimensionner le canvas
    function resizeCanvas() {
        const displayWidth = canvas.clientWidth;
        const displayHeight = canvas.clientHeight;
        
        // Vérifier si le canvas a besoin d'être redimensionné
        if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
            canvas.width = displayWidth;
            canvas.height = displayHeight;
            console.log(`📐 Canvas redimensionné: ${displayWidth}x${displayHeight}px`);
        }
    }
    
    function toggleFullscreen() {
        if (!isFullscreen) {
            // Activer le plein écran
            if (canvas.requestFullscreen) {
                canvas.requestFullscreen();
            } else if (canvas.webkitRequestFullscreen) {
                canvas.webkitRequestFullscreen();
            } else if (canvas.mozRequestFullScreen) {
                canvas.mozRequestFullScreen();
            } else if (canvas.msRequestFullscreen) {
                canvas.msRequestFullscreen();
            }
        } else {
            // Quitter le plein écran
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    }
    
    // Détecter les changements d'état du plein écran
    function handleFullscreenChange() {
        isFullscreen = !!(document.fullscreenElement || 
                         document.webkitFullscreenElement || 
                         document.mozFullScreenElement || 
                         document.msFullscreenElement);
        
        console.log(isFullscreen ? '🖥️ Plein écran activé' : '🪟 Plein écran désactivé');

        statusElement.style.display = isFullscreen ? 'none' : 'block';
        
        // Redimensionner le canvas après le changement
        setTimeout(resizeCanvas, 100);
    }
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);
    
    // Redimensionner le canvas lors du resize de la fenêtre
    window.addEventListener('resize', resizeCanvas);
    
    // Redimensionnement initial
    resizeCanvas();
    
    // Afficher l'état dans le DOM (optionnel)
    const statusElement = document.getElementById('status');
    
    // Fonction de rendu
    function render() {
        const time = animation.getTime();
        
        // Rendu WebGL
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        
        shaderProgram.use();
        shaderProgram.setupPositionAttribute();
        shaderProgram.setUniform2f('iResolution', canvas.width, canvas.height);
        shaderProgram.setUniform2f('iMouse', mousePos.x, mousePos.y);
        shaderProgram.setUniform1f('iTime', time);
        shaderProgram.draw();
        
        // Mettre à jour l'affichage de l'état
        if (statusElement) {
            const state = animation.getState();
            const speed = `${state.speed}x`;
            statusElement.textContent = `${state.isPaused ? '⏸️ Pause' : '▶️ Lecture'} | Vitesse: ${speed} | Temps: ${state.time.toFixed(1)}s`;
        }
        
        requestAnimationFrame(render);
    }

    // Position souris
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mousePos.x = e.clientX - rect.left;
        mousePos.y = e.clientY - rect.top;
    });
    
    // Gestion des événements clavier
    document.addEventListener('keydown', (e) => {
        switch(e.code) {
            case 'F2':
                e.preventDefault();
                toggleFullscreen();
                break;
                
            case 'Space':
                e.preventDefault();
                animation.togglePause();
                console.log(animation.isPaused ? '⏸️ Pause' : '▶️ Lecture');
                break;
                
            case 'KeyR':
                animation.stop();
                animation.start();
                console.log('🔄 Reset');
                break;
                
            case 'ArrowUp':
                e.preventDefault();
                const newSpeed = animation.faster();
                console.log(`⚡ Vitesse: ${newSpeed.toFixed(1)}x`);
                break;
                
            case 'ArrowDown':
                e.preventDefault();
                const slowSpeed = animation.slower();
                console.log(`🐌 Vitesse: ${slowSpeed.toFixed(1)}x`);
                break;
                
            case 'Digit1':
                animation.setSpeed(1.0);
                console.log('⚡ Vitesse normale');
                break;
                
            case 'Digit0':
                animation.setSpeed(0.1);
                console.log('🐌 Vitesse très lente');
                break;
        }
    });
    
    // Exposer les fonctions pour les boutons HTML
    window.shaderAnimation = animation;
    
    // Démarrer l'animation
    requestAnimationFrame(render);
    
    console.log('✅ Application démarrée');
    console.log('⌨️  F2 = Plein écran');
    console.log('⌨️  Espace = Pause/Lecture');
    console.log('⌨️  R = Reset');
    console.log('⌨️  ↑/↓ = Vitesse');
    console.log('⌨️  1 = Vitesse normale');
    console.log('⌨️  0 = Très lent');
}

main();