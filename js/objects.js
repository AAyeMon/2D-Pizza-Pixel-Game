class GameObject {

  constructor({ id, x, y, width, height, sprite, onInteract = null, visible = true }) {

    this.id = id;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.sprite = sprite;
    this.onInteract = onInteract;
    this.visible = visible;
    this.bakeTime = 0;
    this.bakeDuration = 6; 
    this.baking = false;
    this.baked = false;
    this.bakedFlavour = null; 
    this.bakeFrameTime = 0;
    this.bakeFrame = 0;
  }

  draw(ctx) {
    if (!this.visible) return;
    if (this.sprite && this.sprite.complete) {
      ctx.drawImage(
        this.sprite,
        this.x - this.width / 2,
        this.y - this.height / 2,
        this.width,
        this.height
      );
    } else {
      ctx.fillStyle = '#c49a6c';
      ctx.fillRect(
        this.x - this.width / 2,
        this.y - this.height / 2,
        this.width,
        this.height
      );
    }

    if (this.id === 'oven') {
      if (this.baking && window.gameAssets && window.gameAssets.pizzaInOven) {
        const sheet = window.gameAssets.pizzaInOven;
        if (sheet.complete) {
          const frames = 5;
          const frameWidth = sheet.naturalWidth / frames;
          const frameHeight = sheet.naturalHeight;

          this.bakeFrameTime += 1 / 60;
          if (this.bakeFrameTime >= 0.15) {
            this.bakeFrameTime = 0;
            this.bakeFrame = (this.bakeFrame + 1) % frames;
          }

          const sx = this.bakeFrame * frameWidth;
          const scale = 0.2;
          const drawW = frameWidth * scale;
          const drawH = frameHeight * scale;
          const offsetX = -10;
          const offsetY = -30;

          ctx.drawImage(
            sheet,
            sx, 0,
            frameWidth, frameHeight,
            this.x - drawW / 2 + offsetX,
            this.y - drawH / 2 + offsetY,
            drawW,
            drawH
          );
        }
      }

      if (this.baked && !this.baking && this.bakedFlavour && window.gameAssets) {
        let pizzaSprite = null;
        if (this.bakedFlavour === 'pepperoni') {
          pizzaSprite = window.gameAssets.bakedPepperoni;
        } else if (this.bakedFlavour === 'veggie') {
          pizzaSprite = window.gameAssets.bakedVeggie;
        }

        if (pizzaSprite && pizzaSprite.complete) {
          const drawW = pizzaSprite.naturalWidth * 0.1;
          const drawH = pizzaSprite.naturalHeight * 0.1;
          const offsetX = -5;
          const offsetY = -20;

          ctx.drawImage(
            pizzaSprite,
            this.x - drawW / 2 + offsetX,
            this.y - drawH / 2 + offsetY,
            drawW,
            drawH
          );
        }
      }
    }
  }

  isNear(girl, range = 80) {
    const d = Math.hypot(this.x - girl.x, this.y - girl.y);
    return d < range;
  }
}

