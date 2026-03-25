const canvas = document.getElementById('gameCanvas');

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

const assets = {
  house: loadImage('assets/house.png'),
  girlIdle: loadImage('assets/girl_idle.png'),
  girlWalkRight: loadImage('assets/girl_walk_right.png'),
  girlWalkLeft: loadImage('assets/girl_walk_left.png'),
  girlWalkDown: loadImage('assets/girl_walk_down.png'),
  girlWalkUp: loadImage('assets/girl_walk_up.png'),

  cake: loadImage('assets/cake.png'),
  desk: loadImage('assets/desk.png'),
  doughTable: loadImage('assets/dough_table.png'),

  sauceStation: loadImage('assets/sauce_cheese_station.png'),
  toppingsStation: loadImage('assets/toppings_station.png'),

  oven: loadImage('assets/oven.png'),
  dough: loadImage('assets/dough.png'),
  girlPickupDough: loadImage('assets/girl_pickup_dough.png'),
  girlIdleDough: loadImage('assets/girl_idle_dough.png'),
  girlSauceCheese: loadImage('assets/girl_sauce_cheese.png'),
  girlIdleSauceCheese: loadImage('assets/girl_idle_sauce.png'),

  girlToppingPepperoni: loadImage('assets/girl_topping_pepperoni.png'),
  girlToppingVeggie: loadImage('assets/girl_topping_veggie.png'),
  girlIdlePizzaPepperoni: loadImage('assets/girl_idle_pizza_pepperoni.png'),
  girlIdlePizzaVeggie: loadImage('assets/girl_idle_pizza_veggie.png'),
  bakedPepperoni: loadImage('assets/baked_pepperoni.png'),
  bakedVeggie: loadImage('assets/baked_veggie.png'),
  girlPutPizzaOven: loadImage('assets/girl_put_pizza_oven.png'),
  pizzaInOven: loadImage('assets/pizza_in_oven.png'),
  bakedPepperoniIdle: loadImage('assets/baked_pepperoni_idle.png'),
  bakedVeggieIdle: loadImage('assets/baked_veggie_idle.png'),

  idleTable: loadImage('assets/idle_table.png'),
  idleTablenumber2: loadImage('assets/idle_table_number_2.png'),
  customer2WalkUp: loadImage('assets/bf_walking_up_number2.png'),
  customer2SeatedVeggie: loadImage('assets/bf_veggie.png'),
  customer2EatingHappy: loadImage('assets/bf_eating_happily2.png'),
  customerWalkUp: loadImage('assets/bf_walking_up.png'),
  customerSeatedPepperoni: loadImage('assets/bf_pepperoni.png'),
  customerEatingHappy: loadImage('assets/bf_eating_happily.png'),
  beeFigure: loadImage('assets/bee_plush.png'),
  ramenFigure: loadImage('assets/ramen_pack.png'),
  lowTable: loadImage('assets/low_table.png'),
  giftBox: loadImage('assets/gift_box.png'),
  spotifyBanner: loadImage('assets/spotify_banner.png'),
  mastercardBanner: loadImage('assets/mastercard_banner.png'),
  songBanner: loadImage('assets/lily_song.png'),
  songBanner2: loadImage('assets/Pool_song.png'),
  songBanner3: loadImage('assets/about_you.png'),
};

const game = new Game(canvas, assets);

let lastTime = performance.now();

function loop(timestamp) {
  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  game.update(dt);
  game.render();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

window.gameAssets = assets;
