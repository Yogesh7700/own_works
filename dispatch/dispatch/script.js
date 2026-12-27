const orders = [];
let falseMarks = 0;
let waitMinutes = 0;

function riderHasArrived(order) {
  return order.time >= order.arriveAt;
}

function add(parent, tag) {
  const element = document.createElement(tag);
  parent.append(element);
  return element;
}

// Build one card per order. It is created once and only its text changes later.
function createCard(order) {
  const card = document.createElement('article');
  add(card, 'h2').textContent = order.name;
  order.status = add(card, 'strong');
  order.message = add(card, 'p');
  order.message.className = 'customer';

  order.readyButton = add(card, 'button');
  order.readyButton.textContent = 'Mark food ready';
  order.readyButton.onclick = function () {
    order.markedReady = true;
    update(order);
  };

  order.handButton = add(card, 'button');
  order.handButton.textContent = 'Hand food to rider';
  order.handButton.onclick = function () {
    order.pickedUp = true;
    update(order);
  };

  // In a real app this button would be on the rider's phone.
  order.notReadyButton = add(card, 'button');
  order.notReadyButton.textContent = 'Rider: food is not ready';
  order.notReadyButton.onclick = function () {
    order.markedReady = false;
    falseMarks++;
    update(order);
  };

  document.getElementById('orders').prepend(card);
  update(order);
}

function update(order) {
  const arrived = riderHasArrived(order);
  let status = 'Cooking';
  // The customer message never says the food is waiting for the rider.
  let message = 'The restaurant is preparing your food.';

  if (order.pickedUp) {
    status = 'Picked up';
    message = 'Your order has been picked up.';
  } else if (arrived) {
    status = 'Rider is waiting at the restaurant';
    message = 'Your rider is at the restaurant to collect your order.';
  } else if (order.time >= order.sendAt) {
    status = 'Rider on the way, arrives in ' + (order.arriveAt - order.time) + ' min';
  } else {
    status = 'Send rider in ' + (order.sendAt - order.time) + ' min';
  }

  order.status.textContent = status;
  order.message.textContent = 'Customer sees: ' + message;
  order.readyButton.hidden = order.markedReady || order.pickedUp;
  order.handButton.hidden = !(arrived && order.markedReady && !order.pickedUp);
  order.notReadyButton.hidden = order.handButton.hidden;

  document.getElementById('record').textContent =
    'False ready marks: ' + falseMarks + '. Rider waiting time: ' + waitMinutes + ' min.';
}

document.getElementById('form').addEventListener('submit', function (event) {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  const prep = Number(document.getElementById('prep').value);
  const travel = Number(document.getElementById('travel').value);
  if (!name) return;

  // Send the rider so they arrive when the food should be ready.
  const sendAt = Math.max(prep - travel, 0);
  const order = { name: name, sendAt: sendAt, arriveAt: sendAt + travel, time: 0, markedReady: false, pickedUp: false };
  orders.push(order);
  createCard(order);
  event.target.reset();
});

// Every second is one minute. Count the time a rider spends waiting.
setInterval(function () {
  orders.forEach(function (order) {
    if (order.pickedUp) return;
    if (riderHasArrived(order)) waitMinutes++;
    order.time++;
    update(order);
  });
}, 1000);
