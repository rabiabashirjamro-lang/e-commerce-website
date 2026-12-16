const $ = (selector) => document.querySelector(selector);
const money = (amount) => "Rs " + amount;
const WA = "923001234567"; 

const PRODUCTS = [
  {
    id: 1,
    name: "Nova Sneaker",
    price: 2000,
    img: "images/shoe1.png",
    shift: 0,
  },
  {
    id: 2,
    name: "Classic Runner",
    price: 4000,
    img: "images/shoe2.png",
    shift: 1,
  }, // Runs small: shown one size up.
  {
    id: 3,
    name: "Urban Trek",
    price: 3500,
    img: "images/shoe3.png",
    shift: 0,
  },
  {
    id: 4,
    name: "onyx Sneaker",
    price: 5000,
    img: "images/shoe4.png",
    shift: 0,
  },
    {
    id: 5,
    name: "sports sneakers",
    price: 5500,
    img: "images/shoe6.jpeg",
    shift: 0,
  },
   {
    id: 6,
    name: "Buffer sneakers",
    price: 5500,
    img: "images/shoe5.png",
    shift: 0,
  },
];
const SIZES = [38, 39, 40, 41, 42, 43, 44, 45];

let mySize = 0;
let cart = load("vv_cart", []);

function load(key, defaultValue) {
  try {
    return JSON.parse(localStorage.getItem(key)) || defaultValue;
  } catch (error) {
    return defaultValue;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Ignore storage errors.
  }
}

function toast(message) {
  const toastElement = $("#toast");
  toastElement.textContent = message;
  toastElement.classList.add("on");
  setTimeout(() => toastElement.classList.remove("on"), 2200);
}

/* ---------- WhatsApp support ---------- */
function waLink(extra) {
  const footLength = $("#len").value.trim();
  let text = "Hi Velvane, I need help choosing my size.";

  if (footLength) {
    text += " My foot length is " + footLength + " cm.";
  }

  return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text + (extra || ""));
}

function setWA() {
  ["#waFloat", "#waSupport", "#waFoot"].forEach((selector) => {
    $(selector).href = waLink();
  });
}

$("#len").addEventListener("input", setWA);
setWA();

/* ---------- size logic ---------- */
const euFrom = (centimeters, wide) =>
  Math.round((centimeters + 1.5) * 1.5) + (wide ? 1 : 0);

$("#chart").innerHTML = SIZES.map(
  (size) =>
    `<tr><td>${(size / 1.5 - 1.5).toFixed(1)}</td><td>${size}</td><td>${size - 34}</td><td>${size - 33}</td></tr>`,
).join("");

/* ---------- products ---------- */
function renderProducts() {
  $("#cards").innerHTML = PRODUCTS.map((product) => {
    const recommendedSize = mySize
      ? Math.min(45, mySize + product.shift)
      : 0;

    return `<div class="card">
      <div class="pic"><img src="${product.img}" alt="${product.name}"></div>
      <h3>${product.name}</h3>
      <p class="price">${money(product.price)}</p>
      <p class="rec">${recommendedSize ? "Order EU " + recommendedSize + " for your foot" + (product.shift ? " (sized up)" : "") : "Use the size finder to see your size"}</p>
      <select id="size${product.id}" aria-label="Size for ${product.name}">
        <option value="">Choose size (EU)</option>
        ${SIZES.map((size) => `<option ${size === recommendedSize ? "selected" : ""}>${size}</option>`).join("")}
      </select>
      <button class="btn" data-id="${product.id}">Add to Cart</button>
    </div>`;
  }).join("");

  document.querySelectorAll(".card .btn").forEach((button) => {
    button.onclick = () => addToCart(+button.dataset.id);
  });
}