function setupObjects(game) {
  const objects = [];

  const desk = new GameObject({
    id: 'desk',
    x: 1270,
    y: 450,
    width: 800,
    height: 230,
    sprite: game.assets.desk || null,
    onInteract: null
  });
  objects.push(desk);

const cake = new GameObject({
  id: 'cake',
  x: 1270,
  y: 380,
  width: 190,
  height: 190,
  sprite: game.assets.cake,
onInteract: (gameInstance) => {
  if (typeof gameInstance.money !== 'number') {
    gameInstance.money = 0;
  }
  if (gameInstance.money < 100) return;
  gameInstance.money = Math.max(0, gameInstance.money - 100);
  gameInstance.cakeMessageText = 'Happy Birthday!';
  gameInstance.cakeMessageTime = 4;
}
}); 
objects.push(cake);

  const doughTable = new GameObject({
    id: 'doughTable',
    x: 455,
    y: 1000,
    width: 380,
    height: 380,
    sprite: game.assets.doughTable,
    onInteract: null
  });
  objects.push(doughTable);

  const sauceStation = new GameObject({
    id: 'sauceStation',
    x: 750,
    y: 990,
    width: 380,
    height: 380,
    sprite: game.assets.sauceStation,
    onInteract: (gameInstance) => {
      const girl = gameInstance.girl;
      if (girl.heldItem === 'dough' && girl.action === 'normal') {
        girl.startSauceCheese();
      }
    }
  });
  objects.push(sauceStation);

  const toppingsStation = new GameObject({
    id: 'toppingsStation',
    x: 440,
    y: 620,
    width: 380,
    height: 380,
    sprite: game.assets.toppingsStation,
    onInteract: (gameInstance) => {
      const girl = gameInstance.girl;
      const Keys = window.Keys;
      if (girl.heldItem === 'saucedPizza' && girl.action === 'normal') {
        gameInstance.waitingForToppingChoice = true;
        const el = document.getElementById('toppingMessage');
        if (el) {
          el.textContent = 'Press 1 for pepperoni, 2 for vegetarian pizza';
          el.classList.remove('hidden');
        }
        Keys.topping1 = false;
        Keys.topping2 = false;
      }
    }
  });
  objects.push(toppingsStation);

  const oven = new GameObject({
    id: 'oven',
    x: 690,
    y: 620,
    width: 300,
    height: 250,
    sprite: game.assets.oven,
    onInteract: (gameInstance) => {
      const girl = gameInstance.girl;
      const ovenObj = gameInstance.objects.find(o => o.id === 'oven');
      if (!ovenObj) return;

      if (ovenObj.baked && !ovenObj.baking && !girl.heldItem && girl.action === 'normal') {
        if (ovenObj.bakedFlavour === 'pepperoni') {
          girl.heldItem = 'bakedPepperoniPizza';
        } else if (ovenObj.bakedFlavour === 'veggie') {
          girl.heldItem = 'bakedVeggiePizza';
        }
        ovenObj.baked = false;
        ovenObj.bakedFlavour = null;
        return;
      }

      if (!ovenObj.baking && !ovenObj.baked && girl.action === 'normal') {
        let flavour = null;
        if (girl.heldItem === 'pepperoniPizza') flavour = 'pepperoni';
        if (girl.heldItem === 'veggiePizza') flavour = 'veggie';
        if (flavour) {
          if (typeof girl.startPutInOven === 'function') {
            girl.startPutInOven();
          }
          girl.heldItem = null;
          ovenObj.baking = true;
          ovenObj.baked = false;
          ovenObj.bakedFlavour = flavour;
          ovenObj.bakeTime = 0;
          ovenObj.bakeFrame = 0;
          ovenObj.bakeFrameTime = 0;
        }
      }
    }
  });
  objects.push(oven);

  const dough = new GameObject({
    id: 'dough',
    x: 461,
    y: 990,
    width: 120,
    height: 120,
    sprite: game.assets.dough,
    onInteract: (gameInstance) => {
      const girl = gameInstance.girl;
      if (!girl.heldItem && girl.action === 'normal') {
        girl.heldItem = 'dough';
        girl.startPickupDough();
        const self = dough;
        self.visible = false;
        setTimeout(() => {
          self.visible = true;
        }, 3000);
      }
    }
  });
  objects.push(dough);

  const idleTable1 = new GameObject({
    id: 'idleTable1',
    x: 1700,
    y: 1000,
    width: 170,
    height: 260,
    sprite: game.assets.idleTable,
    onInteract: null,
    visible: true
  });
  objects.push(idleTable1);

  const idleTable2 = new GameObject({
    id: 'idleTable2',
    x: 2000,
    y: 1000,
    width: 170,
    height: 260,
    sprite: game.assets.idleTable,
    onInteract: null,
    visible: true
  });
  objects.push(idleTable2);

  const beeFigure = new GameObject({
    id: 'beeFigure',
    x: 1840,          
    y: 1020,
    width: 120,       
    height: 150,
    sprite: game.assets.beeFigure,
    onInteract: null, 
    visible: true,
  });
  objects.push(beeFigure);

  const ramenFigure = new GameObject({
    id: 'ramenFigure',
    x: 2050,           
    y: 700,
    width: 280,       
    height: 400,
    sprite: game.assets.ramenFigure,
    onInteract: null, 
    visible: true,
  });
  objects.push(ramenFigure);

const giftBox = new GameObject({
  id: 'giftBox',
  x: 1650,          
  y: 450,
  width: 200,       
  height: 180,
  sprite: game.assets.giftBox,
onInteract: (gameInstance) => {
  if (typeof gameInstance.money !== 'number') {
    gameInstance.money = 0;
  }
  if (gameInstance.money < 100) {
    return;
  }

  gameInstance.money = Math.max(0, gameInstance.money - 100);

  const bubble = document.getElementById('giftBubble');
  if (bubble) {
    bubble.classList.remove('hidden');
    clearTimeout(gameInstance._giftBubbleTimeout);
    gameInstance._giftBubbleTimeout = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 8000);
  }
},
    visible: true,
  });
  objects.push(giftBox);

