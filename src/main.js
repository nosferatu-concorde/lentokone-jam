import Phaser from 'phaser';

class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  preload() {}

  create() {
    this.planet = this.add.graphics();
    this.drawPlanet();

    this.scale.on('resize', () => this.drawPlanet());
  }

  drawPlanet() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.planet.clear();
    this.planet.fillStyle(0x2244cc, 1);
    this.planet.fillCircle(cx, cy, 120);

    this.planet.fillStyle(0x2244cc, 1);
    this.planet.fillCircle(60, 60, 40);

    this.planet.lineStyle(2, 0xffffff, 1);
    this.planet.lineBetween(cx, cy, 60, 60);

    this.planet.fillStyle(0xffffff, 1);
    this.planet.fillCircle((cx + 60) / 2, (cy + 60) / 2, 10);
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
