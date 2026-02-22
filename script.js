/**
 * GADGETPRO ELITE - FINAL OPTIMIZED JS
 * Removed: FloatCart | Updated: Nav Counter & Advanced Inline Management
 */

// --- 1. PRODUCT DATABASE ---
const PRODUCTS = [
    { id: 1, title: "COLMI P81 Smart Watch", price: 1440, old: 1680, img: "img/product-1.jpg" },
    { id: 2, title: "COLMI P71 Smart Watch", price: 1890, old: 2800, img: "img/product-2.jpg" },
    { id: 3, title: "Oraimo Watch 5 Lite Smart Watch", price: 2200, old: 3200, img: "img/product-3.jpg" },
    { id: 4, title: "Awei H21 Smart Watch", price: 1150, old: 1600, img: "img/product-4.jpg" },
    { id: 5, title: "QCY Watch GS Bluetooth Smart Watch", price: 2100, old: 2900, img: "img/product-5.jpg" },
];

// --- 2. GLOBAL STATE ---
let cart = JSON.parse(localStorage.getItem('gp_cart')) || {};
let shipping = { fee: 0, label: "" };

// --- 3. DOM ELEMENTS ---
const elements = {
    grid: document.getElementById('productGrid'),
    themeBtn: document.getElementById('themeBtn'),
    cartNavBtn: document.getElementById('cartNavBtn'),
    subTotal: document.getElementById('subTotal'),
    shipCost: document.getElementById('shipCost'),
    totalBill: document.getElementById('totalBill'),
    toast: document.getElementById('toast'),
    orderBtn: document.getElementById('confirmOrderBtn'),
    optIn: document.getElementById('opt-in'),
    optOut: document.getElementById('opt-out'),
    cartItemsList: document.getElementById('cartItemsList')
};

// --- 4. INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderStore();
    prepareNavCounter(); 
    updateUI();
    attachListeners();
    
    // FloatCart রিমুভ নিশ্চিত করা
    const floatBtn = document.getElementById('floatCart');
    if(floatBtn) floatBtn.style.display = 'none';
});