const spotifyBanner = new GameObject({
  id: 'spotifyBanner',
  x: 860,         
  y: 420,
  width: 180,       
  height: 260,
  sprite: game.assets.spotifyBanner,
  onInteract: (gameInstance) => {
    if (typeof gameInstance.money !== 'number') {
      gameInstance.money = 0;
    }
    if (gameInstance.money < 100) {
      return;
    }

    gameInstance.money = Math.max(0, gameInstance.money - 100);

    const bubble = document.getElementById('spotifyBubble');
    if (bubble) {
      bubble.classList.remove('hidden');

      clearTimeout(gameInstance._spotifyBubbleTimeout);
      gameInstance._spotifyBubbleTimeout = setTimeout(() => {
        bubble.classList.add('hidden');
      }, 60000); 
    }
  },
  visible: true,
});
objects.push(spotifyBanner);

const mastercardBanner = new GameObject({
  id: 'mastercardBanner',
  x: 1820,      
  y: 680,
  width: 240, 
  height: 300,
  sprite: game.assets.mastercardBanner,
  onInteract: (gameInstance) => {
    if (typeof gameInstance.money !== 'number') {
      gameInstance.money = 0;
    }

    if (gameInstance.money < 200) {
      return;
    }

    gameInstance.money = Math.max(0, gameInstance.money - 200);

    const bubble = document.getElementById('mastercardBubble');
    if (bubble) {
      bubble.classList.remove('hidden');

      clearTimeout(gameInstance._mastercardBubbleTimeout);
      gameInstance._mastercardBubbleTimeout = setTimeout(() => {
        bubble.classList.add('hidden');
      }, 60000); 
    }
  },
  visible: true,
});
objects.push(mastercardBanner);

const songBanner = new GameObject({
  id: 'songBanner',
  x: 1250,      
  y: 850,
  width:  280,
  height: 300,
  sprite: game.assets.songBanner,
onInteract: (gameInstance) => {
  const audio = document.getElementById('songPlayer');
  if (!audio) return;

  if (audio.paused) {
    if (typeof gameInstance.money !== 'number') {
      gameInstance.money = 0;
    }
    if (gameInstance.money < 10) {
      return; 
    }
    gameInstance.money = Math.max(0, gameInstance.money - 10);

    audio.play().catch(() => {});
  } else {
    audio.pause();
  }

  const bubble = document.getElementById('spotifyBubble');
  if (bubble) {
    const inner = bubble.querySelector('.speech-bubble-inner');
    if (inner) {
      inner.textContent = audio.paused
        ? 'Music stopped.'
        : 'Now Playing: Lily of the Valley – DANIEL';
    }
    bubble.classList.remove('hidden');
    clearTimeout(gameInstance._songBubbleTimeout);
    gameInstance._songBubbleTimeout = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 8000);
  }
},
});
objects.push(songBanner);

const songBanner2 = new GameObject({
  id: 'songBanner2',
  x: 1250,     
  y: 1100,
  width:  280,   
  height: 300,
  sprite: game.assets.songBanner2,
onInteract: (gameInstance) => {
  const audio = document.getElementById('songPlayer2');
  if (!audio) return;

  if (audio.paused) {
    if (typeof gameInstance.money !== 'number') {
      gameInstance.money = 0;
    }
    if (gameInstance.money < 10) {
      return; 
    }
    gameInstance.money = Math.max(0, gameInstance.money - 10);

    audio.play().catch(() => {});
  } else {
    audio.pause();
  }

  const bubble = document.getElementById('spotifyBubble');
  if (bubble) {
    const inner = bubble.querySelector('.speech-bubble-inner');
    if (inner) {
      inner.textContent = audio.paused
        ? 'Music stopped.'
        : 'Now Playing: The Pool – Stephen Sanchez';
    }
    bubble.classList.remove('hidden');
    clearTimeout(gameInstance._songBubbleTimeout);
    gameInstance._songBubbleTimeout = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 8000);
  }
},
});
objects.push(songBanner2);


const songBanner3 = new GameObject({
  id: 'songBanner3',
  x: 1250,      
  y: 1350,
  width:  280,   
  height: 300,
  sprite: game.assets.songBanner3,
onInteract: (gameInstance) => {
  const audio = document.getElementById('songPlayer3');
  if (!audio) return;

  if (audio.paused) {
    if (typeof gameInstance.money !== 'number') {
      gameInstance.money = 0;
    }
    if (gameInstance.money < 10) {
      return; 
    }
    gameInstance.money = Math.max(0, gameInstance.money - 10);

    audio.play().catch(() => {});
  } else {
    audio.pause();
  }

  const bubble = document.getElementById('spotifyBubble');
  if (bubble) {
    const inner = bubble.querySelector('.speech-bubble-inner');
    if (inner) {
      inner.textContent = audio.paused
        ? 'Music stopped.'
        : 'Now Playing: About You – The 1975';
    }
    bubble.classList.remove('hidden');
    clearTimeout(gameInstance._songBubbleTimeout);
    gameInstance._songBubbleTimeout = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 8000);
  }
},
});
objects.push(songBanner3);
  game.objects = objects;
}

