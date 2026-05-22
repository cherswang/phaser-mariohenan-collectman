/*
* Asset from: https://kenney.nl/assets/pixel-platformer
*/
import ASSETS from '../assets.js';
import ANIMATION from '../animation.js';
import Player from '../gameObjects/Player.js';
import Enemy from '../gameObjects/Enemy.js';
import Coin from '../gameObjects/Coin.js';
import Bomb from '../gameObjects/Bomb.js';

export class Game extends Phaser.Scene
{
    constructor()
    {
        super('Game');
    }

    // create(): 进入场景时调用，按顺序初始化游戏状态、UI、动画、输入、组、地图、玩家和碰撞
    create ()
    {
        this.initVariables();
        this.initGameUi();
        this.initAnimations();
        this.initInput();
        this.initGroups();
        this.initMap();
        this.initPlayer();
        this.initPhysics();
    }

    // update(): 每帧调用，只有 gameStarted 为 true 且玩家可用时才驱动玩家与敌人逻辑
    update (time, delta)
    {
        if (!this.gameStarted || !this.player || !this.player.active) return;

        this.player.update(delta);
        this.addEnemy();
    }

    // initVariables(): 设置游戏控制参数、地图尺寸、tile ID 以及关卡配置
    initVariables ()
    {
        this.currentLevel = this.scene.settings.data?.level ?? 0;
        this.score = this.scene.settings.data?.score ?? 0;
        this.lives = this.scene.settings.data?.lives ?? 3;
        this.gameStarted = false;
        this.centreX = this.scale.width * 0.5;
        this.centreY = this.scale.height * 0.5;

        this.levels = [
            { name: 'Level 1', mapKey: ASSETS.tilemapTiledJSON.map1.key, spawnRateEnemy: 3 * 60 },
            { name: 'Level 2', mapKey: ASSETS.tilemapTiledJSON.map2.key, spawnRateEnemy: 2 * 60 }
        ];
        this.spawnCounterEnemy = 0;
        this.spawnRateEnemy = this.levels[this.currentLevel]?.spawnRateEnemy ?? 3 * 60;

        this.tileIds = {
            player: 96,
            enemy: 95,
            coin: 94,
            bomb: 106,
            walls: [ 45, 46, 47, 48, 53, 54, 55, 56, 57, 58, 59, 60, 65, 66, 67, 68, 69, 70, 71, 72, 77, 78, 79, 80, 81, 82, 83, 84 ]
        }

        this.playerStart = { x: 0, y: 0 };
        this.enemyStart = { x: 0, y: 0 };

        // used to generate random background image
        this.tiles = [ 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 44 ];
        this.tileSize = 32; // width and height of a tile in pixels
        this.halfTileSize = this.tileSize * 0.5; // width and height of a tile in pixels

        this.mapHeight = 15; // height of the tile map (in tiles)
        this.mapWidth = 21; // width of the tile map (in tiles)
        this.mapX = this.centreX - (this.mapWidth * this.tileSize * 0.5); // x position of the top-left corner of the tile map
        this.mapY = this.centreY - (this.mapHeight * this.tileSize * 0.5); // y position of the top-left corner of the tile map

        this.mapTop = this.mapY - (this.tileSize * 0.5);
        this.mapBottom = this.mapY + (this.mapHeight * this.tileSize) - (this.tileSize * 0.5);

        this.map; // rference to tile map
        this.groundLayer; // used to create background layer of tile map
        this.levelLayer; // reference to level layer of tile map
    }

    // initGameUi(): 创建屏幕上的文本元素（关卡、教程、分数、game over）
    initGameUi ()
    {
        // Create level text
        this.levelText = this.add.text(20, 60, '', {
            fontFamily: 'Arial Black', fontSize: 28, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
        })
            .setDepth(100);

        this.livesText = this.add.text(20, 100, `Lives: ${this.lives}`, {
            fontFamily: 'Arial Black', fontSize: 28, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
        })
            .setDepth(100);

        // Create tutorial text
        this.tutorialText = this.add.text(this.centreX, this.centreY, 'Arrow keys to move!\nPress Spacebar to Start', {
            fontFamily: 'Arial Black', fontSize: 42, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        })
            .setOrigin(0.5)
            .setDepth(100);

        // Create score text
        this.scoreText = this.add.text(20, 20, 'Score: 0', {
            fontFamily: 'Arial Black', fontSize: 28, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
        })
            .setDepth(100);

        // Create game over text
        this.gameOverText = this.add.text(this.scale.width * 0.5, this.scale.height * 0.5, 'Game Over', {
            fontFamily: 'Arial Black', fontSize: 64, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        })
            .setOrigin(0.5)
            .setDepth(100)
            .setVisible(false);
    }

