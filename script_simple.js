// シンプルで確実に動作するゲーム
class SimpleGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.gameState = 'menu';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        
        this.player = { x: this.width / 2, y: this.height - 80, radius: 25 };
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
        
        this.lastEnemySpawn = 0;
        this.enemySpawnRate = 2000;
        
        this.setupEventListeners();
        this.gameLoop();
        
        console.log('シンプルゲーム初期化完了');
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
        document.getElementById('startBtn').addEventListener('click', () => {
            console.log('開始ボタンクリック');
            this.startGame();
        });
        
        document.getElementById('pauseBtn').addEventListener('click', () => {
            console.log('一時停止ボタンクリック');
            this.togglePause();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            console.log('リセットボタンクリック');
            this.resetGame();
        });
    }
    
    startGame() {
        console.log('ゲーム開始');
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.bullets = [];
        this.enemies = [];
        this.particles = [];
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
        console.log('ゲームリセット');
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
        this.bullets.push({
            x: this.player.x,
            y: this.player.y - 30,
            radius: 5,
            speed: 8
        });
    }
    
    spawnEnemy() {
        const x = Math.random() * (this.width - 40) + 20;
        this.enemies.push({
            x: x,
            y: -40,
            radius: 20,
            speed: 2 + Math.random() * 2
        });
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        // 敵のスポーン
        const now = Date.now();
        if (now - this.lastEnemySpawn > this.enemySpawnRate) {
            this.spawnEnemy();
            this.lastEnemySpawn = now;
        }
        
        // 弾丸更新
        this.bullets = this.bullets.filter(bullet => {
            bullet.y -= bullet.speed;
            return bullet.y > -10;
        });
        
        // 敵更新
        this.enemies = this.enemies.filter(enemy => {
            enemy.y += enemy.speed;
            return enemy.y < this.height + 40;
        });
        
        // パーティクル更新
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.02;
            particle.vy += 0.1;
            return particle.life > 0;
        });
        
        // 当たり判定
        this.checkCollisions();
        
        // レベルアップ
        if (this.score > 0 && this.score % 100 === 0) {
            this.level++;
        }
    }
    
    checkCollisions() {
        // 弾丸と敵の当たり判定
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                if (this.isColliding(this.bullets[i], this.enemies[j])) {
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
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 1.0,
                radius: Math.random() * 4 + 2,
                color: `hsl(${Math.random() * 60 + 20}, 100%, 50%)`
            });
        }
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
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#98FB98');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        if (this.gameState === 'playing' || this.gameState === 'paused') {
            // プレイヤー描画（猫）
            this.ctx.fillStyle = '#FFB6C1';
            this.ctx.beginPath();
            this.ctx.arc(this.player.x, this.player.y, this.player.radius, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 猫の耳
            this.ctx.fillStyle = '#FFB6C1';
            this.ctx.beginPath();
            this.ctx.moveTo(this.player.x - 15, this.player.y - 15);
            this.ctx.lineTo(this.player.x - 5, this.player.y - 25);
            this.ctx.lineTo(this.player.x + 5, this.player.y - 15);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.beginPath();
            this.ctx.moveTo(this.player.x + 15, this.player.y - 15);
            this.ctx.lineTo(this.player.x + 5, this.player.y - 25);
            this.ctx.lineTo(this.player.x - 5, this.player.y - 15);
            this.ctx.closePath();
            this.ctx.fill();
            
            // 猫の目
            this.ctx.fillStyle = 'black';
            this.ctx.beginPath();
            this.ctx.arc(this.player.x - 8, this.player.y - 5, 3, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.beginPath();
            this.ctx.arc(this.player.x + 8, this.player.y - 5, 3, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 弾丸描画（ミルク）
            this.bullets.forEach(bullet => {
                this.ctx.fillStyle = 'white';
                this.ctx.beginPath();
                this.ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
                this.ctx.fill();
            });
            
            // 敵描画（ネズミ）
            this.enemies.forEach(enemy => {
                this.ctx.fillStyle = '#8B4513';
                this.ctx.beginPath();
                this.ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
                this.ctx.fill();
            });
            
            // パーティクル描画
            this.particles.forEach(particle => {
                this.ctx.save();
                this.ctx.globalAlpha = particle.life;
                this.ctx.fillStyle = particle.color;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.restore();
            });
            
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

// ゲーム開始
let game;
window.addEventListener('load', () => {
    console.log('ページ読み込み完了');
    try {
        game = new SimpleGame();
        console.log('ゲーム初期化成功');
    } catch (error) {
        console.error('ゲーム初期化エラー:', error);
        alert('ゲームの初期化に失敗しました: ' + error.message);
    }
});
