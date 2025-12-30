// ✅ Backend API URL (Render)
const API_URL = "https://lubren02.onrender.com"; // Replace with your actual Render URL

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("addForm");

  /* ===== Load Inventory ===== */
  function loadInventory() {
    fetch(`${API_URL}/inventory`, { credentials: "include" })  // ✅ include session cookies
      .then(res => res.json())
      .then(renderInventory)
      .catch(err => console.error("Error loading inventory:", err));
  }

  /* ===== Render Inventory Table ===== */
  function renderInventory(items) {
    const tbody = document.querySelector("#inventoryTable tbody");
    tbody.innerHTML = "";

    items.forEach(item => {
      const price = Number(item.price || 0);
      const cost = Number(item.cost || 0);
      const quantity = Number(item.quantity || 0);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${item._id}</td>
        <td>${item.name}</td>
        <td>KES ${cost.toFixed(2)}</td>
        <td>KES ${price.toFixed(2)}</td>
        <td>${quantity}</td>
        <td><button class="edit-btn">Edit</button></td>
      `;

      tbody.appendChild(tr);

      // Add edit button listener
      tr.querySelector(".edit-btn").addEventListener("click", () => editProduct(item));
    });
  }

  /* ===== Edit Product ===== */
  function editProduct(product) {
    const newName = prompt("Product name:", product.name);
    if (newName === null) return;

    const newCost = prompt("Cost price:", product.cost);
    if (newCost === null) return;

    const newPrice = prompt("Selling price:", product.price);
    if (newPrice === null) return;

    const newQty = prompt("Quantity:", product.quantity);
    if (newQty === null) return;

    fetch(`${API_URL}/inventory/${product._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // ✅ include session cookies
      body: JSON.stringify({
        name: newName.trim(),
        cost: Number(newCost),
        price: Number(newPrice),
        quantity: Number(newQty)
      })
    })
      .then(res => res.json())
      .then(loadInventory)
      .catch(err => console.error("Error updating product:", err));
  }

  /* ===== Add Product Form Submission ===== */
  form.addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const cost = Number(document.getElementById("costPrice").value);
    const price = Number(document.getElementById("price").value);
    const quantity = Number(document.getElementById("quantity").value);

    // Basic form validation
    if (!name) return alert("Enter product name");
    if (isNaN(cost) || cost < 0) return alert("Invalid cost price");
    if (isNaN(price) || price < 0) return alert("Invalid selling price");
    if (isNaN(quantity) || quantity < 0) return alert("Invalid quantity");

    fetch(`${API_URL}/inventory`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // ✅ include session cookies
      body: JSON.stringify({ name, cost, price, quantity })
    })
      .then(res => res.json())
      .then(() => {
        form.reset();
        loadInventory();
      })
      .catch(err => console.error("Error adding product:", err));
  });

  // Load inventory on page load
  loadInventory();
});
