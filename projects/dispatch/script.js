const orders = [];
let falseMarks = 0;
let waitMinutes = 0;

function riderHasArrived(order) { return order.time >= order.arriveAt; }

function add(parent, tag, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  parent.append(element);
  return element;
}

function createCard(order) {
  const card = document.createElement('article');
  card.className = 'order-card';
  const top = add(card, 'div', 'order-top');
  const details = add(top, 'div');
  add(details, 'h3').textContent = order.name;
  add(details, 'div', 'order-timing').textContent = 'Kitchen ' + order.prep + ' min · Rider ' + order.travel + ' min';
  order.status = add(top, 'span', 'status-badge');
  order.state = add(card, 'p', 'order-state');
  order.message = add(card, 'p', 'customer');
  order.actions = add(card, 'div', 'order-actions');

  order.readyButton = add(order.actions, 'button');
  order.readyButton.textContent = 'Mark food ready';
  order.readyButton.onclick = function () { order.markedReady = true; update(order); };
  order.handButton = add(order.actions, 'button');
  order.handButton.textContent = 'Hand food to rider';
  order.handButton.onclick = function () { order.pickedUp = true; update(order); };
  order.notReadyButton = add(order.actions, 'button', 'danger');
  order.notReadyButton.textContent = 'Rider reports not ready';
  order.notReadyButton.onclick = function () {
    order.markedReady = false;
    order.readyReported = true;
    falseMarks++;
    update(order);
  };

  document.getElementById('orders').prepend(card);
  update(order);
}

function update(order) {
  const arrived = riderHasArrived(order);
  let status, statusClass, state, message;
  if (order.pickedUp) {
    status = 'Picked up'; statusClass = 'picked'; state = 'Order is on its way to the customer.'; message = 'Your order has been picked up and is on its way.';
  } else if (arrived) {
    status = 'Rider waiting'; statusClass = 'waiting'; state = order.markedReady ? 'Food is ready for handoff.' : 'Rider is at the restaurant. Food is still being prepared.'; message = 'Your rider is at the restaurant to collect your order.';
  } else if (order.time >= order.sendAt) {
    status = 'Rider en route'; statusClass = 'en-route'; state = 'Rider arrives in ' + (order.arriveAt - order.time) + ' min.'; message = 'Your food is being prepared. A rider is heading to the restaurant.';
  } else {
    status = 'In kitchen'; statusClass = ''; state = 'Rider dispatched in ' + (order.sendAt - order.time) + ' min.'; message = 'The restaurant is preparing your food.';
  }
  order.status.textContent = status;
  order.status.className = 'status-badge' + (statusClass ? ' ' + statusClass : '');
  order.state.textContent = state;
  order.message.innerHTML = '<b>Customer update</b> · ' + message;
  order.readyButton.hidden = order.markedReady || order.pickedUp;
  order.handButton.hidden = !(arrived && order.markedReady && !order.pickedUp);
  order.notReadyButton.hidden = !(arrived && order.markedReady && !order.pickedUp);
  refreshSummary();
}

function refreshSummary() {
  document.getElementById('activeCount').textContent = orders.filter(order => !order.pickedUp).length;
  document.getElementById('riderCount').textContent = orders.filter(order => !order.pickedUp && order.time >= order.sendAt).length;
  document.getElementById('waitCount').innerHTML = waitMinutes + ' <em>min</em>';
  document.getElementById('falseCount').textContent = falseMarks;
  document.getElementById('orderTotal').textContent = orders.length;
}

function updateClock() {
  document.getElementById('clock').textContent = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date());
}

document.getElementById('form').addEventListener('submit', function (event) {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  const prep = Number(document.getElementById('prep').value);
  const travel = Number(document.getElementById('travel').value);
  if (!name || !prep || !travel) return;
  const sendAt = Math.max(prep - travel, 0);
  const order = { name, prep, travel, sendAt, arriveAt: sendAt + travel, time: 0, markedReady: false, pickedUp: false, readyReported: false };
  orders.push(order);
  document.querySelector('.empty-state')?.remove();
  createCard(order);
  event.target.reset();
  document.getElementById('name').focus();
});

updateClock();
setInterval(updateClock, 30000);
setInterval(function () {
  orders.forEach(function (order) {
    if (order.pickedUp) return;
    if (riderHasArrived(order)) waitMinutes++;
    order.time++;
    update(order);
  });
}, 1000);
