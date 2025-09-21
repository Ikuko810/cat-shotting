// 高度な難易度システム付きゲーム
class AdvancedGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.gameState = 'menu';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.difficulty = 1;
        
        this.images = {};
        this.loadImages();
        
        this.player = new AdvancedPlayer(this.width / 2, this.height - 80);
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.powerUps = [];
        
        this.lastEnemySpawn = 0;
        this.lastPowerUpSpawn = 0;
        this.enemySpawnRate = 2000;
        this.powerUpSpawnRate = 10000;
        
        this.setupEventListeners();
        this.gameLoop();
    }
    
    loadImages() {
        this.images.cat = new Image();
        this.images.cat.src = 'cat.png';
        
        this.images.mouse = new Image();
        this.images.mouse.src = 'mouse.png';
        
        this.images.milk = new Image();
        this.images.milk.src = 'milk.png';
        
        let loadedCount = 0;
        const totalImages = 3;
        
        const checkAllLoaded = () => {
            loadedCount++;
            if (loadedCount === totalImages) {
                console.log('すべての画像が読み込まれました');
            }
        };
        
        this.images.cat.onload = checkAllLoaded;
        this.images.mouse.onload = checkAllLoaded;
        this.images.milk.onload = checkAllLoaded;
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.gameState === 'playing') {
                const rect = this.canvas.getBoundingClientRect();
                this.player.x = e.clientX - rect.left;
            }
        });
        
        this.canvas.addEventListener('click', (e) => {
            if (this.gameState === 'playing') {
                this.shootBullet();
            }
        });
        
        // キーボード操作も追加
        document.addEventListener('keydown', (e) => {
            if (this.gameState === 'playing') {
                switch(e.key) {
                    case ' ':
                        e.preventDefault();
                        this.shootBullet();
                        break;
                    case 'ArrowLeft':
                        this.player.moveLeft();
                        break;
                    case 'ArrowRight':
                        this.player.moveRight();
                        break;
                }
            }
        });
        
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.difficulty = 1;
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.powerUps = [];
        this.updateUI();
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
        this.difficulty = 1;
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        this.powerUps = [];
        this.player.x = this.width / 2;
        this.updateUI();
    }
    
    shootBullet() {
        if (this.player.rapidFire) {
            // 連射モード
            this.bullets.push(new Bullet(this.player.x - 10, this.player.y - 30));
            this.bullets.push(new Bullet(this.player.x + 10, this.player.y - 30));
        } else {
            this.bullets.push(new Bullet(this.player.x, this.player.y - 30));
        }
    }
    
    spawnEnemy() {
        const x = Math.random() * (this.width - 40) + 20;
        const enemyType = this.getRandomEnemyType();
        this.enemies.push(new AdvancedEnemy(x, -40, enemyType, this.difficulty));
    }
    
    getRandomEnemyType() {
        const rand = Math.random();
        if (this.difficulty >= 3 && rand < 0.1) {
            return 'boss'; // ボス敵
        } else if (this.difficulty >= 2 && rand < 0.3) {
            return 'fast'; // 高速敵
        } else if (this.difficulty >= 2 && rand < 0.5) {
            return 'tank'; // タンク敵
        } else {
            return 'normal'; // 通常敵
        }
    }
    
    spawnPowerUp() {
        const x = Math.random() * (this.width - 40) + 20;
        const powerUpType = this.getRandomPowerUpType();
        this.powerUps.push(new PowerUp(x, -40, powerUpType));
    }
    
    getRandomPowerUpType() {
        const types = ['rapidFire', 'shield', 'multiShot', 'heal'];
        return types[Math.floor(Math.random() * types.length)];
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        // 難易度の動的調整
        this.updateDifficulty();
        
        // 敵のスポーン
        const now = Date.now();
        if (now - this.lastEnemySpawn > this.enemySpawnRate) {
            this.spawnEnemy();
            this.lastEnemySpawn = now;
        }
        
        // パワーアップのスポーン
        if (now - this.lastPowerUpSpawn > this.powerUpSpawnRate) {
            this.spawnPowerUp();
            this.lastPowerUpSpawn = now;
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
        
        // パワーアップ更新
        this.powerUps = this.powerUps.filter(powerUp => {
            powerUp.update();
            return powerUp.y < this.height + 40;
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
    
    updateDifficulty() {
        // スコアに基づいて難易度を調整
        this.difficulty = Math.floor(this.score / 200) + 1;
        
        // 敵の出現率を調整
        this.enemySpawnRate = Math.max(300, 2000 - (this.difficulty * 150));
        
        // パワーアップの出現率を調整
        this.powerUpSpawnRate = Math.max(5000, 10000 - (this.difficulty * 500));
    }
    
    checkCollisions() {
        // 弾丸と敵の当たり判定
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                if (this.isColliding(this.bullets[i], this.enemies[j])) {
                    this.enemies[j].takeDamage(1);
                    this.createParticles(this.enemies[j].x, this.enemies[j].y);
                    this.bullets.splice(i, 1);
                    
                    if (this.enemies[j].health <= 0) {
                        this.score += this.enemies[j].scoreValue;
                        this.enemies.splice(j, 1);
                    }
                    break;
                }
            }
        }
        
        // プレイヤーと敵の当たり判定
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            if (this.isColliding(this.player, this.enemies[i])) {
                if (!this.player.shield) {
                    this.lives--;
                    this.createParticles(this.player.x, this.player.y);
                }
                this.enemies.splice(i, 1);
                
                if (this.lives <= 0) {
                    this.gameOver();
                }
            }
        }
        
        // プレイヤーとパワーアップの当たり判定
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            if (this.isColliding(this.player, this.powerUps[i])) {
                this.applyPowerUp(this.powerUps[i].type);
                this.createParticles(this.powerUps[i].x, this.powerUps[i].y);
                this.powerUps.splice(i, 1);
            }
        }
        
        this.updateUI();
    }
    
    applyPowerUp(type) {
        switch(type) {
            case 'rapidFire':
                this.player.rapidFire = true;
                setTimeout(() => { this.player.rapidFire = false; }, 5000);
                break;
            case 'shield':
                this.player.shield = true;
                setTimeout(() => { this.player.shield = false; }, 8000);
                break;
            case 'multiShot':
                this.player.multiShot = true;
                setTimeout(() => { this.player.multiShot = false; }, 10000);
                break;
            case 'heal':
                this.lives = Math.min(3, this.lives + 1);
                break;
        }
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
            <p>到達レベル: ${this.level}</p>
            <p>難易度: ${this.difficulty}</p>
            <button onclick="this.parentElement.remove(); game.resetGame();">もう一度プレイ</button>
        `;
        document.body.appendChild(gameOverDiv);
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.lives;
        
        // 難易度表示を追加
        const difficultyDisplay = document.getElementById('difficulty');
        if (difficultyDisplay) {
            difficultyDisplay.textContent = this.difficulty;
        }
    }
    
    render() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#98FB98');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        if (this.gameState === 'playing' || this.gameState === 'paused') {
            // プレイヤー描画
            this.player.render(this.ctx, this.images.cat);
            
            // 弾丸描画
            this.bullets.forEach(bullet => bullet.render(this.ctx, this.images.milk));
            
            // 敵描画
            this.enemies.forEach(enemy => enemy.render(this.ctx, this.images.mouse));
            
            // パワーアップ描画
            this.powerUps.forEach(powerUp => powerUp.render(this.ctx));
            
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

// 高度なプレイヤークラス
class AdvancedPlayer {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 25;
        this.speed = 8;
        this.rapidFire = false;
        this.shield = false;
        this.multiShot = false;
    }
    
    update() {
        // プレイヤーの更新ロジック
    }
    
    moveLeft() {
        this.x = Math.max(this.radius, this.x - this.speed);
    }
    
    moveRight() {
        this.x = Math.min(this.width - this.radius, this.x + this.speed);
    }
    
    render(ctx, image) {
        if (image && image.complete) {
            ctx.drawImage(image, this.x - this.radius, this.y - this.radius, 
                         this.radius * 2, this.radius * 2);
        } else {
            ctx.fillStyle = '#FFB6C1';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // シールド効果
        if (this.shield) {
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 10, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}

// 高度な敵クラス
class AdvancedEnemy {
    constructor(x, y, type, difficulty) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.difficulty = difficulty;
        this.radius = 20;
        this.health = 1;
        this.scoreValue = 10;
        
        switch(type) {
            case 'fast':
                this.speed = 4 + difficulty;
                this.radius = 15;
                this.scoreValue = 15;
                break;
            case 'tank':
                this.speed = 1 + difficulty * 0.5;
                this.radius = 30;
                this.health = 3;
                this.scoreValue = 25;
                break;
            case 'boss':
                this.speed = 2 + difficulty * 0.3;
                this.radius = 40;
                this.health = 10;
                this.scoreValue = 100;
                break;
            default:
                this.speed = 2 + difficulty;
        }
    }
    
    update() {
        this.y += this.speed;
    }
    
    takeDamage(damage) {
        this.health -= damage;
    }
    
    render(ctx, image) {
        if (image && image.complete) {
            ctx.drawImage(image, this.x - this.radius, this.y - this.radius, 
                         this.radius * 2, this.radius * 2);
        } else {
            ctx.fillStyle = '#8B4513';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // ボス敵の特別な描画
        if (this.type === 'boss') {
            ctx.strokeStyle = 'red';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}

// パワーアップクラス
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.radius = 15;
        this.speed = 2;
        this.type = type;
    }
    
    update() {
        this.y += this.speed;
    }
    
    render(ctx) {
        const colors = {
            'rapidFire': '#FF6B6B',
            'shield': '#4ECDC4',
            'multiShot': '#45B7D1',
            'heal': '#96CEB4'
        };
        
        ctx.fillStyle = colors[this.type] || '#FFD93D';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // パワーアップのアイコン
        ctx.fillStyle = 'white';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.getIcon(), this.x, this.y + 5);
    }
    
    getIcon() {
        const icons = {
            'rapidFire': '⚡',
            'shield': '🛡️',
            'multiShot': '💥',
            'heal': '❤️'
        };
        return icons[this.type] || '?';
    }
}

// 弾丸クラス（既存と同じ）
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
    
    render(ctx, image) {
        if (image && image.complete) {
            ctx.drawImage(image, this.x - this.radius, this.y - this.radius, 
                         this.radius * 2, this.radius * 2);
        } else {
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// パーティクルクラス（既存と同じ）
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
        this.vy += 0.1;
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
    game = new AdvancedGame();
});
