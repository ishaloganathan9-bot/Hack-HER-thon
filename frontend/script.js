const BASE_URL = "http://localhost:5000";
function loadProducts() {
  fetch(`${BASE_URL}/api/products`)
    .then(response => response.json())
    .then(data => {
      console.log("Products:", data);
    })
    .catch(error => console.log(error));
}
if (window.location.pathname.includes("marketplace.html")) {
  loadProducts();
}