    // initAnimations(): 注册玩家和敌人动画序列到 scene 的动画管理器
    initAnimations ()
    {
        const playerAnimations = ANIMATION.player;
        for (const key in playerAnimations)
        {
            const animation = playerAnimations[ key ];

            this.anims.create({
                key: animation.key,
                frames: this.anims.generateFrameNumbers(animation.texture, animation.config),
                frameRate: animation.frameRate,
                repeat: animation.repeat
            });
        };

        const enemyAnimations = ANIMATION.enemy;
        for (const key in enemyAnimations)
        {
            const animation = enemyAnimations[ key ];

            this.anims.create({
                key: animation.key,
                frames: this.anims.generateFrameNumbers(animation.texture, animation.config),
                frameRate: animation.frameRate,
                repeat: animation.repeat
            });
        };
    }

    // initGroups(): 创建敌人组和物品组，便于统一管理与移除
    initGroups ()
    {
        this.enemyGroup = this.add.group();
        this.itemGroup = this.add.group();
    }

    // initPhysics(): 配置碰撞/重叠回调，触发玩家与敌人、道具交互
    initPhysics ()
    {
        this.physics.add.overlap(this.player, this.enemyGroup, this.hitPlayer, null, this);
        this.physics.add.overlap(this.player, this.itemGroup, this.collectItem, null, this);
    }

    // initPlayer(): 在 scene 上实例化玩家对象
    initPlayer ()
    {
        this.player = new Player(this, this.playerStart.x, this.playerStart.y);
    }

    // initInput(): 读取光标键与空格键，空格键仅首次按下时触发游戏开始
    initInput ()
    {
        this.cursors = this.input.keyboard.createCursorKeys();

        // check for spacebar press only once
        this.cursors.space.once('down', (key, event) =>
        {
            this.startGame();
        });
    }

    // initMap(): 生成瓦片地图、配置碰撞图层，读取玩家/敌人/金币/炸弹初始位置并在场上实例化实体
    initMap ()
    {
        const levelCfg = this.levels[this.currentLevel];
        this.spawnRateEnemy = levelCfg?.spawnRateEnemy ?? this.spawnRateEnemy;

        if (this.map)
        {
            this.map.destroy();
            this.map = null;
        }

        this.map = this.make.tilemap({ key: levelCfg.mapKey });

        const mapData = [];

        for (let y = 0; y < this.mapHeight; y++)
        {
            const row = [];

            for (let x = 0; x < this.mapWidth; x++)
            {
                // randomly choose a tile id from this.tiles
                // weightedPick favours items earlier in the array
                const tileIndex = Phaser.Math.RND.weightedPick(this.tiles);

                row.push(tileIndex);
            }

            mapData.push(row);
        }
        this.map.setCollision(this.tileIds.walls);
        const tileset = this.map.addTilesetImage(ASSETS.spritesheet.tiles.key);

        // create background layer
        this.groundLayer = this.map.createBlankLayer('ground', tileset, this.mapX, this.mapY);
        this.groundLayer.fill(0, 0, 0, this.mapWidth, this.mapHeight);
        // loop through map from bottom to top row
        for (let y = 0; y < this.mapHeight; y++)
        {
            // loop through map from left to right column
            for (let x = 0; x < this.mapWidth; x++)
            {
                const tile = this.groundLayer.getTileAt(x, y);
                tile.index = Phaser.Math.RND.weightedPick(this.tiles);
            }
        }

        // create level layer to show game level elements
        this.levelLayer = this.map.createLayer('level', tileset, this.mapX, this.mapY);
        // loop through map from bottom to top row
        for (let y = 0; y < this.mapHeight; y++)
        {
            // loop through map from left to right column
            for (let x = 0; x < this.mapWidth; x++)
            {
                const tile = this.levelLayer.getTileAt(x, y);
                if (!tile) continue

                if (tile.index === this.tileIds.player)
                {
                    tile.index = -1;
                    this.playerStart.x = x;
                    this.playerStart.y = y;
                }
                else if (tile.index === this.tileIds.enemy)
                {
                    tile.index = -1;
                    this.enemyStart.x = x;
                    this.enemyStart.y = y;
                }
                else if (tile.index === this.tileIds.coin)
                {
                    tile.index = -1;
                    this.addCoin(x, y);
                }
                else if (tile.index === this.tileIds.bomb)
                {
                    tile.index = -1;
                    this.addBomb(x, y);
                }
            }
        }
    }

