// JavaScript code for the cart shopping page
let cart = []; // Array to store cart items

function addToCart(productName, price) {
  const existingItem = cart.find(item => item.name === productName);
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({ name: productName, price: price, quantity: 1 });
  }
  updateCart();
}

function removeFromCart(itemIndex) {
  cart.splice(itemIndex, 1);
  updateCart();
}

function clearCart() {
  cart = [];
  updateCart();
}

function updateCart() {
  const cartItemsElement = document.getElementById("cart-items");
  const cartTotalElement = document.getElementById("cart-total");
  const emptyCartMessage = document.getElementById("empty-cart-message");

  cartItemsElement.innerHTML = ""; // Clear previous items

  if (cart.length === 0) {
    emptyCartMessage.style.display = "block";
  } else {
    emptyCartMessage.style.display = "none";

    let total = 0;
    cart.forEach((item, index) => {
      const { name, price, quantity } = item;
      const itemTotal = price * quantity;
      total += itemTotal;

      const row = document.createElement("tr");



      const productNameCell = document.createElement("td");
      productNameCell.classList.add("product-name");
      productNameCell.textContent = name;
      row.appendChild(productNameCell);

      const productPriceCell = document.createElement("td");
      productPriceCell.classList.add("product-price");
      productPriceCell.textContent = `$${price.toFixed(2)}`;
      row.appendChild(productPriceCell);

      const productQuantityCell = document.createElement("td");
      productQuantityCell.classList.add("product-quantity");
      const quantityInput = document.createElement("input");
      quantityInput.type = "number";
      quantityInput.min = "1";
      quantityInput.value = quantity;
      quantityInput.addEventListener("input", (event) => {
        const newQuantity = parseInt(event.target.value, 10);
        cart[index].quantity = newQuantity;
        updateCart();
      });
      productQuantityCell.appendChild(quantityInput);
      row.appendChild(productQuantityCell);

      const productTotalCell = document.createElement("td");
      productTotalCell.classList.add("product-total");
      productTotalCell.textContent = `$${itemTotal.toFixed(2)}`;
      row.appendChild(productTotalCell);

      const productRemoveCell = document.createElement("td");
      productRemoveCell.classList.add("product-remove");
      const removeButton = document.createElement("button");
      removeButton.textContent = "Remove";
      removeButton.addEventListener("click", () => {
        removeFromCart(index);
      });
      productRemoveCell.appendChild(removeButton);
      row.appendChild(productRemoveCell);

      cartItemsElement.appendChild(row);
    });

    cartTotalElement.textContent = total.toFixed(2);
  }
}

// Initial cart update
updateCart();