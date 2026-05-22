export class GameOver extends Phaser.Scene {
    // constructor(): Scene 名称为 'GameOver'
    constructor() {
        super('GameOver');
    }

    // create(): 展示游戏结束画面，并支持按空格键重新开始
    create() {
        this.background1 = this.add.image(0, 0, 'background').setOrigin(0);

        this.add.text(this.scale.width * 0.5, this.scale.height * 0.5 - 40, 'Game Over', {
            fontFamily: 'Arial Black', fontSize: 64, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5);

        this.add.text(this.scale.width * 0.5, this.scale.height * 0.5 + 50, 'Press SPACE to restart', {
            fontFamily: 'Arial Black', fontSize: 24, color: '#00ff00',
            stroke: '#000000', strokeThickness: 6,
            align: 'center'
        }).setOrigin(0.5);

        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.start('Game', { level: 0, score: 0, lives: 3 });
        });

        this.input.keyboard.once('keydown-R', () => {
            this.scene.start('Game', { level: 0, score: 0, lives: 3 });
        });
    }
}
