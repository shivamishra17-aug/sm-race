const { width, height } = window.screen;
const gameWidth = 960;
const gameHeight = 540;

const config = {
  type: Phaser.AUTO,
  width: gameWidth,
  height: gameHeight,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: "arcade",
    arcade: { gravity: { y: 900 }, debug: false }
  },
  scene: {
    preload,
    create,
    update
  }
};

let bike;
let terrain;
let controls;
let distanceText;
let speedText;
let sky;
let celestial;
let stars;

new Phaser.Game(config);

function preload() {
  this.load.image("bike", "https://labs.phaser.io/assets/sprites/car90.png");
}

function create() {
  sky = this.add.rectangle(gameWidth / 2, gameHeight / 2, gameWidth, gameHeight, 0x87ceeb);
  stars = this.add.group();

  for (let i = 0; i < 40; i++) {
    const star = this.add.circle(
      Phaser.Math.Between(0, gameWidth),
      Phaser.Math.Between(20, 300),
      2,
      0xffffff
    ).setAlpha(0);

    stars.add(star);
  }

  celestial = this.add.circle(770, 90, 48, 0xffdd55);

  terrain = this.physics.add.staticGroup();

  const ground = terrain.create(480, 500, null).setDisplaySize(960, 80).setVisible(false);
  ground.body.updateFromGameObject();

  const road = this.add.rectangle(480, 500, 2000, 80, 0x654321);
  road.setDepth(-1);

  bike = this.physics.add.sprite(180, 420, "bike");
  bike.setBounce(0.15);
  bike.setCollideWorldBounds(true);
  bike.setScale(0.7);

  this.physics.add.collider(bike, terrain);

  controls = this.input.addPointer(2);
  createButtons(this);

  distanceText = this.add.text(20, 20, "Distance: 0 m", {
    fontSize: "24px",
    fill: "#ffffff",
    stroke: "#000000",
    strokeThickness: 4
  });

  speedText = this.add.text(20, 52, "Speed: 0", {
    fontSize: "24px",
    fill: "#ffffff",
    stroke: "#000000",
    strokeThickness: 4
  });

  this.cameras.main.setBounds(0, 0, 2000, gameHeight);
  this.cameras.main.startFollow(bike, true, 0.08, 0.08);
  this.cameras.main.setZoom(1);

  distanceText.setScrollFactor(0);
  speedText.setScrollFactor(0);

  this.time.addEvent({
    delay: 15000,
    callback: toggleTheme,
    callbackScope: this,
    loop: true
  });
}

function update() {
  const pointer = this.input.activePointer;
  const gamePointerX = pointer.x / this.scale.displayScaleX;

  let accelerate = false;
  let brake = false;

  if (controls.pointer1.isDown || controls.pointer2.isDown) {
    const points = [controls.pointer1, controls.pointer2];

    points.forEach((point) => {
      if (point.isDown) {
        if (point.x < window.innerWidth / 2) brake = true;
        else accelerate = true;
      }
    });
  }

  if (accelerate) {
    bike.setAccelerationX(260);
  } else if (brake) {
    bike.setAccelerationX(-180);
  } else {
    bike.setAccelerationX(0);
  }

  const speed = Math.round(Math.abs(bike.body.velocity.x) / 4);
  const distance = Math.max(0, Math.round((bike.x - 180) / 10));

  speedText.setText("Speed: " + speed);
  distanceText.setText("Distance: " + distance + " m");
}

function createButtons(scene) {
  const left = scene.add.circle(110, 460, 52, 0x000000, 0.45)
    .setScrollFactor(0)
    .setInteractive();

  const right = scene.add.circle(850, 460, 52, 0x000000, 0.45)
    .setScrollFactor(0)
    .setInteractive();

  left.setDepth(100);
  right.setDepth(100);

  scene.add.text(93, 445, "◀", { fontSize: "42px", color: "#ffffff" }).setScrollFactor(0).setDepth(101);
  scene.add.text(833, 445, "▶", { fontSize: "42px", color: "#ffffff" }).setScrollFactor(0).setDepth(101);
}

let night = false;

function toggleTheme() {
  night = !night;

  if (night) {
    sky.setFillStyle(0x08142a);
    celestial.setFillStyle(0xdde7ff);
    stars.children.iterate((star) => star.setAlpha(1));
  } else {
    sky.setFillStyle(0x87ceeb);
    celestial.setFillStyle(0xffdd55);
    stars.children.iterate((star) => star.setAlpha(0));
  }
}