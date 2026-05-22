import ASSETS from '../assets.js';

export default class Coin extends Phaser.Physics.Arcade.Sprite
{
    // constructor(): 在地图位置创建金币并加入物理系统
    constructor(scene, x, y)
    {
        super(scene, x, y, ASSETS.spritesheet.tiles.key, 93);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.mapOffset = scene.getMapOffset();
        this.setPosition(this.mapOffset.x + (x * this.mapOffset.tileSize), this.mapOffset.y + (y * this.mapOffset.tileSize));
        this.setDepth(90);
        this.scene = scene;
    }

    // collect(): 玩家碰撞时被拾取，加分并从组内移除
    collect ()
    {
        this.scene.updateScore(10);
        this.scene.removeItem(this);
    }
}