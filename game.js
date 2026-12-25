const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const WORLD_WIDTH = 4000;

let bike;
let distanceText;
let speedText;
let sky;
let celestial;
let stars;
let controls;
let night = false;

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#87ceeb",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: "arcade",
    arcade: { gravity: { y: 900 }, debug: false }
  },
  scene: { preload, create, update }
};

new Phaser.Game(config);

function preload() {
  const drawing = this.make.graphics({ x: 0, y: 0, add: false });
  drawing.lineStyle(5, 0x222222);
  drawing.strokeCircle(25, 42, 13);
  drawing.strokeCircle(75, 42, 13);
  drawing.lineStyle(4, 0x2879d0);
  drawing.lineBetween(25, 42, 42, 25);
  drawing.lineBetween(42, 25, 75, 42);
  drawing.lineBetween(25, 42, 60, 42);
  drawing.lineBetween(60, 42, 42, 25);
  drawing.lineStyle(4, 0x333333);
  drawing.lineBetween(42, 25, 37, 12);
  drawing.fillStyle(0xffcc99);
  drawing.fillCircle(45, 9, 7);
  drawing.lineStyle(6, 0xe74c3c);
  drawing.lineBetween(43, 19, 55, 34);
  drawing.lineBetween(55, 34, 60, 42);
  drawing.generateTexture("bike", 100, 60);
  drawing.destroy();
}

function create() {
  sky = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x87ceeb)
    .setScrollFactor(0)
    .setDepth(-10);

  stars = this.add.group();
  for (let i = 0; i < 40; i++) {
    stars.add(
      this.add.circle(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(20, 300),
        2,
        0xffffff
      ).setAlpha(0).setScrollFactor(0).setDepth(-9)
    );
  }

  celestial = this.add.circle(770, 90, 42, 0xffdd55)
    .setScrollFactor(0)
    .setDepth(-8);

  const ground = this.add.rectangle(WORLD_WIDTH / 2, 490, WORLD_WIDTH, 100, 0x79502b);
  this.physics.add.existing(ground, true);
  this.add.rectangle(WORLD_WIDTH / 2, 440, WORLD_WIDTH, 10, 0x58a84f).setDepth(1);

  bike = this.physics.add.sprite(180, 380, "bike");
  bike.setBounce(0.05);
  bike.setCollideWorldBounds(true);
  bike.setMaxVelocity(360, 900);
  bike.setDragX(260);
  bike.setDepth(2);
  this.physics.add.collider(bike, ground);

  controls = { accelerating: false, braking: false };
  createButtons(this);

  distanceText = this.add.text(20, 20, "Distance: 0 m", {
    fontSize: "24px",
    color: "#ffffff",
    stroke: "#000000",
    strokeThickness: 4
  }).setScrollFactor(0).setDepth(100);

  speedText = this.add.text(20, 52, "Speed: 0", {
    fontSize: "24px",
    color: "#ffffff",
    stroke: "#000000",
    strokeThickness: 4
  }).setScrollFactor(0).setDepth(100);

  this.add.text(GAME_WIDTH / 2, 28, "Hold GO to ride", {
    fontSize: "20px",
    color: "#ffffff",
    stroke: "#000000",
    strokeThickness: 3
  }).setOrigin(0.5).setScrollFactor(0).setDepth(100);

  this.physics.world.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
  this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
  this.cameras.main.startFollow(bike, true, 0.08, 0.08);

  this.time.addEvent({
    delay: 15000,
    callback: toggleTheme,
    callbackScope: this,
    loop: true
  });
}

function update() {
  if (controls.accelerating) {
    bike.setAccelerationX(280);
  } else if (controls.braking) {
    bike.setAccelerationX(-220);
  } else {
    bike.setAccelerationX(0);
  }

  const speed = Math.round(Math.abs(bike.body.velocity.x) / 4);
  const distance = Math.max(0, Math.round((bike.x - 180) / 10));
  speedText.setText("Speed: " + speed);
  distanceText.setText("Distance: " + distance + " m");
}

function createButtons(scene) {
  const brakeButton = scene.add.circle(110, 460, 52, 0x000000, 0.5)
    .setScrollFactor(0)
    .setDepth(100)
    .setInteractive();
  const goButton = scene.add.circle(850, 460, 52, 0x000000, 0.5)
    .setScrollFactor(0)
    .setDepth(100)
    .setInteractive();

  brakeButton.on("pointerdown", () => { controls.braking = true; });
  brakeButton.on("pointerup", () => { controls.braking = false; });
  brakeButton.on("pointerupoutside", () => { controls.braking = false; });
  goButton.on("pointerdown", () => { controls.accelerating = true; });
  goButton.on("pointerup", () => { controls.accelerating = false; });
  goButton.on("pointerupoutside", () => { controls.accelerating = false; });

  scene.add.text(110, 460, "BRAKE", {
    fontSize: "16px",
    color: "#ffffff",
    fontStyle: "bold"
  }).setOrigin(0.5).setScrollFactor(0).setDepth(101);

  scene.add.text(850, 460, "GO", {
    fontSize: "20px",
    color: "#ffffff",
    fontStyle: "bold"
  }).setOrigin(0.5).setScrollFactor(0).setDepth(101);
}

function toggleTheme() {
  night = !night;
  sky.setFillStyle(night ? 0x08142a : 0x87ceeb);
  celestial.setFillStyle(night ? 0xdde7ff : 0xffdd55);
  stars.getChildren().forEach((star) => star.setAlpha(night ? 1 : 0));
}
