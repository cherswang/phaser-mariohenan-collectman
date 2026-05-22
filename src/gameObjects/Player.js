import ASSETS from '../assets.js';
import ANIMATION from '../animation.js';

export default class Player extends Phaser.Physics.Arcade.Sprite
{
    moveSpeed = 100; // time in milliseconds to move from one tile to another
    frameDuration = 0;
    accumulator = 0;
    target = { x: 0, y: 0 };

    // constructor(): 置放玩家精灵，设置移动目标、tile 边界、碰撞包
    constructor(scene, x, y)
    {
        super(scene, x, y, ASSETS.spritesheet.characters.key, 1);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.mapOffset = scene.getMapOffset();
        this.target.x = this.mapOffset.x + (x * this.mapOffset.tileSize);
        this.target.y = this.mapOffset.y + (y * this.mapOffset.tileSize);
        this.setPosition(this.target.x, this.target.y);
        this.setCollideWorldBounds(true);
        this.setDepth(100);
        this.scene = scene;
        this.frameDuration = this.moveSpeed / this.mapOffset.tileSize;

        // set map boundaries
        this.mapLeft = this.mapOffset.x - (this.mapOffset.tileSize * 0.5);
        this.mapRight = this.mapOffset.x + (this.mapOffset.width * this.mapOffset.tileSize) - (this.mapOffset.tileSize * 0.5);
    }

    // update(): 每帧运行，按固定时间步推进格子移动与输入检测
    update (delta)
    {
        this.accumulator += delta;

        // 如果位置因传送或边界绕回存在微小偏差，确保修正回网格中心，防止“卡在出口”的目标偏移
        if (Math.abs(this.x - this.target.x) < 1 && Math.abs(this.y - this.target.y) < 1)
        {
            this.x = this.target.x;
            this.y = this.target.y;
        }

        while (this.accumulator > this.frameDuration)
        {
            this.accumulator -= this.frameDuration;
            this.checkInput();
            this.move();
        }
    }

    // checkInput(): 确认玩家已到目标，读取箭头键并设置下一个目标位置
    checkInput ()
    {
        // check if player is at target position
        if (this.target.x === this.x && this.target.y === this.y)
        {
            const cursors = this.scene.cursors; // get cursors object from Game scene
            const leftKey = cursors.left.isDown;
            const rightKey = cursors.right.isDown;
            const upKey = cursors.up.isDown;
            const downKey = cursors.down.isDown;
            const spaceKey = cursors.space.isDown;

            const moveDirection = { x: 0, y: 0 }; // default move direction

            if (leftKey) moveDirection.x--;
            else if (rightKey) moveDirection.x++;
            else if (upKey) moveDirection.y--;
            else if (downKey) moveDirection.y++;

            // set next tile coordinates to move towards
            const nextPosition = {
                x: this.x + (moveDirection.x * this.mapOffset.tileSize),
                y: this.y + (moveDirection.y * this.mapOffset.tileSize)
            };

            // check if next tile to move towards is walkable
            const isWall = this.scene.getTileAt(nextPosition.x, nextPosition.y);
            const enemyAhead = this.scene.isEnemyAt(nextPosition.x, nextPosition.y);

            // 1) 不是墙
            if (isWall === -1)
            {
                // 2) 如果前方有敌人：允许前进，碰撞检查会在Game.checkCollision触发死亡处理
                this.target.x = nextPosition.x;
                this.target.y = nextPosition.y;
            }
        }
    }

    // move(): 按像素步进靠近目标点，播放动画，支持横向穿越地图边界
    move ()
    {
        if (this.x < this.target.x) {
            this.x ++;
            this.anims.play(ANIMATION.player.right.key, true);
        }
        else if (this.x > this.target.x) {
            this.x --;
            this.anims.play(ANIMATION.player.left.key, true);
        }
        if (this.y < this.target.y) {
            this.y ++;
            this.anims.play(ANIMATION.player.down.key, true);
        }
        else if (this.y > this.target.y) {
            this.y --;
            this.anims.play(ANIMATION.player.up.key, true);
        }

        // 位置修正：如果已接近目标，完全对齐，避免微小偏移造成“卡死”
        if (Math.abs(this.x - this.target.x) < 1 && Math.abs(this.y - this.target.y) < 1)
        {
            this.x = this.target.x;
            this.y = this.target.y;
        }

        // check if player has moved off screen horizontally
        if (this.x < this.mapLeft)
        {
            this.x = this.mapRight;
            this.target.x = this.mapRight - (this.mapOffset.tileSize * 0.5);
        }
        else if (this.x > this.mapRight)
        {
            this.x = this.mapLeft;
            this.target.x = this.mapLeft + (this.mapOffset.tileSize * 0.5);
        }

        // check if player has moved off screen vertically（通道穿越）
        if (this.y < this.mapOffset.y - (this.mapOffset.tileSize * 0.5))
        {
            this.y = this.mapBottom;
            this.target.y = this.mapBottom - (this.mapOffset.tileSize * 0.5);
        }
        else if (this.y > this.mapBottom)
        {
            this.y = this.mapOffset.y + (this.mapOffset.height * this.mapOffset.tileSize) - (this.mapOffset.tileSize * 0.5);
            this.target.y = this.mapOffset.y + (this.mapOffset.height * this.mapOffset.tileSize) - (this.mapOffset.tileSize * 0.5);
        }

    }

    // hit(): 玩家被敌人击中时禁用自身并隐藏，不再继续响应输入
    hit ()
    {
        this.setActive(false);
        this.setVisible(false);
        this.body.setEnable(false);
    }
}