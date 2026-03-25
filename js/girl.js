class Girl {
  constructor(
    x,
    y,
    idleSprite,
    walkRightSprite,
    walkLeftSprite,
    walkDownSprite,
    walkUpSprite
  ) {
    this.x = x;
    this.y = y;
    this.speed = 350;

    this.idleSprite = idleSprite;
    this.walkRightSprite = walkRightSprite;
    this.walkLeftSprite = walkLeftSprite;
    this.walkDownSprite = walkDownSprite;
    this.walkUpSprite = walkUpSprite;

    this.totalFrames = 4;
    this.frameWidth = 0;
    this.frameHeight = 0;
    this._framesInitialized = false;

    this.width = 230;
    this.height = 230;

    this.currentFrame = 0;
    this.frameTime = 0;
    this.frameDuration = 0.12;
    this.isMoving = false;
    this.direction = 'down';

    this.heldItem = null;
    this.action = 'normal';

    this.pickupTime = 0;
    this.pickupDuration = 0.8;
    this.pickupFrames = 5;

    this.sauceTime = 0;
    this.sauceDuration = 0.8;
    this.sauceFrames = 5;

    this.toppingTime = 0;
    this.toppingDuration = 0.8;
    this.toppingFrames = 5;

    this.putOvenTime = 0;
    this.putOvenDuration = 0.8;
    this.putOvenFrames = 5;
  }

  startPickupDough() {
    this.action = 'pickup';
    this.pickupTime = 0;
  }

  startSauceCheese() {
    this.action = 'sauce';
    this.sauceTime = 0;
  }

  startToppingPepperoni() {
    this.action = 'toppingPepperoni';
    this.toppingTime = 0;
  }

  startToppingVeggie() {
    this.action = 'toppingVeggie';
    this.toppingTime = 0;
  }

  startPutInOven() {
    this.action = 'putInOven';
    this.putOvenTime = 0;
  }

  initFramesIfReady() {
    if (this._framesInitialized) return;
    const sheet = this.walkRightSprite;
    if (sheet && sheet.complete && sheet.naturalWidth && sheet.naturalHeight) {
      this.frameWidth = sheet.naturalWidth / this.totalFrames;
      this.frameHeight = sheet.naturalHeight;
      this._framesInitialized = true;
    }
  }

  update(dt, keys, roomWidth, roomHeight, walls = []) {
    this.initFramesIfReady();

    if (this.action === 'pickup') {
      this.isMoving = false;
      this.frameTime = 0;
      this.currentFrame = 0;

      this.pickupTime += dt;
      if (this.pickupTime >= this.pickupDuration) {
        this.action = 'normal';
        this.pickupTime = 0;
      }
      return;
    }

    if (this.action === 'sauce') {
      this.isMoving = false;
      this.frameTime = 0;
      this.currentFrame = 0;

      this.sauceTime += dt;
      if (this.sauceTime >= this.sauceDuration) {
        this.action = 'normal';
        this.heldItem = 'saucedPizza';
        this.sauceTime = 0;
      }
      return;
    }

    if (this.action === 'toppingPepperoni' || this.action === 'toppingVeggie') {
      this.isMoving = false;
      this.frameTime = 0;
      this.currentFrame = 0;

      this.toppingTime += dt;
      if (this.toppingTime >= this.toppingDuration) {
        this.toppingTime = 0;
        if (this.action === 'toppingPepperoni') {
          this.heldItem = 'pepperoniPizza';
        } else {
          this.heldItem = 'veggiePizza';
        }
        this.action = 'normal';
      }
      return;
    }

    if (this.action === 'putInOven') {
      this.isMoving = false;
      this.frameTime = 0;
      this.currentFrame = 0;

      this.putOvenTime += dt;
      if (this.putOvenTime >= this.putOvenDuration) {
        this.putOvenTime = 0;
        this.heldItem = null;
        this.action = 'normal';
      }
      return;
    }

    let dx = 0;
    let dy = 0;

    if (keys.up) dy -= 1;
    if (keys.down) dy += 1;
    if (keys.left) dx -= 1;
    if (keys.right) dx += 1;

    this.isMoving = dx !== 0 || dy !== 0;

    if (this.isMoving) {
      if (Math.abs(dx) > Math.abs(dy)) {
        this.direction = dx > 0 ? 'right' : 'left';
      } else {
        this.direction = dy > 0 ? 'down' : 'up';
      }
    }

    if (this.isMoving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      const nextX = this.x + dx * this.speed * dt;
      const nextY = this.y + dy * this.speed * dt;
      const halfW = this.width / 2;
      const halfH = this.height / 2;

      const minX = 30;
      const maxX = roomWidth - 50;
      const minY = 250;
      const maxY = roomHeight - 300;

      let clampedX = Math.max(minX + halfW, Math.min(maxX - halfW, nextX));
      let clampedY = Math.max(minY + halfH, Math.min(maxY - halfH, nextY));

      const collides = (x, y) => {
        const left = x - halfW;
        const right = x + halfW;
        const top = y - halfH;
        const bottom = y + halfH;

        return walls.some(w => {
          const wLeft = w.x - w.width / 2;
          const wRight = w.x + w.width / 2;
          const wTop = w.y - w.height / 2;
          const wBottom = w.y + w.height / 2;
          return (
            left < wRight &&
            right > wLeft &&
            top < wBottom &&
            bottom > wTop
          );
        });
      };

      let newX = this.x;
      let newY = this.y;

      if (!collides(clampedX, clampedY)) {
        newX = clampedX;
        newY = clampedY;
      }

      this.x = newX;
      this.y = newY;
    }

    if (this.isMoving) {
      this.frameTime += dt;
      if (this.frameTime >= this.frameDuration) {
        this.frameTime -= this.frameDuration;
        this.currentFrame = (this.currentFrame + 1) % this.totalFrames;
      }
    } else {
      this.currentFrame = 0;
      this.frameTime = 0;
    }
  }

  getCurrentWalkSprite() {
    switch (this.direction) {
      case 'right':
        return this.walkRightSprite;
      case 'left':
        return this.walkLeftSprite;
      case 'up':
        return this.walkUpSprite;
      case 'down':
      default:
        return this.walkDownSprite;
    }
  }

 drawIdle(ctx) {
  let idleSpriteToUse = this.idleSprite;
  let drawW = this.width;
  let drawH = this.height;

  if (
    this.heldItem === 'dough' &&
    window.gameAssets &&
    window.gameAssets.girlIdleDough &&
    window.gameAssets.girlIdleDough.complete
  ) {
    idleSpriteToUse = window.gameAssets.girlIdleDough;
  }

  if (
    this.heldItem === 'saucedPizza' &&
    window.gameAssets &&
    window.gameAssets.girlIdleSauceCheese &&
    window.gameAssets.girlIdleSauceCheese.complete
  ) {
    idleSpriteToUse = window.gameAssets.girlIdleSauceCheese;
  }

  if (
    this.heldItem === 'pepperoniPizza' &&
    window.gameAssets &&
    window.gameAssets.girlIdlePizzaPepperoni &&
    window.gameAssets.girlIdlePizzaPepperoni.complete
  ) {
    idleSpriteToUse = window.gameAssets.girlIdlePizzaPepperoni;
  }

  if (
    this.heldItem === 'veggiePizza' &&
    window.gameAssets &&
    window.gameAssets.girlIdlePizzaVeggie &&
    window.gameAssets.girlIdlePizzaVeggie.complete
  ) {
    idleSpriteToUse = window.gameAssets.girlIdlePizzaVeggie;
  }

  if (
    this.heldItem === 'bakedPepperoniPizza' &&
    window.gameAssets &&
    window.gameAssets.bakedPepperoniIdle &&
    window.gameAssets.bakedPepperoniIdle.complete
  ) {
    idleSpriteToUse = window.gameAssets.bakedPepperoniIdle;
    drawW = this.width * 0.8;   
    drawH = this.height * 0.8;
  }

  if (
    this.heldItem === 'bakedVeggiePizza' &&
    window.gameAssets &&
    window.gameAssets.bakedVeggieIdle &&
    window.gameAssets.bakedVeggieIdle.complete
  ) {
    idleSpriteToUse = window.gameAssets.bakedVeggieIdle;
    drawW = this.width * 0.8;   
    drawH = this.height * 0.8;
  }
if (idleSpriteToUse && idleSpriteToUse.complete) {
    ctx.drawImage(
      idleSpriteToUse,
      this.x - drawW / 2,
      this.y - drawH / 2,
      drawW,
      drawH
    );
  } else {
    ctx.fillStyle = '#ff99cc';
    ctx.fillRect(
      this.x - drawW / 2,
      this.y - drawH / 2,
      drawW,
      drawH
    );
  }
}

  draw(ctx) {
    this.initFramesIfReady();

if (
  this.action === 'pickup' &&
  window.gameAssets &&
  window.gameAssets.girlPickupDough
) {
  const sheet = window.gameAssets.girlPickupDough;
  if (sheet.complete) {
    const frameWidth = sheet.naturalWidth / this.pickupFrames;
    const frameHeight = sheet.naturalHeight;
    const frameIndex = Math.min(
      this.pickupFrames - 1,
      Math.floor((this.pickupTime / this.pickupDuration) * this.pickupFrames)
    );

    let drawW = this.width;
    let drawH = this.height;
    drawW = this.width * 0.55;
    drawH = this.height * 1.3;

    ctx.drawImage(
      sheet,
      frameIndex * frameWidth, 0,
      frameWidth, frameHeight,
      this.x - drawW / 2,
      this.y - drawH / 2,
      drawW,
      drawH
    );
    return;
  }
}

if (
  this.action === 'sauce' &&
  window.gameAssets &&
  window.gameAssets.girlSauceCheese
) {
  const sheet = window.gameAssets.girlSauceCheese;
  if (sheet.complete) {
    const frameWidth = sheet.naturalWidth / this.sauceFrames;
    const frameHeight = sheet.naturalHeight;
    const frameIndex = Math.min(
      this.sauceFrames - 1,
      Math.floor((this.sauceTime / this.sauceDuration) * this.sauceFrames)
    );

    let drawW = this.width;
    let drawH = this.height;
    drawW = this.width * 0.55;   
    drawH = this.height * 1.6;

    ctx.drawImage(
      sheet,
      frameIndex * frameWidth, 0,
      frameWidth, frameHeight,
      this.x - drawW / 2,
      this.y - drawH / 2,
      drawW,
      drawH
    );
    return;
  }
}

if (
  this.action === 'toppingPepperoni' &&
  window.gameAssets &&
  window.gameAssets.girlToppingPepperoni
) {
  const sheet = window.gameAssets.girlToppingPepperoni;
  if (sheet.complete) {
    const frameWidth = sheet.naturalWidth / this.toppingFrames;
    const frameHeight = sheet.naturalHeight;
    const frameIndex = Math.min(
      this.toppingFrames - 1,
      Math.floor((this.toppingTime / this.toppingDuration) * this.toppingFrames)
    );

    let drawW = this.width;
    let drawH = this.height;
    drawW = this.width * 0.5;
    drawH = this.height * 1.55;

    ctx.drawImage(
      sheet,
      frameIndex * frameWidth, 0,
      frameWidth, frameHeight,
      this.x - drawW / 2,
      this.y - drawH / 2,
      drawW,
      drawH
    );
    return;
  }
}

if (
  this.action === 'toppingVeggie' &&
  window.gameAssets &&
  window.gameAssets.girlToppingVeggie
) {
  const sheet = window.gameAssets.girlToppingVeggie;
  if (sheet.complete) {
    const frameWidth = sheet.naturalWidth / this.toppingFrames;
    const frameHeight = sheet.naturalHeight;
    const frameIndex = Math.min(
      this.toppingFrames - 1,
      Math.floor((this.toppingTime / this.toppingDuration) * this.toppingFrames)
    );

    let drawW = this.width;
    let drawH = this.height;
    drawW = this.width * 0.55;
    drawH = this.height * 1.55;

    ctx.drawImage(
      sheet,
      frameIndex * frameWidth, 0,
      frameWidth, frameHeight,
      this.x - drawW / 2,
      this.y - drawH / 2,
      drawW,
      drawH
    );
    return;
  }
}

    if (
      this.action === 'putInOven' &&
      window.gameAssets &&
      window.gameAssets.girlPutPizzaOven
    ) {
      const sheet = window.gameAssets.girlPutPizzaOven;
      if (sheet.complete) {
        const frameWidth = sheet.naturalWidth / this.putOvenFrames;
        const frameHeight = sheet.naturalHeight;
        const frameIndex = Math.min(
          this.putOvenFrames - 1,
          Math.floor((this.putOvenTime / this.putOvenDuration) * this.putOvenFrames)
        );

    let drawW = this.width * 0.5; 
    let drawH = this.height * 1.55; 

    ctx.drawImage(
      sheet,
      frameIndex * frameWidth, 0,
      frameWidth, frameHeight,
      this.x - drawW / 2,
      this.y - drawH / 2,
      drawW,
      drawH
    );
    return;

      }
    }

if (this.isMoving && this._framesInitialized) {
  const sprite = this.getCurrentWalkSprite();
  if (sprite && sprite.complete) {
    const sx = this.currentFrame * this.frameWidth;
    const sy = 0;

    let drawW = this.width;
    let drawH = this.height;

    if (this.direction === 'right') {
      drawW = this.width * 0.9;  
      drawH = this.height * 0.95;
    }

    if (this.direction === 'up') {
      drawW = this.width * 1.1;  
      drawH = this.height * 1.1;
    }

    if (this.direction === 'down') {
      drawW = this.width * 1.1; 
      drawH = this.height * 1.1;
    }

    ctx.drawImage(
      sprite,
      sx, sy,
      this.frameWidth, this.frameHeight,
      this.x - drawW / 2,
      this.y - drawH / 2,
      drawW,
      drawH
    );
    return;
  }
}


    // idle
    this.drawIdle(ctx);
  }
}

window.Girl = Girl;
