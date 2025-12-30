// ✅ Make sure API_URL is only declared once in your project
const API_URL = "https://lubren02.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
  const productInput = document.getElementById("productInput");
  const productsList = document.getElementById("productsList");
  const productPrice = document.getElementById("productPrice");
  const availableQty = document.getElementById("availableQty");
  const sellQty = document.getElementById("sellQty");
  const customerInput = document.getElementById("customerName");
  const addToCartBtn = document.getElementById("addToCartBtn");
  const cartContainer = document.getElementById("cartContainer");
  const totalAmountEl = document.getElementById("totalAmount");
  const checkoutForm = document.getElementById("checkoutForm");

  const receiptPopup = document.getElementById("receiptPopup");
  const receiptItems = document.getElementById("receiptItems");
  const receiptTotal = document.getElementById("receiptTotal");
  const receiptCloseBtn = document.getElementById("closeReceiptBtn");

  let inventory = [];
  let cart = [];

  // ===== Load inventory from backend =====
  function loadInventory() {
    fetch(`${API_URL}/inventory`, { credentials: "include" })
      .then(res => {
        if (!res.ok) throw new Error("Failed to load inventory");
        return res.json();
      })
      .then(data => {
        inventory = data || [];
        productsList.innerHTML = "";
        inventory.forEach(i => {
          const option = document.createElement("option");
          option.value = i.name;
          productsList.appendChild(option);
        });
        updateProductDetails();
      })
      .catch(err => console.error("Error loading inventory:", err));
  }

  function updateProductDetails() {
    const product = inventory.find(p => p.name === productInput.value);
    if (product) {
      productPrice.textContent = product.price.toFixed(2);
      availableQty.textContent = product.quantity;
      sellQty.max = product.quantity;
    } else {
      productPrice.textContent = "0.00";
      availableQty.textContent = "0";
      sellQty.max = 0;
    }
  }

  productInput.addEventListener("input", updateProductDetails);

  // ===== Add to cart =====
  addToCartBtn.addEventListener("click", () => {
    const product = inventory.find(p => p.name === productInput.value);
    const qty = Number(sellQty.value);
    if (!product) return alert("Select a valid product");
    if (qty <= 0 || qty > product.quantity) return alert("Invalid quantity");

    const existing = cart.find(i => i.productId === product._id);
    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: qty
      });
    }

    productInput.value = "";
    sellQty.value = "";
    updateProductDetails();
    renderCart();
  });

  function renderCart() {
    cartContainer.innerHTML = "";
    if (!cart.length) {
      cartContainer.innerHTML = "<p>Cart is empty.</p>";
      totalAmountEl.textContent = "0.00";
      return;
    }

    let total = 0;
    const table = document.createElement("table");
    table.innerHTML = `<thead>
      <tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th><th></th></tr>
    </thead>`;
    const tbody = document.createElement("tbody");

    cart.forEach((item, idx) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>KES ${item.price.toFixed(2)}</td>
        <td>KES ${itemTotal.toFixed(2)}</td>
        <td><button class="remove-btn">✕</button></td>
      `;
      tr.querySelector(".remove-btn").onclick = () => {
        cart.splice(idx, 1);
        renderCart();
      };
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    cartContainer.appendChild(table);
    totalAmountEl.textContent = total.toFixed(2);
  }

  // ===== Checkout / Submit Sale =====
  checkoutForm.addEventListener("submit", e => {
    e.preventDefault();
    if (!customerInput.value.trim()) return alert("Enter customer name");
    if (!cart.length) return alert("Cart is empty");

    const saleData = {
      customer: customerInput.value.trim(),
      items: cart.map(i => ({ productId: i.productId, quantity: i.quantity }))
    };

    fetch(`${API_URL}/sale`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saleData),
      credentials: "include"
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) return alert(data.error);
        if (!data.sale) return alert("Sale failed. Try again.");
        showReceipt(data.sale);
        cart = [];
        renderCart();
        checkoutForm.reset();
        loadInventory();
      })
      .catch(err => console.error("Error submitting sale:", err));
  });

  function showReceipt(sale) {
    receiptItems.innerHTML = "";
    let total = 0;

    sale.items.forEach(item => {
      const product = inventory.find(p => p._id === item.productId) || {};
      const price = product.price || 0;
      const itemTotal = price * item.quantity;
      total += itemTotal;

      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${product.name || item.product}</td><td>${item.quantity}</td><td>KES ${itemTotal.toFixed(2)}</td>`;
      receiptItems.appendChild(tr);
    });

    receiptTotal.textContent = total.toFixed(2);
    receiptPopup.style.display = "block";
  }

  receiptCloseBtn.addEventListener("click", () => {
    receiptPopup.style.display = "none";
  });

  // ===== Initial Load =====
  loadInventory();
  renderCart();
});
