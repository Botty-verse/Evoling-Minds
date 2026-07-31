import Phaser from "phaser";
import type { ConceptId, SaveGame } from "./types";

type DiscoverHandler = (concept: ConceptId, message: string, x: number, y: number) => void;
type MoveHandler = (x: number, y: number, energy: number) => void;

export function createGame(
  parent: string,
  save: SaveGame,
  onDiscover: DiscoverHandler,
  onMove: MoveHandler,
): Phaser.Game {
  class Meadow extends Phaser.Scene {
    private creature!: Phaser.GameObjects.Container;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private keys!: Record<string, Phaser.Input.Keyboard.Key>;
    private energy = save.creature.energy;
    private lastSaved = 0;

    create() {
      this.cameras.main.setBackgroundColor("#dbe8bb");
      const g = this.add.graphics();
      g.fillStyle(0xbed18e).fillRect(0, 0, 800, 540);
      for (let i = 0; i < 28; i++) {
        g.fillStyle(i % 2 ? 0x8eb76e : 0xa6c77b, 0.55);
        g.fillCircle((i * 91) % 800, (i * 47) % 540, 18 + (i % 4) * 8);
      }

      this.add.text(22, 18, "MOSSY MEADOW  •  First awakening", {
        color: "#314536", fontFamily: "Arial", fontSize: "14px", fontStyle: "bold",
      });
      this.add.text(22, 42, "Move with WASD or arrow keys. Discover all three memories.", {
        color: "#53644f", fontFamily: "Arial", fontSize: "13px",
      });

      const shadow = this.add.ellipse(0, 18, 50, 19, 0x203a2e, 0.2);
      const body = this.add.circle(0, 0, 25, 0xf4eee0).setStrokeStyle(3, 0x314536);
      const leftEar = this.add.triangle(-17, -21, 0, 18, 16, 0, 16, 18, 0xd99a7b);
      const rightEar = this.add.triangle(17, -21, 0, 0, 16, 18, 16, 0, 0xd99a7b);
      const eyes = this.add.text(-12, -10, "••", { color: "#24372d", fontSize: "15px" });
      this.creature = this.add.container(save.creature.position.x, save.creature.position.y, [
        shadow, leftEar, rightEar, body, eyes,
      ]);
      this.physics.add.existing(this.creature);
      const physicsBody = this.creature.body as Phaser.Physics.Arcade.Body;
      physicsBody.setCircle(25, -25, -25).setCollideWorldBounds(true);

      // Collision handlers need Milo's physics body to exist first.
      this.createDiscovery(150, 355, "berry", 0xb95057, "Milo found a sweet berry.");
      this.createDiscovery(635, 150, "energy", 0xf3c654, "Warm sunlight restored Milo's energy.");
      this.createDiscovery(645, 420, "shelter", 0x765a45, "A hollow log feels safe.");

      this.cursors = this.input.keyboard!.createCursorKeys();
      this.keys = this.input.keyboard!.addKeys("W,A,S,D") as Record<string, Phaser.Input.Keyboard.Key>;
    }

    private createDiscovery(x: number, y: number, concept: ConceptId, color: number, message: string) {
      const halo = this.add.circle(x, y, 28, color, 0.16);
      this.tweens.add({ targets: halo, scale: 1.25, alpha: 0.05, yoyo: true, repeat: -1, duration: 1100 });
      const item = this.add.circle(x, y, 13, color).setStrokeStyle(3, 0xffffff, 0.7);
      const label = this.add.text(x, y + 25, concept.toUpperCase(), {
        color: "#314536", fontFamily: "Arial", fontSize: "10px", fontStyle: "bold",
      }).setOrigin(0.5);
      if (save.creature.discoveries.includes(concept)) {
        item.setAlpha(0.25); label.setAlpha(0.45);
        return;
      }
      this.physics.add.existing(item, true);
      this.physics.add.overlap(this.creature, item, () => {
        item.destroy(); halo.destroy(); label.destroy();
        if (concept === "energy") this.energy = Math.min(100, this.energy + 24);
        onDiscover(concept, message, this.creature.x, this.creature.y);
      });
    }

    update(time: number) {
      const body = this.creature.body as Phaser.Physics.Arcade.Body;
      const left = this.cursors.left.isDown || this.keys.A.isDown;
      const right = this.cursors.right.isDown || this.keys.D.isDown;
      const up = this.cursors.up.isDown || this.keys.W.isDown;
      const down = this.cursors.down.isDown || this.keys.S.isDown;
      body.setVelocity((Number(right) - Number(left)) * 145, (Number(down) - Number(up)) * 145);
      body.velocity.normalize().scale(body.velocity.length() ? 145 : 0);
      if (body.velocity.length()) this.energy = Math.max(0, this.energy - 0.008);
      if (time - this.lastSaved > 600) {
        onMove(this.creature.x, this.creature.y, this.energy);
        this.lastSaved = time;
      }
    }
  }

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: 800,
    height: 540,
    backgroundColor: "#bed18e",
    physics: { default: "arcade", arcade: { debug: false } },
    scene: Meadow,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  });
}
