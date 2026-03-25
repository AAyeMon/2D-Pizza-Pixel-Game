class Game {

  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;

    this.worldWidth = canvas.width * 2;
    this.worldHeight = canvas.height * 2;
    this.roomWidth = this.worldWidth;
    this.roomHeight = this.worldHeight;

    const START_X = 1270;
    const START_Y = 1350;
    this.girl = new Girl(
      START_X,
      START_Y,
      assets.girlIdle,
      assets.girlWalkRight,
      assets.girlWalkLeft,
      assets.girlWalkDown,
      assets.girlWalkUp
    );

    this.cameraX = this.girl.x;
    this.cameraY = this.girl.y;
    this.zoom = 0.7;

    this.messageShown = false;
    this.cakeMessageTime = 0;    
    this.cakeMessageText = 'Happy Birthday!';

    this.money = 0;

    this.objects = [];
    setupObjects(this);

    this.customers = [];
    this.customers2 = [];

    spawnCustomer(this);
    spawnCustomer2(this);

    this.customer1Visits = 1;
    this.customer2Visits = 1;
    this.nextCustomer1Timer = null;
    this.nextCustomer2Timer = null;

    if (this.assets.house) {
      this.assets.house.addEventListener('load', () => {
        const imgW = this.assets.house.naturalWidth;
        const imgH = this.assets.house.naturalHeight;
        if (imgW && imgH) {
          this.worldWidth = imgW;
          this.worldHeight = imgH;
          this.roomWidth = imgW;
          this.roomHeight = imgH;

          setupObjects(this);

          const table1 = this.objects.find(o => o.id === 'idleTable1');
          if (table1 && this.customers) {
            for (const c of this.customers) {
              c.table = table1;
              c.seatX = table1.x;
              c.seatY = table1.y;
              if (c.state === 'walkingToTable') {
                c.targetX = table1.x;
                c.targetY = table1.y + 60;
              }
            }
          }

          const table2 = this.objects.find(o => o.id === 'idleTable2');
          if (table2 && this.customers2) {
            for (const c of this.customers2) {
              c.table = table2;
              c.seatX = table2.x;
              c.seatY = table2.y;
              if (c.state === 'walkingToTable') {
                c.targetX = table2.x;
                c.targetY = table2.y + 60;
              }
            }
          }
        }
      });
    }

    this.walls = [
      { x: 500, y: 550, width: 400, height: 35 },
      { x: 560, y: 900, width: 460, height: 10 },
      { x: 560, y: 1300, width: 460, height: 3 },
      { x: 280, y: 885, width: 8, height: 690 },
      { x: 730, y: 380, width: 3, height: 300 },
      { x: 1900, y: 910, width: 460, height: 3 },
      { x: 1900, y: 1300, width: 460, height: 3 },
      { x: 2000, y: 550, width: 360, height: 3 },
      { x: 2230, y: 885, width: 8, height: 690 },
      { x: 1780, y: 380, width: 3, height: 300 },
      { x: 1300, y: 420, width: 800, height: 3 },
    ];
  }

  update(dt) {
    this.lastDt = dt;
    if (this.messageShown) return;
  
    if (this.cakeMessageTime > 0) {
      this.cakeMessageTime -= dt;
      if (this.cakeMessageTime < 0) this.cakeMessageTime = 0;
    }
      
    this.girl.update(dt, Keys, this.worldWidth, this.worldHeight, this.walls);

    for (const c of this.customers) {
      c.update(dt);
    }
    const finished1 = this.customers.filter(c => c._done);
    this.customers = this.customers.filter(c => !c._done);

    if (finished1.length > 0 && this.customer1Visits < 4 && this.nextCustomer1Timer === null) {
      const delay = 8 + Math.random() * 2;
      this.nextCustomer1Timer = delay;
    }

    if (this.nextCustomer1Timer !== null) {
      this.nextCustomer1Timer -= dt;
      if (this.nextCustomer1Timer <= 0) {
        this.nextCustomer1Timer = null;
        this.customer1Visits += 1;
        if (this.customer1Visits <= 4) {
          spawnCustomer(this);
          const table1 = this.objects.find(o => o.id === 'idleTable1');
          if (table1) {
            const last1 = this.customers[this.customers.length - 1];
            if (last1) {
              last1.table = table1;
              last1.seatX = table1.x;
              last1.seatY = table1.y;
              last1.targetX = table1.x;
              last1.targetY = table1.y + 60;
            }
          }
        }
      }
    }

    for (const c of this.customers2) {
      c.update(dt);
    }
    const finished2 = this.customers2.filter(c => c._done);
    this.customers2 = this.customers2.filter(c => !c._done);

    if (finished2.length > 0 && this.customer2Visits < 4 && this.nextCustomer2Timer === null) {
      const delay2 = 8 + Math.random() * 2;
      this.nextCustomer2Timer = delay2;
    }

    if (this.nextCustomer2Timer !== null) {
      this.nextCustomer2Timer -= dt;
      if (this.nextCustomer2Timer <= 0) {
        this.nextCustomer2Timer = null;
        this.customer2Visits += 1;
        if (this.customer2Visits <= 4) {
          spawnCustomer2(this);
          const table2 = this.objects.find(o => o.id === 'idleTable2');
          if (table2) {
            const last2 = this.customers2[this.customers2.length - 1];
            if (last2) {
              last2.table = table2;
              last2.seatX = table2.x;
              last2.seatY = table2.y;
              last2.targetX = table2.x;
              last2.targetY = table2.y + 60;
            }
          }
        }
      }
    }

    const followSpeed = 6;
    this.cameraX += (this.girl.x - this.cameraX) * followSpeed * dt;
    this.cameraY += (this.girl.y - this.cameraY) * followSpeed * dt;

    const halfViewW = this.canvas.width / (2 * this.zoom);
    const halfViewH = this.canvas.height / (2 * this.zoom);
    this.cameraX = Math.max(
      halfViewW,
      Math.min(this.worldWidth - halfViewW, this.cameraX)
    );
    this.cameraY = Math.max(
      halfViewH,
      Math.min(this.worldHeight - halfViewH, this.cameraY)
    );

    handleObjectInteraction(this, Keys);
  }

  showMessage() {
    this.messageShown = true;
    const msg = document.getElementById('message');
    if (msg) msg.classList.remove('hidden');
  }

  drawBackground() {
    const ctx = this.ctx;
    if (this.assets.house && this.assets.house.complete) {
      ctx.drawImage(
        this.assets.house,
        0,
        0,
        this.worldWidth,
        this.worldHeight
      );
    } else {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, this.worldWidth, this.worldHeight);
    }
  }

  drawGirl() {
    this.girl.draw(this.ctx);
  }

  render() {
    const ctx = this.ctx;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const z = this.zoom;
    const offsetX = this.canvas.width / 2;
    const offsetY = this.canvas.height / 2;
    ctx.setTransform(
      z, 0,
      0, z,
      -this.cameraX * z + offsetX,
      -this.cameraY * z + offsetY
    );

    this.drawBackground();

    for (const obj of this.objects) {
      obj.draw(ctx);
    }

    if (this.customers) {
      for (const c of this.customers) {
        c.draw(ctx);
      }
    }
    if (this.customers2) {
      for (const c of this.customers2) {
        c.draw(ctx);
      }
    }

    this.drawGirl();

if (this.cakeMessageTime > 0) {
  const ctx = this.ctx;

  const cake = this.objects.find(o => o.id === 'cake');
  if (cake) {
    const bubbleText = this.cakeMessageText || 'Happy Birthday!';

    const bx = cake.x;
    const by = cake.y - cake.height / 2 - 40;

    const paddingX = 16;
    const paddingY = 8;

    ctx.save();
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textWidth = ctx.measureText(bubbleText).width;
    const bubbleW = textWidth + paddingX * 2;
    const bubbleH = 36;

    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(
      bx - bubbleW / 2,
      by - bubbleH / 2,
      bubbleW,
      bubbleH,
      10
    );
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(bx, by + bubbleH / 2);
    ctx.lineTo(bx + 12, by + bubbleH / 2 + 12);
    ctx.lineTo(bx - 12, by + bubbleH / 2 + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#333';
    ctx.fillText(bubbleText, bx, by);

    ctx.restore();
  }
}

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = '24px Arial';
    ctx.fillStyle = '#000000ff';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(`💰$${this.money}         `, this.canvas.width - 20, 20);
  }
}

window.Game = Game;
