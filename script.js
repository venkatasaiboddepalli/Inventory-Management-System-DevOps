
const STORAGE_KEY = "inventoryProducts";
const LOW_STOCK_LIMIT = 10;

let inventory = loadInventory();
let notificationTimer;

// Load products from browser storage
function loadInventory() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const products = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(products)) return [];

        return products.filter(item =>
            item &&
            typeof item.name === "string" &&
            item.name.trim() !== "" &&
            Number.isSafeInteger(item.quantity) &&
            Number.isFinite(item.price) &&
            item.quantity >= 0 &&
            item.price >= 0
        );
    } catch (error) {
        console.error("Could not load inventory:", error);
        return [];
    }
}

// Show floating notifications
function showNotification(message, type = "success") {
    let notification = document.getElementById("notification");

    if (!notification) {
        notification = document.createElement("div");
        notification.id = "notification";
        notification.setAttribute("role", "status");
        notification.setAttribute("aria-live", "polite");
        document.body.appendChild(notification);
    }

    clearTimeout(notificationTimer);

    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.hidden = false;

    notificationTimer = setTimeout(() => {
        notification.hidden = true;
    }, 3000);
}

// Save inventory and refresh the display
function saveInventory() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
        renderTable();
        updateDashboard();
        return true;
    } catch (error) {
        console.error("Could not save inventory:", error);

        showNotification(
            "Unable to save changes. Browser storage may be unavailable or full.",
            "error"
        );

        return false;
    }
}

// Validate product details
function validateProduct(name, quantity, price) {
    if (!name) {
        showNotification("Please enter a product name.", "error");
        return false;
    }

    if (name.length > 100) {
        showNotification(
            "Product name must be 100 characters or fewer.",
            "error"
        );
        return false;
    }

    if (!Number.isSafeInteger(quantity) || quantity < 0) {
        showNotification(
            "Quantity must be a non-negative whole number.",
            "error"
        );
        return false;
    }

    if (
        !Number.isFinite(price) ||
        price < 0 ||
        Math.round(price * 100) !== price * 100
    ) {
        showNotification(
            "Price must be non-negative and have at most two decimal places.",
            "error"
        );
        return false;
    }

    return true;
}

// Add a new product
function addProduct() {
    const name = document.getElementById("name").value.trim();
    const quantityValue = document.getElementById("quantity").value.trim();
    const priceValue = document.getElementById("price").value.trim();

    if (!name || !quantityValue || !priceValue) {
        showNotification("Please fill in all product details.", "error");
        return;
    }

    const quantity = Number(quantityValue);
    const price = Number(priceValue);

    if (!validateProduct(name, quantity, price)) return;

    const existing = inventory.some(
        item => item.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) {
        showNotification("A product with this name already exists.", "error");
        return;
    }

    const product = { name, quantity, price };
    inventory.push(product);

    if (!saveInventory()) {
        inventory.pop();
        return;
    }

    document.getElementById("name").value = "";
    document.getElementById("quantity").value = "";
    document.getElementById("price").value = "";

    showNotification("Product added successfully!");
}

// Search products by exact name
function searchProduct() {
    const search = document.getElementById("search")
        .value.trim().toLowerCase();

    const rows = document.querySelectorAll("#inventoryTable tr");

    rows.forEach(row => row.classList.remove("highlight"));

    if (!search) {
        showNotification("Enter a product name to search.", "error");
        return;
    }

    const index = inventory.findIndex(
        item => item.name.toLowerCase() === search
    );

    if (index !== -1 && rows[index]) {
        rows[index].classList.add("highlight");
        showNotification("Product found!");
    } else {
        showNotification("Product not found.", "error");
    }
}

// Sort products alphabetically
function sortProducts() {
    const originalInventory = [...inventory];

    inventory.sort((a, b) => a.name.localeCompare(b.name));

    document.querySelectorAll("#inventoryTable tr")
        .forEach(row => row.classList.remove("highlight"));

    if (!saveInventory()) {
        inventory = originalInventory;
        renderTable();
        updateDashboard();
        return;
    }

    showNotification("Products sorted by name.");
}

// Update an existing product's quantity or price
function updateProduct() {
    const name = document.getElementById("updateName").value.trim();
    const quantityValue = document.getElementById("updateQuantity").value.trim();
    const priceValue = document.getElementById("updatePrice").value.trim();

    if (!name) {
        showNotification("Enter the product name to update.", "error");
        return;
    }

    if (!quantityValue && !priceValue) {
        showNotification("Enter a new quantity or price.", "error");
        return;
    }

    const product = inventory.find(
        item => item.name.toLowerCase() === name.toLowerCase()
    );

    if (!product) {
        showNotification("Product not found.", "error");
        return;
    }

    let newQuantity = product.quantity;
    let newPrice = product.price;

    if (quantityValue) {
        newQuantity = Number(quantityValue);

        if (!Number.isSafeInteger(newQuantity) || newQuantity < 0) {
            showNotification(
                "Quantity must be a non-negative whole number.",
                "error"
            );
            return;
        }
    }

    if (priceValue) {
        newPrice = Number(priceValue);

        if (
            !Number.isFinite(newPrice) ||
            newPrice < 0 ||
            Math.round(newPrice * 100) !== newPrice * 100
        ) {
            showNotification(
                "Price must be non-negative and have at most two decimal places.",
                "error"
            );
            return;
        }
    }

    const oldQuantity = product.quantity;
    const oldPrice = product.price;

    product.quantity = newQuantity;
    product.price = newPrice;

    if (!saveInventory()) {
        product.quantity = oldQuantity;
        product.price = oldPrice;
        renderTable();
        updateDashboard();
        return;
    }

    document.getElementById("updateName").value = "";
    document.getElementById("updateQuantity").value = "";
    document.getElementById("updatePrice").value = "";

    showNotification("Product updated successfully!");
}