function handleObjectInteraction(game, Keys) {
  const girl = game.girl;
  let interacted = false;

  if (game.waitingForToppingChoice) {
    let chosen = null;
    if (Keys.topping1) chosen = 'pepperoni';
    else if (Keys.topping2) chosen = 'veggie';
    if (chosen && girl.action === 'normal') {
      game.waitingForToppingChoice = false;
      const el = document.getElementById('toppingMessage');
      if (el) el.classList.add('hidden');
      Keys.topping1 = false;
      Keys.topping2 = false;
      if (chosen === 'pepperoni') girl.startToppingPepperoni();
      else girl.startToppingVeggie();
    }
    return;
  }

  if (typeof game.lastDt === 'number') {
    for (const obj of game.objects) {
      if (obj.id === 'oven' && obj.baking) {
        obj.bakeTime += game.lastDt;
        if (obj.bakeTime >= obj.bakeDuration) {
          obj.bakeTime = obj.bakeDuration;
          obj.baking = false;
          obj.baked = true;
        }
      }
    }
  }
const hintEl = document.getElementById('interactHint');

let canInteract = false;
let currentHintText = 'Press F to interact';

for (const obj of game.objects) {
  if (!obj.onInteract) continue;

  let range = 80;
  if (obj.id === 'dough') range = 200;
  if (obj.id === 'sauceStation') range = 200;
  if (obj.id === 'toppingsStation') range = 200;
  if (obj.id === 'oven') range = 200;
  if (obj.id === 'cake') range = 200;
  if (obj.id === 'giftBox') range = 200;
  if (obj.id === 'spotifyBanner') range = 200;
  if (obj.id === 'mastercardBanner') range = 200;
  if (obj.id === 'songBanner') range = 150;
  if (obj.id === 'songBanner2') range = 150;
  if (obj.id === 'songBanner3') range = 150;



  if (obj.isNear(girl, range)) {
    canInteract = true;

if (obj.id === 'cake') {
  currentHintText = 'Press F to interact (Cost: $120)';
} else if (obj.id === 'giftBox') {
  currentHintText = 'Press F to open gift box (Cost: $100)';
} else if (obj.id === 'spotifyBanner') {
  currentHintText = 'Press F to view Spotify banner (Cost: $100)';
} else if (obj.id === 'mastercardBanner') {
  currentHintText = 'Press F to view Mastercard banner (Cost: $200)';
  } else if (obj.id === 'songBanner') {
  currentHintText = 'Press F to play/stop music (Cost: $10 to play)';
} else if (obj.id === 'songBanner2') {
  currentHintText = 'Press F to play/stop music (Cost: $10 to play)';
} else if (obj.id === 'songBanner3') {
  currentHintText = 'Press F to play/stop music (Cost: $10 to play)';
} else {
  currentHintText = 'Press F to interact';
}

    break;
  }
}

if (hintEl) {
  if (canInteract) {
    hintEl.textContent = currentHintText;
    hintEl.classList.remove('hidden');
  } else {
    hintEl.classList.add('hidden');
  }
}

if (!Keys.interact) {
  return;
}

for (const obj of game.objects) {
  if (!obj.onInteract) continue;

  let range = 80;
  if (obj.id === 'dough') range = 200;
  if (obj.id === 'sauceStation') range = 200;
  if (obj.id === 'toppingsStation') range = 200;
  if (obj.id === 'oven') range = 200;
  if (obj.id === 'cake') range = 200;
  if (obj.id === 'giftBox') range = 200;
  if (obj.id === 'spotifyBanner') range = 200;
  if (obj.id === 'mastercardBanner') range = 200;
  if (obj.id === 'songBanner') range = 150;
  if (obj.id === 'songBanner2') range = 150;
  if (obj.id === 'songBanner3') range = 150;

  if (obj.isNear(girl, range)) {
    obj.onInteract(game);
    interacted = true;
    break;
  }
}

if (!interacted && game.customers) {
  for (const c of game.customers) {
    if (c.tryServe()) {
      interacted = true;
      break;
    }
  }
}
if (!interacted && game.customers2) {
  for (const c of game.customers2) {
    if (c.tryServe()) {
      interacted = true;
      break;
    }
  }
}
}

Keys.interact = false;
window.GameObject = GameObject;
window.setupObjects = setupObjects;
window.handleObjectInteraction = handleObjectInteraction;
