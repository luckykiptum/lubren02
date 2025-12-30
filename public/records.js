// ✅ Backend API URL
const API_URL = "https://lubren02.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
  const salesDataEl = document.getElementById("salesData");
  const totalProfitEl = document.getElementById("totalProfit");
  const datePicker = document.getElementById("datePicker");
  const customerSearchInput = document.getElementById("customerSearchInput");
  const searchBtn = document.getElementById("searchBtn");
  const resetBtn = document.getElementById("resetBtn");

  let allSales = [];

  // Default date picker to today
  datePicker.valueAsDate = new Date();

  // Fetch sales from server
  async function loadSales() {
    try {
      const res = await fetch(`${API_URL}/sales`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load sales");
      const data = await res.json();
      allSales = data.sort((a, b) => new Date(b.soldAt) - new Date(a.soldAt));
      filterAndRender();
    } catch (err) {
      console.error("Error loading sales:", err);
      salesDataEl.innerHTML = `<tr><td colspan="5" style="text-align:center">Failed to load sales.</td></tr>`;
      totalProfitEl.textContent = `Total Profit: KES 0.00`;
    }
  }

  function filterSalesByDate(sales, dateStr) {
    if (!dateStr) return sales;
    return sales.filter(sale => sale.soldAt?.slice(0, 10) === dateStr);
  }

  function renderSales(sales) {
    salesDataEl.innerHTML = "";
    let totalProfit = 0;

    if (!sales.length) {
      salesDataEl.innerHTML = `<tr><td colspan="5" style="text-align:center">No sales found.</td></tr>`;
      totalProfitEl.textContent = `Total Profit: KES 0.00`;
      return;
    }

    sales.forEach(sale => {
      let saleProfit = 0;
      const productsHTML = sale.items.map(item => {
        const price = Number(item.price) || 0;
        const cost = Number(item.cost) || 0;
        const quantity = Number(item.quantity) || 0;
        const profit = quantity * (price - cost);
        saleProfit += profit;
        return `<li>${item.product} (Qty: ${quantity})</li>`;
      }).join('');

      totalProfit += saleProfit;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${new Date(sale.soldAt).toLocaleString()}</td>
        <td style="color:#4CAF50">${sale.customer}</td>
        <td><ul>${productsHTML}</ul></td>
        <td>KES ${(sale.total || 0).toFixed(2)}</td>
        <td>KES ${saleProfit.toFixed(2)}</td>
      `;
      salesDataEl.appendChild(row);
    });

    totalProfitEl.textContent = `Total Profit: KES ${totalProfit.toFixed(2)}`;
  }

  function filterAndRender() {
    let filtered = filterSalesByDate(allSales, datePicker.value);
    const query = customerSearchInput.value.trim().toLowerCase();
    if (query) {
      filtered = filtered.filter(s => (s.customer || "").toLowerCase().includes(query));
    }
    renderSales(filtered);
  }

  datePicker.addEventListener("change", filterAndRender);
  searchBtn.addEventListener("click", filterAndRender);
  resetBtn.addEventListener("click", () => {
    customerSearchInput.value = "";
    filterAndRender();
  });

  loadSales();
});
