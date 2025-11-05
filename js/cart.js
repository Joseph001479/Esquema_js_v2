// Carrinho de compras - TechParts
let cart = JSON.parse(localStorage.getItem('techparts_cart')) || [];

// Elementos DOM do carrinho
const cartIcon = document.getElementById('cart-icon');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartClose = document.getElementById('cart-close');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.querySelector('.cart__count');
const checkoutBtn = document.getElementById('checkout-btn');

// Inicialização do carrinho
document.addEventListener('DOMContentLoaded', function() {
    updateCartUI();
    setupCartEventListeners();
});

// Configurar event listeners do carrinho
function setupCartEventListeners() {
    // Abrir/fechar carrinho
    if (cartIcon) {
        cartIcon.addEventListener('click', openCart);
    }
    
    if (cartClose) {
        cartClose.addEventListener('click', closeCart);
    }
    
    if (cartOverlay) {
        cartOverlay.addEventListener('click', closeCart);
    }

    // Finalizar compra
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }

    // Fechar com ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCart();
        }
    });
}

// Abrir carrinho
function openCart() {
    if (cartSidebar) cartSidebar.classList.add('active');
    if (cartOverlay) cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Fechar carrinho
function closeCart() {
    if (cartSidebar) cartSidebar.classList.remove('active');
    if (cartOverlay) cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Adicionar ao carrinho
function addToCart(productId) {
    const product = productsData.find(p => p.id === productId);
    
    if (!product) {
        console.error('Produto não encontrado');
        showCartMessage('Produto não encontrado', 'error');
        return;
    }

    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1,
            cartId: Date.now() // ID único para o item no carrinho
        });
    }

    updateCartUI();
    saveCartToStorage();
    
    // Feedback visual
    showCartMessage(`${product.name} adicionado ao carrinho!`, 'success');
    
    // Abrir carrinho automaticamente
    setTimeout(() => {
        openCart();
    }, 500);
}

// Remover do carrinho
function removeFromCart(cartId) {
    const item = cart.find(item => item.cartId === cartId);
    if (item) {
        cart = cart.filter(item => item.cartId !== cartId);
        updateCartUI();
        saveCartToStorage();
        showCartMessage('Produto removido do carrinho', 'info');
    }
}

// Atualizar quantidade
function updateQuantity(cartId, change) {
    const item = cart.find(item => item.cartId === cartId);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(cartId);
        } else {
            updateCartUI();
            saveCartToStorage();
        }
    }
}

// Atualizar UI do carrinho
function updateCartUI() {
    updateCartCount();
    updateCartItems();
    updateCartTotal();
    updateCheckoutButton();
}

// Atualizar contador do carrinho
function updateCartCount() {
    if (!cartCount) return;
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Mostrar/ocultar contador
    if (totalItems > 0) {
        cartCount.style.display = 'flex';
    } else {
        cartCount.style.display = 'none';
    }
}

// Atualizar itens do carrinho
function updateCartItems() {
    if (!cartItems) return;

    cartItems.innerHTML = '';

    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Seu carrinho está vazio</div>';
        return;
    }

    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item__image">
            <div class="cart-item__details">
                <div class="cart-item__name">${item.name}</div>
                <div class="cart-item__price">R$ ${item.price.toFixed(2)}</div>
                <div class="cart-item__quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.cartId}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.cartId}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <button class="cart-item__remove" onclick="removeFromCart(${item.cartId})">
                    <i class="fas fa-trash"></i> Remover
                </button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
}

// Atualizar total do carrinho
function updateCartTotal() {
    if (!cartTotal) return;
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `R$ ${total.toFixed(2)}`;
}

// Atualizar botão de finalizar compra
function updateCheckoutButton() {
    if (!checkoutBtn) return;
    
    if (cart.length === 0) {
        checkoutBtn.disabled = true;
        checkoutBtn.style.opacity = '0.6';
        checkoutBtn.style.cursor = 'not-allowed';
    } else {
        checkoutBtn.disabled = false;
        checkoutBtn.style.opacity = '1';
        checkoutBtn.style.cursor = 'pointer';
    }
}

// Salvar carrinho no localStorage
function saveCartToStorage() {
    try {
        localStorage.setItem('techparts_cart', JSON.stringify(cart));
    } catch (error) {
        console.error('Erro ao salvar carrinho:', error);
        showCartMessage('Erro ao salvar carrinho', 'error');
    }
}

// Finalizar compra
async function handleCheckout() {
    // Verificar se o usuário está logado
    const currentUser = localStorage.getItem('techparts_current_user');
    
    if (!currentUser) {
        showCartMessage('Faça login para finalizar a compra', 'error');
        
        // Fechar carrinho e abrir login
        closeCart();
        
        // Aguardar um pouco antes de abrir o auth
        setTimeout(() => {
            if (typeof authSystem !== 'undefined') {
                authSystem.showAuthScreen('login');
            }
            
            // Abrir menu mobile se necessário
            const navMenu = document.getElementById('nav-menu');
            if (navMenu) {
                navMenu.classList.add('active');
            }
        }, 500);
        
        return;
    }

    if (cart.length === 0) {
        showCartMessage('Seu carrinho está vazio', 'error');
        return;
    }

    try {
        // Mostrar loading
        checkoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processando...';
        checkoutBtn.disabled = true;

        // Simular processamento do pedido
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Criar pedido
        const order = {
            id: Date.now(),
            items: [...cart],
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            date: new Date().toISOString(),
            status: 'confirmado'
        };

        // Salvar pedido no histórico
        const orders = JSON.parse(localStorage.getItem('techparts_orders') || '[]');
        orders.push(order);
        localStorage.setItem('techparts_orders', JSON.stringify(orders));

        // Limpar carrinho
        cart = [];
        saveCartToStorage();
        updateCartUI();
        
        showCartMessage('Pedido realizado com sucesso!', 'success');
        closeCart();

        // Mostrar resumo do pedido
        setTimeout(() => {
            alert(`🎉 Pedido Confirmado!\n\n📦 Número do pedido: #${order.id}\n💰 Total: R$ ${order.total.toFixed(2)}\n📅 Data: ${new Date().toLocaleDateString()}\n\nObrigado pela compra!`);
        }, 500);

    } catch (error) {
        console.error('Erro ao processar pedido:', error);
        showCartMessage('Erro ao processar pedido. Tente novamente.', 'error');
    } finally {
        // Restaurar botão
        checkoutBtn.innerHTML = 'Finalizar Compra';
        checkoutBtn.disabled = false;
    }
}

