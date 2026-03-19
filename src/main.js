import Phaser from 'phaser';

class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  preload() {}

  create() {
    // --- Nodes (fixed world coordinates) ---
    const home    = { key: 'home',    x: () => 1500, y: () => 1000, r: 120, type: 'planet',  visited: true  };
    const planet2 = { key: 'planet2', x: () => 400,  y: () => 300,  r: 40,  type: 'planet',  visited: false };
    const station = { key: 'station', x: () => 2100, y: () => 400,  w: 28, h: 20, type: 'station', visited: false };
    const mid1 = { key: 'mid1', x: () => (home.x() + planet2.x()) / 2, y: () => (home.y() + planet2.y()) / 2, r: 10, type: 'waypoint' };
    const mid2 = { key: 'mid2', x: () => (home.x() + station.x()) / 2, y: () => (home.y() + station.y()) / 2, r: 10, type: 'waypoint' };

    // --- Graph edges (adjacency) ---
    home.neighbors    = [mid1, mid2];
    planet2.neighbors = [mid1];
    station.neighbors = [mid2];
    mid1.neighbors    = [home, planet2];
    mid2.neighbors    = [home, station];

    this.allNodes = [home, planet2, station, mid1, mid2];
    this.edges    = [[home, mid1], [mid1, planet2], [home, mid2], [mid2, station]];

    this.currentNode = home;
    this.selectedIdx = -1;
    this.pulseOffset = 0;
    this.activeRotation = 0;

    this.graphics    = this.add.graphics();
    this.menuGraphics = this.add.graphics();
    this.menuText     = this.add.text(0, 0, '', { fontSize: '16px', color: '#ffffff' }).setVisible(false);
    this.menuOpt1     = this.add.text(0, 0, '1. yes', { fontSize: '14px', color: '#00ff88' }).setVisible(false);
    this.menuOpt2     = this.add.text(0, 0, '2. no',  { fontSize: '14px', color: '#ff4444' }).setVisible(false);
    this.menuVisible  = false;

    this.cameras.main.centerOn(home.x(), home.y());
    this.draw();

    this.menuOption = 0; // 0 = yes, 1 = no

    const keys = this.input.keyboard.addKeys({
      left:  Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up:    Phaser.Input.Keyboard.KeyCodes.UP,
      down:  Phaser.Input.Keyboard.KeyCodes.DOWN,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
    });

    const getAngle = (from, to) =>
      Math.atan2(to.y() - from.y(), to.x() - from.x());

    const cycleNeighbor = (dir) => {
      // dir: -1 = left (cos < 0), 1 = right (cos >= 0)
      const sideNeighbors = this.currentNode.neighbors.filter(n => {
        const a = getAngle(this.currentNode, n);
        return dir === -1 ? Math.cos(a) < 0 : Math.cos(a) >= 0;
      });

      const current = this.selectedIdx >= 0 ? this.currentNode.neighbors[this.selectedIdx] : null;
      const sideIdx = sideNeighbors.indexOf(current);

      if (sideIdx === -1) {
        // nothing selected on this side — select first
        this.selectedIdx = sideNeighbors.length > 0
          ? this.currentNode.neighbors.indexOf(sideNeighbors[0])
          : -1;
      } else {
        // cycle through, wrap to none
        const next = sideIdx + 1;
        this.selectedIdx = next < sideNeighbors.length
          ? this.currentNode.neighbors.indexOf(sideNeighbors[next])
          : -1;
      }

      this.hideMenu();
      const target = this.selectedIdx >= 0
        ? this.currentNode.neighbors[this.selectedIdx]
        : this.currentNode;
      this.panToNode(target);
      this.cameras.main.setZoom(1);
      this.draw();
    };

    keys.left.on('down',  () => { if (!this.menuVisible) cycleNeighbor(-1); });
    keys.right.on('down', () => { if (!this.menuVisible) cycleNeighbor(1); });

    keys.up.on('down', () => {
      if (this.menuVisible) {
        this.menuOption = (this.menuOption + 1) % 2;
        this.refreshMenuOptions();
        return;
      }
      if (this.selectedIdx >= 0) {
        const neighbor = this.currentNode.neighbors[this.selectedIdx];
        if (neighbor.type !== 'waypoint' && !neighbor.visited) return;
      }
      this.menuOption = 0;
      this.toggleMenu();
    });

    keys.down.on('down', () => {
      if (this.menuVisible) {
        this.menuOption = (this.menuOption + 1) % 2;
        this.refreshMenuOptions();
        return;
      }
      this.hideMenu();
      this.draw();
    });

    keys.enter.on('down', () => {
      if (!this.menuVisible) return;
      if (this.menuOption === 0 && this.selectedIdx >= 0) {
        this.currentNode = this.currentNode.neighbors[this.selectedIdx];
        this.currentNode.visited = true;
        // arriving at a waypoint unlocks connected planets/stations
        if (this.currentNode.type === 'waypoint') {
          this.currentNode.neighbors.forEach(n => { if (n.type !== 'waypoint') n.visited = true; });
        }
        this.selectedIdx = -1;
        this.panToNode(this.currentNode, 500);
        this.cameras.main.zoomTo(1.3, 500, 'Power2');
        this.draw();
      }
      this.hideMenu();
    });

    this.scale.on('resize', () => this.hideMenu());
  }

  panToNode(node, duration = 300) {
    this.cameras.main.pan(node.x(), node.y(), duration, 'Power2');
  }

  dashedCircle(g, x, y, r, color, lineWidth) {
    const dash = 0.22, gap = 0.12, total = dash + gap;
    g.lineStyle(lineWidth, color, 1);
    let angle = this.activeRotation;
    const end = this.activeRotation + Math.PI * 2;
    while (angle < end) {
      const a1 = angle;
      const a2 = Math.min(angle + dash, end);
      g.lineBetween(
        x + r * Math.cos(a1), y + r * Math.sin(a1),
        x + r * Math.cos(a2), y + r * Math.sin(a2)
      );
      angle += total;
    }
  }

  toggleMenu() {
    this.menuVisible ? this.hideMenu() : this.showMenu();
  }

  showMenu() {
    const isTravel = this.selectedIdx >= 0;
    const node = isTravel ? this.currentNode.neighbors[this.selectedIdx] : this.currentNode;
    const nodeR = node.r ?? Math.max(node.w, node.h) / 2;
    const pad = 10, w = 100, lineH = 22;
    const rows = isTravel ? 3 : 1; // title + 2 options, or just title
    const h = pad + rows * lineH + pad;
    const bx = node.x() - w / 2;
    const by = node.y() - nodeR - h - 20;

    this.menuGraphics.clear();
    this.menuGraphics.fillStyle(0x111111, 0.9);
    this.menuGraphics.fillRect(bx, by, w, h);
    this.menuGraphics.lineStyle(1, 0xffffff, 0.6);
    this.menuGraphics.strokeRect(bx, by, w, h);

    const label = isTravel ? 'travel?' : 'info';
    this.menuText.setText(label).setPosition(bx + pad, by + pad).setVisible(true);

    if (isTravel) {
      this.menuOpt1.setPosition(bx + pad, by + pad + lineH).setVisible(true);
      this.menuOpt2.setPosition(bx + pad, by + pad + lineH * 2).setVisible(true);
      this.refreshMenuOptions();
    } else {
      this.menuOpt1.setVisible(false);
      this.menuOpt2.setVisible(false);
    }

    this.menuVisible = true;
  }

  refreshMenuOptions() {
    this.menuOpt1.setText(this.menuOption === 0 ? '> 1. yes' : '  1. yes');
    this.menuOpt2.setText(this.menuOption === 1 ? '> 2. no'  : '  2. no');
  }

  hideMenu() {
    this.menuGraphics.clear();
    this.menuText.setVisible(false);
    this.menuOpt1.setVisible(false);
    this.menuOpt2.setVisible(false);
    this.menuVisible = false;
  }

  draw() {
    const g = this.graphics;
    const selectedNeighbor = this.selectedIdx >= 0 ? this.currentNode.neighbors[this.selectedIdx] : null;
    // when at a waypoint, the selected planet/station neighbor is the destination
    const destinationNode = this.currentNode.type === 'waypoint' && selectedNeighbor?.type !== 'waypoint'
      ? selectedNeighbor
      : null;
    const activeColor = 0xff8800;
    const pulseOffset = this.pulseOffset;

    g.clear();

    // --- Lines (bottom layer) ---
    for (const [a, b] of this.edges) {
      const isSelected = selectedNeighbor && (
        (a === this.currentNode && b === selectedNeighbor) ||
        (b === this.currentNode && a === selectedNeighbor));
      const otherEnd = a === this.currentNode ? b : b === this.currentNode ? a : null;
      const unreachable = otherEnd && otherEnd.type !== 'waypoint' && otherEnd.visited === false;
      const color = isSelected ? 0x3a9e6e : unreachable ? 0x555555 : 0xffffff;
      g.lineStyle(2, color, 1);
      g.lineBetween(a.x(), a.y(), b.x(), b.y());
    }

    // --- Waypoints ---
    for (const node of this.allNodes) {
      if (node.type !== 'waypoint') continue;
      const isCurrent  = node === this.currentNode;
      const isSelected = node === selectedNeighbor;
      g.fillStyle(0xffffff, 1);
      g.fillCircle(node.x(), node.y(), node.r);
      if (isCurrent || isSelected) {
        const r = node.r + 8 + (isCurrent && !selectedNeighbor ? pulseOffset : isSelected ? pulseOffset : 0);
        const color = isCurrent ? activeColor : 0x3a9e6e;
        this.dashedCircle(g, node.x(), node.y(), r, color, 3);
      }
    }

    // --- Planets ---
    for (const node of this.allNodes) {
      if (node.type !== 'planet') continue;
      const isCurrent  = node === this.currentNode;
      const isSelected = node === selectedNeighbor;
      g.fillStyle(node.visited ? 0x2244cc : 0x555555, 1);
      g.fillCircle(node.x(), node.y(), node.r);
      if (isCurrent || node === destinationNode) {
        const r = node.r + 12 + ((isCurrent && !selectedNeighbor) || node === destinationNode ? pulseOffset : 0);
        const color = isCurrent ? activeColor : 0x3a9e6e;
        this.dashedCircle(g, node.x(), node.y(), r, color, 3);
      }
    }

    // --- Station ---
    for (const node of this.allNodes) {
      if (node.type !== 'station') continue;
      const isCurrent = node === this.currentNode;
      g.fillStyle(0xaaaaaa, 1);
      g.fillRect(node.x() - node.w / 2, node.y() - node.h / 2, node.w, node.h);
      if (isCurrent || node === destinationNode) {
        const r = Math.max(node.w, node.h) / 2 + 10 + ((isCurrent && !selectedNeighbor) || node === destinationNode ? pulseOffset : 0);
        const color = isCurrent ? activeColor : 0x3a9e6e;
        this.dashedCircle(g, node.x(), node.y(), r, color, 3);
      }
    }
  }

  update(time, delta) {
    this.pulseOffset = Math.sin(time / 300) * 1.5;
    this.activeRotation += (delta / 13333) * Math.PI * 2;
    this.draw();
  }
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