$("#fitGo").onclick = () => {
  const centimeters = parseFloat($("#len").value);
  const output = $("#fitOut");

  if (!(centimeters >= 20 && centimeters <= 33)) {
    output.className = "result bad";
    output.textContent =
      "Enter a foot length between 20 and 33 cm.";
    return;
  }

  const wide = $("#wd").value === "1";
  const europeanSize = euFrom(centimeters, wide);

  mySize = Math.min(45, Math.max(38, europeanSize));
  output.className = "result ok";
  output.innerHTML = `<b>Your size: EU ${europeanSize}</b> (UK ${europeanSize - 34}, US ${europeanSize - 33})<br>${wide ? "Sized up one for a wide foot. " : ""}Pairs that run small now show one size up.<br><a href="${waLink()}" target="_blank" rel="noopener">Not sure? Ask us on WhatsApp</a>`;
  renderProducts();
  toast("Shop updated for EU " + mySize);
};

/* ---------- cart + checkout ---------- */
function addToCart(id) {
  const size = +$("#size" + id).value;

  if (!size) {
    toast("Choose your size first");
    $("#size" + id).focus();
    return;
  }

  const item = cart.find(
    (cartItem) => cartItem.id === id && cartItem.size === size,
  );

  item ? item.q++ : cart.push({ id, size, q: 1 });
  save("vv_cart", cart);
  drawCart();
  toast("Added to cart");
}

function change(index, difference) {
  cart[index].q += difference;

  if (cart[index].q < 1) {
    cart.splice(index, 1);
  }

  save("vv_cart", cart);
  drawCart();
}

function drawCart() {
  let total = 0;
  let itemCount = 0;

  $("#items").innerHTML = cart.length
    ? cart
        .map((cartItem, index) => {
          const product = PRODUCTS.find(
            (candidate) => candidate.id === cartItem.id,
          );

          total += product.price * cartItem.q;
          itemCount += cartItem.q;

          return `<div class="item"><div>${product.name}<small>EU ${cartItem.size} &middot; ${money(product.price)}</small></div>
      <div class="q"><button data-i="${index}" data-d="-1" aria-label="Fewer">-</button> ${cartItem.q} <button data-i="${index}" data-d="1" aria-label="More">+</button></div></div>`;
        })
        .join("")
    : `<p style="color:var(--mute)">Your cart is empty. Pick a size and add a pair.</p>`;

  document.querySelectorAll(".item .q button").forEach((button) => {
    button.onclick = () =>
      change(+button.dataset.i, +button.dataset.d);
  });

  $("#total").textContent = money(total);
  $("#cart-count").textContent = itemCount;
}

$("#cartBtn").onclick = () => $("#drawer").classList.add("open");
$("#closeCart").onclick = () => $("#drawer").classList.remove("open");

$("#place").onclick = () => {
  const output = $("#coOut");
  const name = $("#nm").value.trim();
  const phone = $("#ph").value.trim();
  const address = $("#ad").value.trim();

  output.hidden = false;

  if (!cart.length) {
    output.className = "result bad";
    output.textContent = "Your cart is empty.";
    return;
  }

  if (!name || !/^[0-9+\s-]{10,15}$/.test(phone) || !address) {
    output.className = "result bad";
    output.textContent =
      "Enter your name, a valid phone number and your delivery address.";
    return;
  }

  const orderId = "VLV-" + (3000 + Math.floor(Math.random() * 6999));
  const lines = cart.map(
    (cartItem) =>
      `${cartItem.q} x ${PRODUCTS.find((product) => product.id === cartItem.id).name}, EU ${cartItem.size}`,
  );
  const message = encodeURIComponent(
    `Hi Velvane, order ${orderId} from ${name}:\n${lines.join("\n")}\nTotal: ${$("#total").textContent}\nPayment: ${$("#pay").value}\nAddress: ${address}`,
  );

  output.className = "result ok";
  output.innerHTML = `<b>Order ${orderId} placed.</b> Wrong size? Swap free within 7 days.<br><a href="https://wa.me/${WA}?text=${message}" target="_blank" rel="noopener">Confirm on WhatsApp</a>`;
  cart = [];
  save("vv_cart", cart);
  drawCart();
};

renderProducts();
drawCart();