// Mensagens do carrinho
function showCartMessage(message, type = 'info') {
    // Remover mensagens existentes
    removeExistingCartMessages();

    // Criar elemento de mensagem
    const messageEl = document.createElement('div');
    messageEl.className = `cart-message cart-message--${type}`;
    messageEl.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: var(--radius-md);
        color: white;
        z-index: 2000;
        animation: slideInRight 0.3s ease-out;
        max-width: 300px;
        box-shadow: var(--shadow-lg);
        font-weight: 500;
    `;

    // Cores baseadas no tipo
    const backgrounds = {
        success: '#10b981',
        error: '#ef4444',
        info: '#3b82f6',
        warning: '#f59e0b'
    };

    messageEl.style.background = backgrounds[type] || backgrounds.info;
    messageEl.textContent = message;

    // Adicionar ícone
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        info: 'info-circle',
        warning: 'exclamation-triangle'
    };

    messageEl.innerHTML = `
        <i class="fas fa-${icons[type]}"></i>
        ${message}
        <button class="cart-message-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    document.body.appendChild(messageEl);

    // Auto-remover após 4 segundos
    setTimeout(() => {
        if (messageEl.parentElement) {
            messageEl.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (messageEl.parentElement) {
                    messageEl.remove();
                }
            }, 300);
        }
    }, 4000);
}

// Remover mensagens existentes do carrinho
function removeExistingCartMessages() {
    document.querySelectorAll('.cart-message').forEach(msg => msg.remove());
}

// Adicionar estilos CSS para as mensagens e animações
if (!document.querySelector('#cart-styles')) {
    const cartStyles = document.createElement('style');
    cartStyles.id = 'cart-styles';
    cartStyles.textContent = `
        .cart-message {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 1rem 1.5rem;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            font-weight: 500;
        }
        
        .cart-message i:first-child {
            font-size: 1.1rem;
        }
        
        .cart-message-close {
            background: none;
            border: none;
            color: inherit;
            cursor: pointer;
            margin-left: auto;
            padding: 0.25rem;
            border-radius: var(--radius-sm);
            opacity: 0.8;
            transition: opacity 0.2s;
        }
        
        .cart-message-close:hover {
            opacity: 1;
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .cart-item {
            display: flex;
            gap: 1rem;
            padding: 1rem 0;
            border-bottom: 1px solid var(--border-color);
        }
        
        .cart-item:last-child {
            border-bottom: none;
        }
        
        .cart-item__image {
            width: 60px;
            height: 60px;
            object-fit: contain;
            background: var(--bg-gray);
            border-radius: var(--radius-md);
            padding: 0.5rem;
            flex-shrink: 0;
        }
        
        .cart-item__details {
            flex: 1;
            min-width: 0;
        }
        
        .cart-item__name {
            font-weight: 500;
            margin-bottom: 0.25rem;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        
        .cart-item__price {
            color: var(--primary-color);
            font-weight: 600;
            margin-bottom: 0.5rem;
        }
        
        .cart-item__quantity {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            margin-bottom: 0.5rem;
        }
        
        .quantity-btn {
            width: 1.5rem;
            height: 1.5rem;
            border: 1px solid var(--border-color);
            background: var(--bg-white);
            border-radius: var(--radius-sm);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.75rem;
            transition: var(--transition);
        }
        
        .quantity-btn:hover {
            background: var(--bg-gray);
            border-color: var(--primary-color);
        }
        
        .cart-item__remove {
            background: none;
            border: none;
            color: var(--error-color);
            cursor: pointer;
            font-size: 0.875rem;
            padding: 0.25rem 0.5rem;
            border-radius: var(--radius-sm);
            transition: var(--transition);
        }
        
        .cart-item__remove:hover {
            background: var(--error-color);
            color: white;
        }
        
        .empty-cart {
            text-align: center;
            color: var(--text-light);
            padding: 2rem;
            font-style: italic;
        }
    `;
    document.head.appendChild(cartStyles);
}

// Limpar carrinho corrompido ao carregar
function cleanupCorruptedCart() {
    try {
        const cartData = localStorage.getItem('techparts_cart');
        if (cartData) {
            JSON.parse(cartData);
        }
    } catch (error) {
        console.warn('Carrinho corrompido detectado, limpando...');
        localStorage.removeItem('techparts_cart');
        cart = [];
        updateCartUI();
    }
}

// Inicializar limpeza
cleanupCorruptedCart();

// Exportar funções globais
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.openCart = openCart;
window.closeCart = closeCart;
window.handleCheckout = handleCheckout;

console.log('Sistema do carrinho inicializado -', cart.length, 'itens no carrinho');