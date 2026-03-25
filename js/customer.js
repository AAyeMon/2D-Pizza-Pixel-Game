class Customer {

  constructor(game, options = {}) {
    this.game = game;

    this.x = options.x ?? 1270;
    this.y = options.y ?? (game.worldHeight + 200);
    this.speed = 200;

    this.walkSprite = game.assets.customerWalkUp;
    this.walkFrames = 4;
    this.walkFrame = 0;
    this.walkFrameTime = 0;
    this.walkFrameDuration = 0.15;

    this.eatSprite = game.assets.customerEatingHappy;
    this.eatFrames = 4;
    this.eatFrame = 0;
    this.eatFrameTime = 0;
    this.eatFrameDuration = 0.2;

    this.seatedSprite = game.assets.customerSeatedPepperoni;
    this.width = 150;
    this.height = 250;

    this.state = 'walkingToTable';
    this.orderType = 'pepperoni';

    // find target table 1
    const table = game.objects.find(o => o.id === 'idleTable1');
    if (table) {
      this.table = table;
      this.seatX = table.x;
      this.seatY = table.y;
      this.targetX = table.x;
      this.targetY = table.y + 60;
    } else {
      this.table = null;
      this.targetX = this.x;
      this.targetY = this.y;
      this.seatX = this.x;
      this.seatY = this.y;
      this.state = 'idle';
    }

    this._eatTotalTime = 0;
  }

  isNearGirl(range = 120) {
    const g = this.game.girl;
    return Math.hypot(this.x - g.x, this.y - g.y) < range;
  }

  update(dt) {
    if (this.state === 'walkingToTable') {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 60) {
        this.x = this.targetX;
        this.y = this.targetY;
        this.state = 'waiting';
        if (this.table) {
          this.table.visible = false;
        }
        return;
      }

      const vx = (dx / dist) * this.speed;
      const vy = (dy / dist) * this.speed;
      this.x += vx * dt;
      this.y += vy * dt;

      if (this.walkSprite && this.walkSprite.complete) {
        this.walkFrameTime += dt;
        if (this.walkFrameTime >= this.walkFrameDuration) {
          this.walkFrameTime -= this.walkFrameDuration;
          this.walkFrame = (this.walkFrame + 1) % this.walkFrames;
        }
      }

    } else if (this.state === 'eating') {
      if (this.eatSprite && this.eatSprite.complete) {
        this.eatFrameTime += dt;
        if (this.eatFrameTime >= this.eatFrameDuration) {
          this.eatFrameTime -= this.eatFrameDuration;
          this.eatFrame = (this.eatFrame + 1) % this.eatFrames;
        }
      }

      this._eatTotalTime += dt;
      if (this._eatTotalTime > 4) {
        if (this.table) {
          this.table.visible = true;
        }
        this._done = true;
      }
    }
  }

  draw(ctx) {
    if (this.state === 'walkingToTable') {
      const sheet = this.walkSprite;
      if (sheet && sheet.complete) {
        const frameWidth = sheet.naturalWidth / this.walkFrames;
        const frameHeight = sheet.naturalHeight;
        const sx = this.walkFrame * frameWidth;

        ctx.drawImage(
          sheet,
          sx, 0,
          frameWidth, frameHeight,
          this.x - this.width / 2,
          this.y - this.height,
          this.width,
          this.height
        );
        return;
      }
    }

    if (this.state === 'waiting') {
      const img = this.seatedSprite;
      if (img && img.complete) {
        ctx.drawImage(
          img,
          this.seatX - this.width / 2,
          this.seatY - this.height + 140,
          this.width = 240,
          this.height = 300
        );
        return;
      }
    }

    if (this.state === 'eating') {
      const sheet = this.eatSprite;
      if (sheet && sheet.complete) {
        const rawFrameWidth = sheet.naturalWidth / this.eatFrames;
        const rawFrameHeight = sheet.naturalHeight;

        const cropLeft = 3;
        const cropRight = 3;
        const cropTop = 0;
        const cropBottom = 0;

        const frameWidth = rawFrameWidth - cropLeft - cropRight;
        const frameHeight = rawFrameHeight - cropTop - cropBottom;
        const sx = this.eatFrame * rawFrameWidth + cropLeft;
        const sy = cropTop;

        const eatDrawW = this.width * 0.55;
        const eatDrawH = this.height * 0.55;

        ctx.drawImage(
          sheet,
          sx, sy,
          frameWidth, frameHeight,
          this.x - eatDrawW / 2,
          this.y - eatDrawH + 30,
          eatDrawW,
          eatDrawH
        );
        return;
      }
    }
  }

  tryServe() {
    const girl = this.game.girl;
    if (this.state !== 'waiting') return false;
    if (!this.isNearGirl(180)) return false;

    if (girl.heldItem === 'bakedPepperoniPizza') {
      girl.heldItem = null;
      this.state = 'eating';
      this._eatTotalTime = 0;

      if (this.game && typeof this.game.money === 'number') {
        this.game.money += 60;
      }

      return true;
    }
    return false;
  }
}

class Customer2 {

