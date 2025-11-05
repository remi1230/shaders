// animation-controller.js
// Classe pour gérer l'animation du shader

export class AnimationController {
    constructor() {
        this.isPaused = false;
        this.isStopped = false;
        this.speed = 1.0;
        this.timeScale = 1.0;
        this.startTime = 0;
        this.pausedTime = 0;
        this.elapsedTime = 0;
    }
    
    /**
     * Démarre l'animation
     */
    start() {
        this.isStopped = false;
        this.isPaused = false;
        this.startTime = performance.now();
        this.pausedTime = 0;
    }
    
    /**
     * Met en pause
     */
    pause() {
        if (!this.isPaused && !this.isStopped) {
            this.isPaused = true;
            this.pausedTime = performance.now();
        }
    }
    
    /**
     * Reprend la lecture
     */
    resume() {
        if (this.isPaused) {
            this.isPaused = false;
            const pauseDuration = performance.now() - this.pausedTime;
            this.startTime += pauseDuration;
        }
    }
    
    /**
     * Bascule pause/lecture
     */
    togglePause() {
        if (this.isPaused) {
            this.resume();
        } else {
            this.pause();
        }
        return this.isPaused;
    }
    
    /**
     * Arrête et réinitialise
     */
    stop() {
        this.isStopped = true;
        this.isPaused = false;
        this.elapsedTime = 0;
        this.startTime = performance.now();
    }
    
    /**
     * Change la vitesse de l'animation
     */
    setSpeed(speed) {
        this.speed = Math.max(0.0625, Math.min(16384.0, speed));
    }
    
    /**
     * Accélère
     */
    faster() {
        this.setSpeed(this.speed * 2);
        return this.speed;
    }
    
    /**
     * Ralentit
     */
    slower() {
        this.setSpeed(this.speed / 2);
        return this.speed;
    }
    
    /**
     * Obtient le temps actuel pour le shader
     */
    getTime() {
        if (this.isStopped) {
            return 0;
        }
        
        if (this.isPaused) {
            this.elapsedTime = (this.pausedTime - this.startTime) * 0.001 * this.speed;
        } else {
            this.elapsedTime = (performance.now() - this.startTime) * 0.001 * this.speed;
        }
        
        return this.elapsedTime;
    }
    
    /**
     * Retourne l'état actuel
     */
    getState() {
        return {
            isPaused: this.isPaused,
            isStopped: this.isStopped,
            speed: this.speed,
            time: this.elapsedTime
        };
    }
}