    // startGame(): 开始游戏，允许每帧更新逻辑执行，隐藏教程文本
    startGame ()
    {
        this.gameStarted = true;
        this.tutorialText.setVisible(false);
    }

    // nextLevel(): 关卡通关后进入下一关或结束游戏
    nextLevel ()
    {
        if (this.currentLevel < this.levels.length - 1)
        {
            this.scene.restart({ level: this.currentLevel + 1, score: this.score, lives: this.lives });
        }
        else
        {
            this.GameOver();
        }
    }

    // addEnemy(): 定时从敌人起点生成一名敌人并加入组
    addEnemy ()
    {
        // spawn enemy every 3 seconds
        if (this.spawnCounterEnemy-- > 0) return;
        this.spawnCounterEnemy = this.spawnRateEnemy;

        const enemy = new Enemy(this, this.enemyStart.x, this.enemyStart.y);
        this.enemyGroup.add(enemy);
    }

    // addCoin(): 新增一个金币到 itemGroup
    addCoin (x, y)
    {
        this.itemGroup.add(new Coin(this, x, y));
    }

    // removeItem(): 删除物品，并检测是否已收集完成进入下一关或结束
    removeItem (item)
    {
        this.itemGroup.remove(item, true, true);

        // check if all items have been collected
        if (this.itemGroup.getChildren().length === 0)
        {
            this.nextLevel();
        }
    }

    // addBomb(): 新增炸弹到 itemGroup
    addBomb (x, y)
    {
        this.itemGroup.add(new Bomb(this, x, y));
    }

    // destroyEnemies(): 触发炸弹效果：按数量加分并清空所有敌人
    destroyEnemies ()
    {
        this.updateScore(100 * this.enemyGroup.getChildren().length);
        this.enemyGroup.clear(true, true);
    }

    // updateLevelText(): 刷新当前关卡显示
    updateLevelText ()
    {
        const levelName = this.levels[this.currentLevel]?.name ?? `Level ${this.currentLevel + 1}`;
        this.levelText.setText(levelName);
    }

    // hitPlayer(): 玩家与敌人重叠时触发，玩家死亡减命，生命用完才进入 GameOver
    hitPlayer (player, obstacle)
    {
        player.hit();
        this.lives -= 1;
        this.livesText.setText(`Lives: ${this.lives}`);

        if (this.lives <= 0)
        {
            this.GameOver();
        }
        else
        {
            // 重置当前关卡，保留已有分数与生命
            this.scene.restart({ level: this.currentLevel, score: this.score, lives: this.lives });
        }
    }

    // collectItem(): 玩家与道具重叠时触发，执行道具 collect 逻辑
    collectItem (player, item)
    {
        item.collect();
    }

    // updateScore(): 累计分数并刷新 UI
    updateScore (points)
    {
        this.score += points;
        this.scoreText.setText(`Score: ${this.score}`);
    }

    // getMapOffset(): 计算地图在世界坐标系的原点和尺寸，用于对象布局与碰撞查询
    getMapOffset ()
    {
        return {
            x: this.mapX + this.halfTileSize,
            y: this.mapY + this.halfTileSize,
            width: this.mapWidth,
            height: this.mapHeight,
            tileSize: this.tileSize
        }
    }

    // isEnemyAt(): 用于避免玩家/敌人互相塞死在同一个格子
    isEnemyAt (x, y)
    {
        return this.enemyGroup.getChildren().some(enemy =>
            Math.abs(enemy.x - x) < 1 && Math.abs(enemy.y - y) < 1
        );
    }

    // isPlayerAt(): 用于敌人AI避免占据玩家当前位置，减少堵死几率
    isPlayerAt (x, y)
    {
        return this.player && Math.abs(this.player.x - x) < 1 && Math.abs(this.player.y - y) < 1;
    }

    // getTileAt(): 便利封装判断指定世界坐标是否为墙 tiles，否则可行（-1）
    getTileAt (x, y)
    {
        const tile = this.levelLayer.getTileAtWorldXY(x, y, true);
        return tile ? this.tileIds.walls.indexOf(tile.index) : -1;
    }

    // GameOver(): 结束当前游戏，停止更新并显示 Game Over 文字（可后续扩展为场景切换）
    GameOver ()
    {
        this.gameStarted = false;
        this.gameOverText.setVisible(true);
        this.scene.start('GameOver');
    }
}
