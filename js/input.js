const Keys = {
  up: false,
  down: false,
  left: false,
  right: false,
  interact: false,
  topping1: false,
  topping2: false
};

window.addEventListener('keydown', (e) => {
  switch (e.key.toLowerCase()) {
    case 'w':
      Keys.up = true;
      break;
    case 's':
      Keys.down = true;
      break;
    case 'a':
      Keys.left = true;
      break;
    case 'd':
      Keys.right = true;
      break;
    case 'f':
      Keys.interact = true;
      break;
    case '1':
      Keys.topping1 = true;
      break;
    case '2':
      Keys.topping2 = true;
      break;
    default:
      break;
  }
});

window.addEventListener('keyup', (e) => {
  switch (e.key.toLowerCase()) {
    case 'w':
      Keys.up = false;
      break;
    case 's':
      Keys.down = false;
      break;
    case 'a':
      Keys.left = false;
      break;
    case 'd':
      Keys.right = false;
      break;
    case 'f':
      Keys.interact = false;  
      break;
    case '1':
      Keys.topping1 = false;
      break;
    case '2':
      Keys.topping2 = false;
      break;
    default:
      break;
  }
});

window.Keys = Keys;