  constructor(game, options = {}) {
    this.game = game;

    this.x = options.x ?? 1270;
    this.y = options.y ?? (game.worldHeight + 200);
    this.speed = 200;

    this.walkSprite = game.assets.customer2WalkUp;
    this.walkFrames = 4;
    this.walkFrame = 0;
    this.walkFrameTime = 0;
    this.walkFrameDuration = 0.15;

    this.eatSprite = game.assets.customer2EatingHappy;
    this.eatFrames = 4;
    this.eatFrame = 0;
    this.eatFrameTime = 0;
    this.eatFrameDuration = 0.2;

    this.seatedSprite = game.assets.customer2SeatedVeggie;
    this.width = 150;
    this.height = 250;

    this.state = 'walkingToTable';
    this.orderType = 'veggie';

    const table = game.objects.find(o => o.id === 'idleTable2');
    if (table) {
      this.table = table;
      this.seatX = table.x;
      this.seatY = table.y;
      this.targetX = table.x;
      this.targetY = table.y + 60;
    } else {
      this.table = null;
      this.targetX = this.x;
      this.targetY = this.y;
      this.seatX = this.x;
      this.seatY = this.y;
      this.state = 'idle';
    }

    this._eatTotalTime = 0;
  }

  isNearGirl(range = 120) {
    const g = this.game.girl;
    return Math.hypot(this.x - g.x, this.y - g.y) < range;
  }

  update(dt) {
    if (this.state === 'walkingToTable') {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 60) {
        this.x = this.targetX;
        this.y = this.targetY;
        this.state = 'waiting';
        if (this.table) {
          this.table.visible = false;
        }
        return;
      }

      const vx = (dx / dist) * this.speed;
      const vy = (dy / dist) * this.speed;
      this.x += vx * dt;
      this.y += vy * dt;

      if (this.walkSprite && this.walkSprite.complete) {
        this.walkFrameTime += dt;
        if (this.walkFrameTime >= this.walkFrameDuration) {
          this.walkFrameTime -= this.walkFrameDuration;
          this.walkFrame = (this.walkFrame + 1) % this.walkFrames;
        }
      }

    } else if (this.state === 'eating') {
      if (this.eatSprite && this.eatSprite.complete) {
        this.eatFrameTime += dt;
        if (this.eatFrameTime >= this.eatFrameDuration) {
          this.eatFrameTime -= this.eatFrameDuration;
          this.eatFrame = (this.eatFrame + 1) % this.eatFrames;
        }
      }

      this._eatTotalTime += dt;
      if (this._eatTotalTime > 4) {
        if (this.table) {
          this.table.visible = true;
        }
        this._done = true;
      }
    }
  }

  draw(ctx) {
    if (this.state === 'walkingToTable') {
      const sheet = this.walkSprite;
      if (sheet && sheet.complete) {
        const frameWidth = sheet.naturalWidth / this.walkFrames;
        const frameHeight = sheet.naturalHeight;
        const sx = this.walkFrame * frameWidth;

        ctx.drawImage(
          sheet,
          sx, 0,
          frameWidth, frameHeight,
          this.x - this.width / 2,
          this.y - this.height,
          this.width,
          this.height
        );
        return;
      }
    }

    if (this.state === 'waiting') {
      const img = this.seatedSprite;
      if (img && img.complete) {
        ctx.drawImage(
          img,
          this.seatX - this.width / 2,
          this.seatY - this.height + 140,
          this.width = 240,
          this.height = 300
        );
        return;
      }
    }

    if (this.state === 'eating') {
      const sheet = this.eatSprite;
      if (sheet && sheet.complete) {
        const rawFrameWidth = sheet.naturalWidth / this.eatFrames;
        const rawFrameHeight = sheet.naturalHeight;

        const cropLeft = 3;
        const cropRight = 3;
        const cropTop = 0;
        const cropBottom = 0;

        const frameWidth = rawFrameWidth - cropLeft - cropRight;
        const frameHeight = rawFrameHeight - cropTop - cropBottom;
        const sx = this.eatFrame * rawFrameWidth + cropLeft;
        const sy = cropTop;

        const eatDrawW = this.width * 0.55;
        const eatDrawH = this.height * 0.55;

        ctx.drawImage(
          sheet,
          sx, sy,
          frameWidth, frameHeight,
          this.x - eatDrawW / 2,
          this.y - eatDrawH + 30,
          eatDrawW,
          eatDrawH
        );
        return;
      }
    }
  }

  tryServe() {
    const girl = this.game.girl;
    if (this.state !== 'waiting') return false;
    if (!this.isNearGirl(180)) return false;

    if (girl.heldItem === 'bakedVeggiePizza') {
      girl.heldItem = null;
      this.state = 'eating';
      this._eatTotalTime = 0;

      if (this.game && typeof this.game.money === 'number') {
        this.game.money += 50;
      }

      return true;
    }
    return false;
  }
}

function spawnCustomer(game) {
  const c = new Customer(game);
  if (!game.customers) game.customers = [];
  game.customers.push(c);
}

function spawnCustomer2(game) {
  const c = new Customer2(game);
  if (!game.customers2) game.customers2 = [];
  game.customers2.push(c);
}

window.Customer = Customer;
window.Customer2 = Customer2;
window.spawnCustomer = spawnCustomer;
window.spawnCustomer2 = spawnCustomer2;
