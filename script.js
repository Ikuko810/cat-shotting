// ゲームの状態管理
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.gameState = 'menu'; // menu, playing, paused, gameOver
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        
        this.player = new Player(this.width / 2, this.height - 80);
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        
        this.lastEnemySpawn = 0;
        this.enemySpawnRate = 2000; // ミリ秒
        
        this.setupEventListeners();
        this.gameLoop();
    }
    
    setupEventListeners() {
        // マウス移動でプレイヤーを動かす
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.gameState === 'playing') {
                const rect = this.canvas.getBoundingClientRect();
                this.player.x = e.clientX - rect.left;
            }
        });
        
        // クリックで弾丸発射
        this.canvas.addEventListener('click', (e) => {
            if (this.gameState === 'playing') {
                this.shootBullet();
            }
        });
        
        // ボタンイベント
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
    }
    
    startGame() {
        console.log('ゲーム開始ボタンが押されました');
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.updateUI();
        console.log('ゲーム状態:', this.gameState);
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
        }
    }
    
    resetGame() {
        this.gameState = 'menu';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.player.x = this.width / 2;
        this.updateUI();
    }
    
    shootBullet() {
        this.bullets.push(new Bullet(this.player.x, this.player.y - 30));
    }
    
    spawnEnemy() {
        const x = Math.random() * (this.width - 40) + 20;
        this.enemies.push(new Enemy(x, -40));
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        // 敵のスポーン
        const now = Date.now();
        if (now - this.lastEnemySpawn > this.enemySpawnRate) {
            this.spawnEnemy();
            this.lastEnemySpawn = now;
        }
        
        // プレイヤー更新
        this.player.update();
        
        // 弾丸更新
        this.bullets = this.bullets.filter(bullet => {
            bullet.update();
            return bullet.y > -10;
        });
        
        // 敵更新
        this.enemies = this.enemies.filter(enemy => {
            enemy.update();
            return enemy.y < this.height + 40;
        });
        
        // パーティクル更新
        this.particles = this.particles.filter(particle => {
            particle.update();
            return particle.life > 0;
        });
        
        // 当たり判定
        this.checkCollisions();
        
        // レベルアップ
        if (this.score > 0 && this.score % 100 === 0) {
            this.levelUp();
        }
    }
    
    checkCollisions() {
        // 弾丸と敵の当たり判定
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                if (this.isColliding(this.bullets[i], this.enemies[j])) {
                    // 敵を倒した
                    this.score += 10;
                    this.createParticles(this.enemies[j].x, this.enemies[j].y);
                    this.bullets.splice(i, 1);
                    this.enemies.splice(j, 1);
                    break;
                }
            }
        }
        
        // プレイヤーと敵の当たり判定
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            if (this.isColliding(this.player, this.enemies[i])) {
                this.lives--;
                this.createParticles(this.player.x, this.player.y);
                this.enemies.splice(i, 1);
                
                if (this.lives <= 0) {
                    this.gameOver();
                }
            }
        }
        
        this.updateUI();
    }
    
    isColliding(obj1, obj2) {
        const dx = obj1.x - obj2.x;
        const dy = obj1.y - obj2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (obj1.radius + obj2.radius);
    }
    
    createParticles(x, y) {
        for (let i = 0; i < 8; i++) {
            this.particles.push(new Particle(x, y));
        }
    }
    
    levelUp() {
        this.level++;
        this.enemySpawnRate = Math.max(500, this.enemySpawnRate - 200);
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        this.showGameOverScreen();
    }
    
    showGameOverScreen() {
        const gameOverDiv = document.createElement('div');
        gameOverDiv.className = 'game-over';
        gameOverDiv.innerHTML = `
            <h2>ゲームオーバー！</h2>
            <p>最終スコア: ${this.score}</p>
            <p>レベル: ${this.level}</p>
            <button onclick="this.parentElement.remove(); game.resetGame();">もう一度プレイ</button>
        `;
        document.body.appendChild(gameOverDiv);
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.lives;
    }
    
    render() {
        // 背景をクリア
        this.ctx.fillStyle = 'linear-gradient(180deg, #87CEEB 0%, #98FB98 100%)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // 背景グラデーション
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#98FB98');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        if (this.gameState === 'playing' || this.gameState === 'paused') {
            // プレイヤー描画
            this.player.render(this.ctx);
            
            // 弾丸描画
            this.bullets.forEach(bullet => bullet.render(this.ctx));
            
            // 敵描画
            this.enemies.forEach(enemy => enemy.render(this.ctx));
            
            // パーティクル描画
            this.particles.forEach(particle => particle.render(this.ctx));
            
            if (this.gameState === 'paused') {
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                this.ctx.fillRect(0, 0, this.width, this.height);
                this.ctx.fillStyle = 'white';
                this.ctx.font = '48px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('一時停止', this.width / 2, this.height / 2);
            }
        }
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// プレイヤークラス
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 25;
        this.speed = 5;
    }
    
    update() {
        // プレイヤーはマウスで動かすので、ここでは特に何もしない
    }
    
    render(ctx) {
        // 猫の体
        ctx.fillStyle = '#FFB6C1';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // 猫の耳
        ctx.fillStyle = '#FFB6C1';
        ctx.beginPath();
        ctx.moveTo(this.x - 15, this.y - 15);
        ctx.lineTo(this.x - 5, this.y - 25);
        ctx.lineTo(this.x + 5, this.y - 15);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + 15, this.y - 15);
        ctx.lineTo(this.x + 5, this.y - 25);
        ctx.lineTo(this.x - 5, this.y - 15);
        ctx.closePath();
        ctx.fill();
        
        // 猫の目
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x - 8, this.y - 5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 8, this.y - 5, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // 猫の鼻
        ctx.fillStyle = '#FF69B4';
        ctx.beginPath();
        ctx.arc(this.x, this.y + 2, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 猫の口
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y + 8, 5, 0, Math.PI);
        ctx.stroke();
    }
}

// 弾丸クラス
class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 5;
        this.speed = 8;
    }
    
    update() {
        this.y -= this.speed;
    }
    
    render(ctx) {
        // ミルクの弾丸
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // ミルクの光沢
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(this.x - 2, this.y - 2, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 敵クラス
class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 20;
        this.speed = 2 + Math.random() * 2;
    }
    
    update() {
        this.y += this.speed;
    }
    
    render(ctx) {
        // ネズミの体
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // ネズミの耳
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(this.x - 12, this.y - 12, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 12, this.y - 12, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // ネズミの目
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x - 6, this.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // ネズミの鼻
        ctx.fillStyle = 'pink';
        ctx.beginPath();
        ctx.arc(this.x, this.y + 2, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // ネズミの尻尾
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(this.x + 15, this.y + 10);
        ctx.lineTo(this.x + 25, this.y + 15);
        ctx.stroke();
    }
}

// パーティクルクラス
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        this.life = 1.0;
        this.decay = 0.02;
        this.radius = Math.random() * 4 + 2;
        this.color = `hsl(${Math.random() * 60 + 20}, 100%, 50%)`;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.vy += 0.1; // 重力
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// ゲーム開始
let game;
window.addEventListener('load', () => {
    try {
        console.log('ゲームを初期化中...');
        game = new Game();
        console.log('ゲーム初期化完了');
    } catch (error) {
        console.error('ゲーム初期化エラー:', error);
        alert('ゲームの初期化に失敗しました: ' + error.message);
    }
});