// Add or remove stock without entering the new total manually
function updateStock(event) {
    event.preventDefault();

    const name = document.getElementById("stockProductName")
        .value.trim();

    const quantityValue = document.getElementById("stockQuantity").value;
    const quantity = Number(quantityValue);
    const action = document.getElementById("stockAction").value;

    if (
        !name ||
        quantityValue.trim() === "" ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
    ) {
        showNotification(
            "Enter a product name and a positive whole-number quantity.",
            "error"
        );
        return;
    }

    const product = inventory.find(
        item => item.name.toLowerCase() === name.toLowerCase()
    );

    if (!product) {
        showNotification("Product not found.", "error");
        return;
    }

    const oldQuantity = product.quantity;

    const newQuantity = action === "in"
        ? oldQuantity + quantity
        : oldQuantity - quantity;

    if (!Number.isSafeInteger(newQuantity) || newQuantity < 0) {
        showNotification(
            "Insufficient stock or quantity is too large.",
            "error"
        );
        return;
    }

    product.quantity = newQuantity;

    if (!saveInventory()) {
        product.quantity = oldQuantity;
        renderTable();
        updateDashboard();
        return;
    }

    document.getElementById("stockForm").reset();

    showNotification(
        action === "in"
            ? `Stock added successfully. New quantity: ${newQuantity}.`
            : `Stock removed successfully. New quantity: ${newQuantity}.`
    );
}

 // Render the inventory table with stock status badges
function renderTable() {
    const table = document.getElementById("inventoryTable");
    if (!table) return;

    table.innerHTML = "";

    inventory.forEach((item, index) => {
        const row = document.createElement("tr");

        // Product name
        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        // Quantity
        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;

        if (item.quantity <= LOW_STOCK_LIMIT) {
            quantityCell.classList.add("low-stock");
            quantityCell.title = "Low stock";
        }

        // Price
        const priceCell = document.createElement("td");
        priceCell.textContent = `$${item.price.toFixed(2)}`;

        // Stock status badge
        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");
        statusBadge.className = "stock-status";

        if (item.quantity === 0) {
            statusBadge.textContent = "Out of Stock";
            statusBadge.classList.add("out-of-stock");
        } else if (item.quantity <= LOW_STOCK_LIMIT) {
            statusBadge.textContent = "Low Stock";
            statusBadge.classList.add("low");
        } else {
            statusBadge.textContent = "In Stock";
            statusBadge.classList.add("in-stock");
        }

        statusCell.appendChild(statusBadge);

        // Edit and Delete buttons
        const actionsCell = document.createElement("td");
        actionsCell.className = "action-buttons";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "edit-button";
        editButton.addEventListener("click", () => editProduct(index));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", () => deleteProduct(index));

        actionsCell.append(editButton, deleteButton);

        // Add all five columns in header order
        row.append(
            nameCell,
            quantityCell,
            priceCell,
            statusCell,
            actionsCell
        );

        table.appendChild(row);
    });
}

// Update dashboard cards and low-stock alert
function updateDashboard() {
    const totalProducts = inventory.length;

    const totalStock = inventory.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalValue = inventory.reduce(
        (sum, item) => sum + item.quantity * item.price, 0
    );

    const lowStockProducts = inventory.filter(
        item => item.quantity <= LOW_STOCK_LIMIT
    );

    setDashboardValue("totalProducts", totalProducts);
    setDashboardValue("totalStock", totalStock);
    setDashboardValue("inventoryValue", `$${totalValue.toFixed(2)}`);
    setDashboardValue("lowStock", lowStockProducts.length);

    const alertBox = document.getElementById("lowStockAlert");

    if (alertBox) {
        alertBox.textContent = lowStockProducts.length
            ? "Low stock: " + lowStockProducts
                .map(item => `${item.name} (${item.quantity} left)`)
                .join(", ")
            : "All products have sufficient stock.";

        alertBox.classList.toggle(
            "alert-warning",
            lowStockProducts.length > 0
        );
    }
}

// Safely update a dashboard value
function setDashboardValue(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

// Fill the update form when Edit is clicked
function editProduct(index) {
    const product = inventory[index];
    if (!product) return;

    document.getElementById("updateName").value = product.name;
    document.getElementById("updateQuantity").value = product.quantity;
    document.getElementById("updatePrice").value = product.price;

    document.getElementById("updateName").focus();

    showNotification(
        `Edit ${product.name} in the Update Product section.`
    );
}

// Delete a product after confirmation
function deleteProduct(index) {
    const product = inventory[index];
    if (!product) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    inventory.splice(index, 1);

    if (!saveInventory()) {
        inventory.splice(index, 0, product);
        renderTable();
        updateDashboard();
        return;
    }

    showNotification(`${product.name} deleted successfully.`);
}

// Load the saved inventory when the page opens
document.addEventListener("DOMContentLoaded", () => {
    renderTable();
    updateDashboard();
});
