import ASSETS from '../assets.js';

export default class Bomb extends Phaser.Physics.Arcade.Sprite
{
    // constructor(): 在地图位置创建炸弹并加入物理系统
    constructor(scene, x, y)
    {
        super(scene, x, y, ASSETS.spritesheet.tiles.key, 105);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.mapOffset = scene.getMapOffset();
        this.setPosition(this.mapOffset.x + (x * this.mapOffset.tileSize), this.mapOffset.y + (y * this.mapOffset.tileSize));
        this.setDepth(90);
        this.scene = scene;
    }

    // collect(): 玩家碰撞炸弹时触发，清除敌人、加分并移除炸弹
    collect ()
    {
        this.scene.destroyEnemies();
        this.scene.removeItem(this);
    }
}