// --- 5. THEME LOGIC ---
function initTheme() {
    const savedTheme = localStorage.getItem('gp_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('gp_theme', next);
    updateThemeIcon(next);
}

function updateThemeIcon(theme) {
    const moon = `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"></path></svg>`;
    const sun = `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M17.66 6.34l1.42-1.42"></path></svg>`;
    elements.themeBtn.innerHTML = theme === 'dark' ? moon : sun;
}

// --- 6. STORE RENDERING ---
function renderStore() {
    elements.grid.innerHTML = PRODUCTS.map(product => {
        const qty = cart[product.id] || 0;
        return `
            <article class="card">
                <div class="img-holder"><img src="${product.img}" class="card-img" loading="lazy"></div>
                <div class="card-info">
                    <h3>${product.title}</h3>
                    <div class="price-row"><span class="now">৳ ${product.price}</span><span class="old">৳ ${product.old}</span></div>
                    <div class="action-area">
                        ${qty === 0 ? 
                            `<button class="add-btn" onclick="modifyCart(${product.id}, 1)">Add to Cart</button>` : 
                            `<div class="qty-box">
                                <button class="q-btn" onclick="modifyCart(${product.id}, -1)">−</button>
                                <span class="q-val">${qty}</span>
                                <button class="q-btn" onclick="modifyCart(${product.id}, 1)">+</button>
                            </div>`
                        }
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

// --- 7. UI & COUNTER SYNC ---
function prepareNavCounter() {
    if (!document.getElementById('navCount')) {
        elements.cartNavBtn.style.position = 'relative';
        const badge = document.createElement('span');
        badge.id = 'navCount';
        badge.style = `position:absolute; top:-5px; right:-5px; background:var(--primary); color:white; font-size:10px; font-weight:800; min-width:18px; height:18px; border-radius:50%; display:flex; align-items:center; justify-content:center; border:2px solid var(--surface); transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);`;
        elements.cartNavBtn.appendChild(badge);
    }
}

function updateUI() {
    let subtotal = 0;
    let totalCount = 0;
    let listHTML = "";

    PRODUCTS.forEach(p => {
        if (cart[p.id]) {
            const qty = cart[p.id];
            const itemTotal = p.price * qty;
            subtotal += itemTotal;
            totalCount += qty;

            listHTML += `
                <div class="selected-item-row" style="display: flex; justify-content: space-between; align-items: center; background: var(--surface-2); padding: 12px; border-radius: 12px; margin-bottom: 10px; border: 1px solid var(--border);">
                    <div style="flex: 1;">
                        <p style="font-weight: 700; font-size: 14px; margin-bottom: 8px; color: var(--text-main);">${p.title}</p>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div style="display: flex; align-items: center; gap: 8px; background: var(--surface); padding: 4px 8px; border-radius: 8px; border: 1px solid var(--border);margin-top:10px">
                                <button onclick="modifyCart(${p.id}, -1)" style="border:none; background:none; cursor:pointer; font-weight:bold; color:var(--text-main);">-</button>
                                <span style="font-weight: 800; font-size: 14px; min-width: 20px; text-align: center;">${qty}</span>
                                <button onclick="modifyCart(${p.id}, 1)" style="border:none; background:none; cursor:pointer; font-weight:bold; color:var(--text-main);">+</button>
                            </div>
                            <button onclick="removeItem(${p.id})" style="background:none; border:none; color:#ff4757; cursor:pointer; font-size:12px; font-weight:600;">Remove</button>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <p style="font-weight: 800; color: var(--primary); font-size: 16px;">৳${itemTotal}</p>
                    </div>
                </div>
            `;
        }
    });

    // ১. Nav কাউন্টার আপডেট (অ্যানিমেশন সহ)
    const navCountEl = document.getElementById('navCount');
    if(navCountEl) {
        navCountEl.innerText = totalCount;
        navCountEl.style.transform = totalCount > 0 ? "scale(1)" : "scale(0)";
    }

    // ২. চেকআউট লিস্ট আপডেট
    if (elements.cartItemsList) {
        elements.cartItemsList.innerHTML = totalCount > 0 ? 
            `<h4 style="margin-bottom:15px; font-size:13px; color:var(--text-dim); letter-spacing:1px; text-transform:uppercase; font-weight:800;">Selected Gadgets</h4>${listHTML}` : 
            `<div style="text-align:center; padding:30px; color:var(--text-dim); border:2px dashed var(--border); border-radius:15px; font-size:14px;">Your cart is empty.</div>`;
    }

    // ৩. প্রাইস আপডেট
    elements.subTotal.innerText = `৳ ${subtotal}`;
    elements.shipCost.innerText = `৳ ${shipping.fee}`;
    elements.totalBill.innerText = `৳ ${subtotal + shipping.fee}`;
}

// --- 8. ACTION HANDLERS ---
window.modifyCart = (id, delta) => {
    const currentQty = cart[id] || 0;
    const newQty = currentQty + delta;
    if (newQty <= 0) {
        delete cart[id];
        showToast("Item removed");
    } else {
        cart[id] = newQty;
    }
    saveAndRefresh();
};

window.removeItem = (id) => {
    delete cart[id];
    showToast("Item removed from cart");
    saveAndRefresh();
};

function saveAndRefresh() {
    localStorage.setItem('gp_cart', JSON.stringify(cart));
    updateUI();
    renderStore();
}

// --- 9. EVENT LISTENERS ---
function attachListeners() {
    elements.themeBtn.addEventListener('click', toggleTheme);
    elements.optIn.addEventListener('click', () => setShipping(60, "Inside Dhaka"));
    elements.optOut.addEventListener('click', () => setShipping(120, "Outside Dhaka"));
    elements.orderBtn.addEventListener('click', handleCheckout);
    
    // Nav কার্ট বাটনে ক্লিক করলে চেকআউট সেকশনে স্ক্রল করবে
    elements.cartNavBtn.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('orderArea').scrollIntoView({ behavior: 'smooth' });
    });
}

function setShipping(fee, label) {
    shipping = { fee, label };
    elements.optIn.classList.toggle('active', label === "Inside Dhaka");
    elements.optOut.classList.toggle('active', label === "Outside Dhaka");
    updateUI();
}

function showToast(msg) {
    elements.toast.innerText = msg;
    elements.toast.style.transform = "translateX(0)";
    setTimeout(() => { elements.toast.style.transform = "translateX(250%)"; }, 2500);
}

// --- 10. WHATSAPP CHECKOUT ---
function handleCheckout() {
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const addr = document.getElementById('custAddr').value.trim();

    let itemsList = "";
    let grandTotal = 0;

    PRODUCTS.forEach(p => {
        if (cart[p.id]) {
            itemsList += `• ${p.title} (x${cart[p.id]}) - ৳${p.price * cart[p.id]}%0A`;
            grandTotal += p.price * cart[p.id];
        }
    });

    if (!itemsList) return alert("🛒 Your cart is empty!");
    if (!shipping.label) return alert("🚚 Select delivery area!");
    if (!name || phone.length < 11 || !addr) return alert("📝 Fill shipping details!");

    const waNumber = "8801686195607"; 
    const message = `*NEW ORDER: GADGETPRO*%0A%0A*Name:* ${name}%0A*Phone:* ${phone}%0A*Address:* ${addr}%0A%0A*Items:*%0A${itemsList}%0A*Subtotal:* ৳${grandTotal}%0A*Shipping:* ৳${shipping.fee} (${shipping.label})%0A*Total:* ৳${grandTotal + shipping.fee}`;

    window.open(`https://wa.me/${waNumber}?text=${message}`, '_blank');
}