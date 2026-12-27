const $ = id => document.getElementById(id);
const ctx = $('jar').getContext('2d');
const month = () => new Date().getFullYear() + '-' + new Date().getMonth();
let data = { month: month(), budget: 0, currency: '₹', items: [] };
try { data = JSON.parse(localStorage.getItem('coinjar')) || data; } catch {}
if (data.month !== month()) data = { ...data, month: month(), items: [] };
const coins = [];

const money = n => data.currency + Math.round(n * 100) / 100;

function render() {
  try { localStorage.setItem('coinjar', JSON.stringify(data)); } catch {}
  const now = new Date();
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  const spent = data.items.reduce((sum, x) => sum + x.amount, 0);
  const spentToday = data.items.filter(x => x.date === now.toDateString()).reduce((sum, x) => sum + x.amount, 0);
  const left = data.budget - spent;
  // share what was left this morning equally over the remaining days
  const today = (left + spentToday) / daysLeft - spentToday;
  $('today').textContent = data.budget ? money(Math.max(0, Math.floor(today))) : '—';
  $('left').textContent = !data.budget ? 'Enter your money for this month to begin'
    : left < 0 ? `You are ${money(-left)} over this month`
    : today < 0 ? `Over today’s share. ${money(left)} left for the month`
    : `${money(left)} left for ${daysLeft} days`;
  $('budget').value = data.budget || '';
  $('currency').value = data.currency;

  const wanted = data.budget ? Math.round(Math.max(0, Math.min(1, left / data.budget)) * 90) : 0;
  while (coins.length < wanted) {
    const i = coins.length;
    coins.push({ x: 92 + (i % 6) * 43 + (Math.floor(i / 6) % 2) * 8, floor: 325 - Math.floor(i / 6) * 17, y: -20 - i * 9, v: 0 });
  }
  coins.length = wanted;

  $('list').replaceChildren(...data.items.map((item, i) => {
    const li = document.createElement('li'), name = document.createElement('span');
    const cost = document.createElement('b'), remove = document.createElement('button');
    name.textContent = item.what;
    cost.textContent = money(item.amount);
    remove.textContent = 'Remove';
    remove.onclick = () => { data.items.splice(i, 1); render(); };
    li.append(name, cost, remove);
    return li;
  }).reverse());
}

function frame(time) {
  ctx.clearRect(0, 0, 400, 360);
  for (const c of coins) {
    c.v += .5;
    c.y += c.v;
    if (c.y > c.floor) { c.y = c.floor; c.v = c.v > 3 ? -c.v * .3 : 0; }
    const gold = ctx.createLinearGradient(c.x - 22, 0, c.x + 22, 0);
    const shine = .5 + Math.sin(time / 700 + c.x / 60 + c.floor / 40) * .3;
    gold.addColorStop(0, '#8a5a0c');
    gold.addColorStop(shine, '#fff0b0');
    gold.addColorStop(1, '#a86f12');
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 22, 10, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#5c3a05';
    ctx.stroke();
  }
  ctx.strokeStyle = '#d8fff588';
  ctx.fillStyle = '#d8fff510';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(55, 40, 290, 310, 50);
  ctx.fill();
  ctx.stroke();
  requestAnimationFrame(frame);
}

$('budget').onchange = e => { data.budget = Math.max(0, +e.target.value || 0); render(); };
$('currency').onchange = e => { data.currency = e.target.value; render(); };
$('add').onclick = () => {
  const amount = +$('amount').value;
  if (!(amount > 0)) return $('amount').focus();
  data.items.push({ what: $('what').value.trim() || 'Spending', amount, date: new Date().toDateString() });
  $('what').value = $('amount').value = '';
  render();
};

render();
requestAnimationFrame(frame);
