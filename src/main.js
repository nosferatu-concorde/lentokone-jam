import Phaser from 'phaser';

class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  preload() {}

  create() {
    this.label = this.add.text(
      this.scale.width / 2,
      this.scale.height / 2,
      'Lentokone Jam',
      { fontSize: '32px', color: '#ffffff' }
    ).setOrigin(0.5);

    this.scale.on('resize', (gameSize) => {
      this.label.setPosition(gameSize.width / 2, gameSize.height / 2);
    });
  }

  update() {}
}

const config = {
  type: Phaser.AUTO,
  backgroundColor: '#1a1a2e',
  scale: {
    mode: Phaser.Scale.RESIZE,
    parent: document.body,
    width: '100%',
    height: '100%',
  },
  scene: [GameScene],
};

new Phaser.Game(config);
