// Sistema de autenticação
const validCredentials = [
  {
    email: "admin@mercearia.com",
    password: "admin123",
    role: "Administrador",
    name: "Admin Mercearia",
  },
  {
    email: "user@mercearia.com",
    password: "user123",
    role: "Funcionário",
    name: "Funcionário Demo",
  },
];

// Estado da aplicação
let currentUser = null;
let products = [];
let editingProductId = null;

// Elementos DOM
const loginScreen = document.getElementById("loginScreen");
const dashboardScreen = document.getElementById("dashboardScreen");
const loginForm = document.getElementById("loginForm");
const productForm = document.getElementById("productForm");

// Login
loginForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    showMessage(
      "Por favor, preencha todos os campos.",
      "error",
      "loginMessage"
    );
    return;
  }

  const user = validCredentials.find(
    (cred) => cred.email === email && cred.password === password
  );

  if (user) {
    currentUser = user;
    showDashboard();
    showMessage(
      "Login realizado com sucesso! Bem-vindo ao sistema.",
      "success",
      "productMessage"
    );
  } else {
    showMessage("Email ou senha incorretos.", "error", "loginMessage");
    document.getElementById("password").value = "";
  }
});

// Cadastro de produtos
productForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("productName").value.trim();
  const category = document.getElementById("productCategory").value;
  const price = parseFloat(document.getElementById("productPrice").value);
  const stock = parseInt(document.getElementById("productStock").value);
  const barcode = document.getElementById("productBarcode").value.trim();

  if (!name || !category || !price || stock < 0) {
    showMessage(
      "Preencha todos os campos obrigatórios.",
      "error",
      "productMessage"
    );
    return;
  }

  const product = {
    id: editingProductId || Date.now(),
    name,
    category,
    price,
    stock,
    barcode,
    createdAt: editingProductId
      ? products.find((p) => p.id === editingProductId).createdAt
      : new Date(),
  };

  if (editingProductId) {
    const index = products.findIndex((p) => p.id === editingProductId);
    products[index] = product;
    showMessage("Produto atualizado com sucesso!", "success", "productMessage");
    editingProductId = null;
    document.getElementById("submitButtonText").textContent =
      "Cadastrar Produto";
  } else {
    products.push(product);
    showMessage("Produto cadastrado com sucesso!", "success", "productMessage");
  }

  productForm.reset();
  renderProducts();
  updateStats();
});

function showDashboard() {
  loginScreen.style.display = "none";
  dashboardScreen.style.display = "block";

  // Atualizar informações do usuário
  document.getElementById("userAvatar").textContent = currentUser.name
    .charAt(0)
    .toUpperCase();
  document.getElementById("userName").textContent = currentUser.name;
  document.getElementById("userRole").textContent = currentUser.role;

  renderProducts();
  updateStats();
  initializeSearch();
}

function logout() {
  if (confirm("Deseja realmente sair do sistema?")) {
    currentUser = null;
    editingProductId = null;
    loginScreen.style.display = "flex";
    dashboardScreen.style.display = "none";
    loginForm.reset();
    productForm.reset();
    document.getElementById("submitButtonText").textContent =
      "Cadastrar Produto";
    clearMessage("loginMessage");
    clearMessage("productMessage");
  }
}

function clearForm() {
  productForm.reset();
  editingProductId = null;
  document.getElementById("submitButtonText").textContent = "Cadastrar Produto";
  clearMessage("productMessage");
}

function renderProducts(filteredProducts = null) {
  const productList = document.getElementById("productList");
  const productsToRender = filteredProducts || products;

  if (productsToRender.length === 0) {
    const message = filteredProducts
      ? "Nenhum produto encontrado com os filtros aplicados."
      : "Nenhum produto cadastrado ainda.<br />Adicione seu primeiro produto!";

    productList.innerHTML = `
            <div style="text-align: center; color: #999; padding: 40px">
              ${message}
            </div>
          `;
    return;
  }

  productList.innerHTML = productsToRender
    .map((product) => {
      const isLowStock = product.stock <= 5;
      const categoryName = getCategoryName(product.category);

      return `
              <div class="product-card">
                <div class="product-header">
                  <div>
                    <div class="product-name">${product.name}</div>
                    <div class="product-price">R$ ${product.price
                      .toFixed(2)
                      .replace(".", ",")}</div>
                  </div>
                </div>
                
                <div class="product-badges">
                  <span class="badge badge-category">${categoryName}</span>
                  <span class="badge ${
                    isLowStock ? "badge-low-stock" : "badge-stock"
                  }">
                    ${product.stock} em estoque
                  </span>
                </div>
                
                <div class="product-details">
                  ${
                    product.barcode
                      ? `<strong>Código:</strong> ${product.barcode}<br>`
                      : ""
                  }
                  <strong>Cadastrado em:</strong> ${product.createdAt.toLocaleDateString(
                    "pt-BR"
                  )}
                </div>
                
                <div class="product-actions">
                  <button class="btn-small btn-edit" onclick="editProduct(${
                    product.id
                  })">
                    Editar
                  </button>
                  <button class="btn-small btn-delete" onclick="deleteProduct(${
                    product.id
                  })">
                    Excluir
                  </button>
                </div>
              </div>
            `;
    })
    .join("");
}

function editProduct(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;

  editingProductId = id;
  document.getElementById("productName").value = product.name;
  document.getElementById("productCategory").value = product.category;
  document.getElementById("productPrice").value = product.price;
  document.getElementById("productStock").value = product.stock;
  document.getElementById("productBarcode").value = product.barcode || "";
  document.getElementById("submitButtonText").textContent = "Atualizar Produto";

  showMessage("Produto carregado para edição.", "success", "productMessage");

  // Scroll para o formulário
  document.querySelector(".form-section").scrollIntoView({
    behavior: "smooth",
  });
}

