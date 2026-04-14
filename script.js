const cartKey = "techfacil-cart";
const cartCountEls = document.querySelectorAll(".cart-count");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const contactForm = document.getElementById("contact-form");

function getCart() {
    return JSON.parse(localStorage.getItem(cartKey) || "[]");
}

function saveCart(cart) {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEls.forEach(el => {
        el.textContent = total;
    });
}

function formatPrice(value) {
    return value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("visible");
    });

    setTimeout(() => {
        toast.classList.remove("visible");
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

function addToCart(product) {
    const cart = getCart();
    const item = cart.find(entry => entry.id === product.id);

    if (item) {
        item.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart(cart);
    showToast(`${product.name} adicionado ao carrinho`);
}

function bindAddCartButtons() {
    document.querySelectorAll(".add-cart").forEach(button => {
        button.addEventListener("click", () => {
            const product = {
                id: button.dataset.productId || button.dataset.id || button.textContent,
                name: button.dataset.productName || button.dataset.name || "Produto",
                price: Number(button.dataset.productPrice || 0),
                image: button.dataset.productImage || "",
                description: button.dataset.productDescription || ""
            };

            addToCart(product);
        });
    });
}

function renderCartPage() {
    const cartContainer = document.querySelector(".cart-container");
    if (!cartContainer) {
        return;
    }

    const cart = getCart();
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="card">
                <h3>Seu carrinho está vazio</h3>
                <p>Adicione produtos na página de produtos e volte aqui para finalizar a compra.</p>
                <a class="button button-secondary" href="produtos.html">Ver produtos</a>
            </div>
        `;
        return;
    }

    let total = 0;
    const itemsHtml = cart.map(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        return `
            <article class="card cart-card" data-id="${item.id}">
                <div>
                    <h3>${item.name}</h3>
                    <p>${item.description || "Produto selecionado para compra."}</p>
                    <p>Preço unitário: <strong>${formatPrice(item.price)}</strong></p>
                    <p>Subtotal: <strong>${formatPrice(subtotal)}</strong></p>
                </div>
                <div class="cart-actions">
                    <button type="button" class="quantity-btn" data-action="decrease" data-id="${item.id}">-</button>
                    <span>Quantidade: ${item.quantity}</span>
                    <button type="button" class="quantity-btn" data-action="increase" data-id="${item.id}">+</button>
                    <button type="button" class="button button-secondary remove-item" data-id="${item.id}">Remover</button>
                </div>
            </article>
        `;
    }).join("");

    cartContainer.innerHTML = itemsHtml;
    cartContainer.insertAdjacentHTML("beforeend", `
        <div class="cart-summary card">
            <strong>Total do carrinho:</strong>
            <span>${formatPrice(total)}</span>
            <a class="button" href="contato.html">Finalizar</a>
        </div>
    `);

    attachCartActions();
}

function attachCartActions() {
    document.querySelectorAll(".quantity-btn").forEach(button => {
        button.addEventListener("click", () => {
            const cart = getCart();
            const id = button.dataset.id;
            const item = cart.find(entry => entry.id === id);

            if (!item) {
                return;
            }

            if (button.dataset.action === "increase") {
                item.quantity += 1;
            } else {
                item.quantity -= 1;
            }

            if (item.quantity < 1) {
                const keep = confirm("Remover este item do carrinho?");
                if (keep) {
                    const updated = cart.filter(entry => entry.id !== id);
                    saveCart(updated);
                } else {
                    item.quantity = 1;
                    saveCart(cart);
                }
            } else {
                saveCart(cart);
            }

            renderCartPage();
        });
    });

    document.querySelectorAll(".remove-item").forEach(button => {
        button.addEventListener("click", () => {
            const id = button.dataset.id;
            const updated = getCart().filter(entry => entry.id !== id);
            saveCart(updated);
            renderCartPage();
        });
    });
}

function handleMenuToggle() {
    if (!menuToggle || !navLinks) {
        return;
    }

    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("open");
    });
}

function handleContactForm() {
    if (!contactForm) {
        return;
    }

    const messageBox = document.querySelector(".form-message");
    contactForm.addEventListener("submit", event => {
        event.preventDefault();
        const formData = new FormData(contactForm);
        const name = formData.get("nome") || "cliente";
        messageBox.textContent = `Obrigado, ${name}! Sua mensagem foi enviada com sucesso.`;
        messageBox.classList.remove("visually-hidden");
        contactForm.reset();
    });
}

function highlightActiveLink() {
    document.querySelectorAll(".nav-links a").forEach(link => {
        if (link.href === window.location.href || window.location.pathname.endsWith(link.getAttribute("href"))) {
            link.classList.add("active");
        }
    });
}

window.addEventListener("DOMContentLoaded", () => {
    bindAddCartButtons();
    updateCartCount();
    renderCartPage();
    handleMenuToggle();
    handleContactForm();
    highlightActiveLink();
});