function deleteProduct(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;

  if (confirm(`Tem certeza que deseja excluir "${product.name}"?`)) {
    products = products.filter((p) => p.id !== id);
    renderProducts();
    updateStats();
    showMessage("Produto excluído com sucesso!", "success", "productMessage");

    if (editingProductId === id) {
      clearForm();
    }
  }
}

function updateStats() {
  const totalProducts = products.length;
  const totalValue = products.reduce(
    (sum, product) => sum + product.price * product.stock,
    0
  );
  const lowStock = products.filter((p) => p.stock <= 5).length;

  document.getElementById("totalProducts").textContent = totalProducts;
  document.getElementById("totalValue").textContent = `R$ ${totalValue
    .toFixed(2)
    .replace(".", ",")}`;
  document.getElementById("lowStock").textContent = lowStock;
}

function getCategoryName(category) {
  const categories = {
    hortifruti: "Hortifruti",
    padaria: "Padaria",
    limpeza: "Limpeza",
    bebidas: "Bebidas",
    carnes: "Carnes",
    laticínios: "Laticínios",
    conservas: "Conservas",
    higiene: "Higiene",
    outros: "Outros",
  };
  return categories[category] || category;
}

function initializeSearch() {
  const searchInput = document.getElementById("searchProducts");
  const categoryFilter = document.getElementById("filterCategory");
  const stockFilter = document.getElementById("filterStock");
  const sortFilter = document.getElementById("sortBy");
  const clearButton = document.getElementById("clearSearch");

  function performSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const categoryValue = categoryFilter.value;
    const stockValue = stockFilter.value;
    const sortValue = sortFilter.value;

    let filtered = products.filter((product) => {
      const matchesSearch =
        !searchTerm ||
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        (product.barcode && product.barcode.toLowerCase().includes(searchTerm));

      const matchesCategory =
        !categoryValue || product.category === categoryValue;

      const matchesStock =
        !stockValue ||
        (stockValue === "low" && product.stock <= 5) ||
        (stockValue === "medium" && product.stock > 5 && product.stock <= 20) ||
        (stockValue === "high" && product.stock > 20);

      return matchesSearch && matchesCategory && matchesStock;
    });

    // Ordenação
    filtered.sort((a, b) => {
      switch (sortValue) {
        case "name":
          return a.name.localeCompare(b.name);
        case "category":
          return a.category.localeCompare(b.category);
        case "price":
          return a.price - b.price;
        case "stock":
          return b.stock - a.stock;
        case "date":
          return new Date(b.createdAt) - new Date(a.createdAt);
        default:
          return 0;
      }
    });

    renderProducts(filtered);
    updateSearchInfo(filtered.length, products.length, searchTerm);
  }

  function updateSearchInfo(filteredCount, totalCount, searchTerm) {
    const info = document.getElementById("searchResultsInfo");

    if (filteredCount === totalCount && !searchTerm) {
      info.style.display = "none";
    } else {
      info.style.display = "block";
      info.innerHTML = `Mostrando ${filteredCount} de ${totalCount} produtos`;
    }
  }

  // Event listeners
  searchInput.addEventListener("input", performSearch);
  categoryFilter.addEventListener("change", performSearch);
  stockFilter.addEventListener("change", performSearch);
  sortFilter.addEventListener("change", performSearch);

  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    categoryFilter.value = "";
    stockFilter.value = "";
    sortFilter.value = "name";
    performSearch();
  });

  // Inicializar
  performSearch();
}

function showMessage(text, type, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = `<div class="message message-${type}">${text}</div>`;
  setTimeout(() => clearMessage(containerId), 5000);
}

function clearMessage(containerId) {
  document.getElementById(containerId).innerHTML = "";
}

// Inicialização
document.addEventListener("DOMContentLoaded", function () {
  // Focar no campo de email ao carregar
  document.getElementById("email").focus();

  // Dados de exemplo para demonstração
  const sampleProducts = [
    {
      id: 1,
      name: "Maçã Fuji",
      category: "hortifruti",
      price: 4.5,
      stock: 25,
      barcode: "7891000001",
      createdAt: new Date("2024-01-15"),
    },
    {
      id: 2,
      name: "Pão Francês",
      category: "padaria",
      price: 0.75,
      stock: 50,
      barcode: "7891000002",
      createdAt: new Date("2024-01-16"),
    },
    {
      id: 3,
      name: "Detergente",
      category: "limpeza",
      price: 2.99,
      stock: 3,
      barcode: "7891000003",
      createdAt: new Date("2024-01-17"),
    },
    {
      id: 4,
      name: "Refrigerante Cola",
      category: "bebidas",
      price: 5.5,
      stock: 15,
      barcode: "7891000004",
      createdAt: new Date("2024-01-18"),
    },
    {
      id: 5,
      name: "Picanha",
      category: "carnes",
      price: 45.9,
      stock: 8,
      barcode: "7891000005",
      createdAt: new Date("2024-01-19"),
    },
  ];

  // Carregar produtos de exemplo apenas se não houver produtos salvos
  if (products.length === 0) {
    products = sampleProducts;
  }
});

// Atalhos de teclado
document.addEventListener("keydown", function (e) {
  // ESC para limpar formulário
  if (e.key === "Escape") {
    if (editingProductId) {
      clearForm();
    }
  }

  // Ctrl+/ para focar na busca
  if (e.ctrlKey && e.key === "/") {
    e.preventDefault();
    document.getElementById("searchProducts").focus();
  }
});
