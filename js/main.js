// ========== ОСНОВНЫЕ ФУНКЦИИ ==========

// Класс для управления корзиной
class Cart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('cart')) || [];
        this.updateCartCount();
    }

    addItem(product) {
        // Убеждаемся, что цена — число
        const price = typeof product.price === 'number' ? product.price : parseInt(product.price) || 0;
        
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: price,
                description: product.description || '',
                image: product.image || '📦',
                imageUrl: product.imageUrl || '',
                link: product.link || '',
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartCount();
        this.showNotification(`✅ ${product.name} добавлен в корзину`, 'success');
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartCount();
        this.updateCartDisplay();
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = parseInt(quantity);
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.saveCart();
                this.updateCartDisplay();
            }
        }
    }

    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    updateCartCount() {
        const countElements = document.querySelectorAll('.cart__count');
        const totalCount = this.items.reduce((sum, item) => sum + item.quantity, 0);
        
        countElements.forEach(element => {
            element.textContent = totalCount;
        });
    }

    updateCartDisplay() {
        const cartContainer = document.querySelector('.cart__items');
        if (!cartContainer) return;

        if (this.items.length === 0) {
            cartContainer.innerHTML = '<p class="cart__empty">Корзина пуста</p>';
            this.updateSummary();
            return;
        }

        let html = '';
        this.items.forEach(item => {
            html += `
            <div class="cart__item" data-id="${item.id}">
                <div class="cart__item-image">
                    ${item.imageUrl ? 
                        `<img src="${item.imageUrl}" alt="${item.name}" style="width:80px;height:80px;object-fit:cover;border-radius:8px;">` : 
                        `<div style="width:80px;height:80px;display:flex;align-items:center;justify-content:center;font-size:40px;background:#f0f0f0;border-radius:8px;">${item.image || '🎨'}</div>`
                    }
                </div>
                <div class="cart__item-info">
                    <h3><a href="${item.link || '#'}" style="text-decoration:none;color:#333;">${item.name}</a></h3>
                    <p style="font-size:12px;color:#888;">${item.description || ''}</p>
                </div>
                <div class="cart__item-price">${item.price.toLocaleString()} ₽</div>
                <div class="cart__item-quantity">
                    <button class="quantity__btn minus" onclick="cart.decreaseQuantity('${item.id}')">-</button>
                    <span class="quantity__value">${item.quantity}</span>
                    <button class="quantity__btn plus" onclick="cart.increaseQuantity('${item.id}')">+</button>
                </div>
                <div class="cart__item-total">${(item.price * item.quantity).toLocaleString()} ₽</div>
                <button class="cart__item-remove" onclick="cart.removeItem('${item.id}')">×</button>
            </div>
        `;
        });

        cartContainer.innerHTML = html;
        this.updateSummary();
    }

    decreaseQuantity(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            this.updateQuantity(productId, item.quantity - 1);
        }
    }

    increaseQuantity(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            this.updateQuantity(productId, item.quantity + 1);
        }
    }

    updateSummary() {
        const subtotal = this.getTotal();
        const summaryElements = {
            subtotal: document.querySelector('.summary__subtotal'),
            total: document.querySelector('.summary__total')
        };

        if (summaryElements.subtotal) {
            summaryElements.subtotal.textContent = `${subtotal.toLocaleString()} ₽`;
        }
        if (summaryElements.total) {
            summaryElements.total.textContent = `${subtotal.toLocaleString()} ₽`;
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            warning: '#f39c12',
            info: '#3498db'
        };
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.success};
            color: white;
            padding: 15px 25px;
            border-radius: 5px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Инициализация корзины
const cart = new Cart();

// ========== ФИЛЬТРАЦИЯ И СОРТИРОВКА ==========

function filterProducts() {
    const minPrice = document.getElementById('minPrice')?.value;
    const maxPrice = document.getElementById('maxPrice')?.value;
    const sortBy = document.getElementById('sortBy')?.value;
    
    const productsGrid = document.querySelector('.products__grid');
    if (!productsGrid) return;
    
    const products = Array.from(productsGrid.children);
    
    let visibleCount = 0;
    products.forEach(product => {
        const price = parseInt(product.dataset.price) || 
                     parseInt(product.querySelector('.product-card__price')?.textContent) || 0;
        
        let showProduct = true;
        
        if (minPrice && price < parseInt(minPrice)) showProduct = false;
        if (maxPrice && price > parseInt(maxPrice)) showProduct = false;
        
        product.style.display = showProduct ? 'block' : 'none';
        if (showProduct) visibleCount++;
    });
    
    if (sortBy && sortBy !== 'default') sortProducts(sortBy);
    
    if (visibleCount === 0) {
        cart.showNotification('Ничего не найдено. Попробуйте изменить фильтры', 'warning');
    } else {
        cart.showNotification(`Найдено ${visibleCount} услуг`, 'info');
    }
}

function sortProducts(criteria) {
    const productsGrid = document.querySelector('.products__grid');
    if (!productsGrid) return;

    const products = Array.from(productsGrid.children);
    const visibleProducts = products.filter(p => p.style.display !== 'none');
    const hiddenProducts = products.filter(p => p.style.display === 'none');
    
    visibleProducts.sort((a, b) => {
        const priceA = parseInt(a.dataset.price) || parseInt(a.querySelector('.product-card__price')?.textContent) || 0;
        const priceB = parseInt(b.dataset.price) || parseInt(b.querySelector('.product-card__price')?.textContent) || 0;
        
        if (criteria === 'price-asc') return priceA - priceB;
        if (criteria === 'price-desc') return priceB - priceA;
        return 0;
    });

    productsGrid.innerHTML = '';
    visibleProducts.forEach(p => productsGrid.appendChild(p));
    hiddenProducts.forEach(p => productsGrid.appendChild(p));
}

function clearFilters() {
    const minPrice = document.getElementById('minPrice');
    const maxPrice = document.getElementById('maxPrice');
    const sortBy = document.getElementById('sortBy');
    
    if (minPrice) minPrice.value = '';
    if (maxPrice) maxPrice.value = '';
    if (sortBy) sortBy.value = 'default';
    
    document.querySelectorAll('.product-card').forEach(product => {
        product.style.display = 'block';
    });
    
    sortProducts('default');
    cart.showNotification('Фильтры сброшены', 'info');
}

// ========== ДОБАВЛЕНИЕ В КОРЗИНУ ==========

// Функция для правильного извлечения числа из строки с ценой
function extractPrice(priceText) {
    if (!priceText) return 0;
    // Убираем всё, кроме цифр, и преобразуем в число
    const numericString = String(priceText).replace(/[^\d]/g, '');
    return parseInt(numericString) || 0;
}

function addToCartFromCard(productIdOrElement) {
    // Предотвращаем переход по ссылке и всплытие события
    let event = window.event;
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    let productCard;
    
    // Если передан элемент (кнопка) или событие
    if (typeof productIdOrElement === 'object' && productIdOrElement !== null) {
        // Ищем родительскую карточку
        productCard = productIdOrElement.closest('.product-card');
        if (!productCard) return;
    } 
    // Если передан ID (число или строка)
    else {
        productCard = document.querySelector(`.product-card[data-id="${productIdOrElement}"]`);
        if (!productCard) return;
    }
    
    const priceText = productCard.querySelector('.product-card__price')?.textContent || '0';
    
    // Ищем картинку
    let imageUrl = '';
    const productImage = productCard.querySelector('.product-card__image img');
    if (productImage && productImage.src) {
        imageUrl = productImage.src;
    } else {
        const imageDiv = productCard.querySelector('.product-card__image');
        if (imageDiv && imageDiv.style.backgroundImage) {
            const match = imageDiv.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
            if (match) imageUrl = match[1];
        }
    }
    
    const product = {
        id: productCard.dataset.id,
        name: productCard.querySelector('.product-card__title')?.textContent || 'Товар',
        price: extractPrice(priceText),
        description: productCard.querySelector('.product-card__description')?.textContent || '',
        image: productImage?.alt || '📦',
        imageUrl: imageUrl,
        link: productCard.querySelector('.product-card__link')?.getAttribute('href') || '#'
    };
    
    cart.addItem(product);
}

function addToCart(productId) {
    const quantity = document.getElementById('productQuantity')?.value || 1;
    
    const priceText = document.querySelector('.product__price')?.textContent || '0';
    const productImage = document.querySelector('.product__main-image img');
    
    const product = {
        id: productId,
        name: document.querySelector('.product__title')?.textContent || 'Товар',
        price: extractPrice(priceText),
        description: document.querySelector('.product__description p')?.textContent || '',
        image: productImage?.alt || '📦',
        imageUrl: productImage?.src || '',  // ✅ ДОБАВИТЬ ЭТУ СТРОКУ
        link: window.location.pathname     // ✅ ссылка на текущую страницу
    };
    
    for (let i = 0; i < quantity; i++) cart.addItem(product);
}


// ========== ИЗБРАННОЕ ==========

class Favorites {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('favorites')) || [];
        this.updateFavoritesCount();
    }

    addItem(product) {
        if (!this.items.some(item => item.id === product.id)) {
            this.items.push(product);
            this.saveFavorites();
            this.updateFavoritesCount();
            cart.showNotification('Товар добавлен в избранное', 'success');
            return true;
        }
        return false;
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveFavorites();
        this.updateFavoritesCount();
        cart.showNotification('Товар удален из избранного', 'info');
    }

    toggleItem(product) {
        if (this.items.some(item => item.id === product.id)) {
            this.removeItem(product.id);
            return false;
        } else {
            this.addItem(product);
            return true;
        }
    }

    saveFavorites() {
        localStorage.setItem('favorites', JSON.stringify(this.items));
    }

    updateFavoritesCount() {
        document.querySelectorAll('.favorites__count').forEach(el => {
            el.textContent = this.items.length;
        });
    }
}

const favorites = new Favorites();

function addToFavoritesFromCard(productId) {
    const productCard = document.querySelector(`.product-card[data-id="${productId}"]`);
    if (!productCard) return;
    
    const product = {
        id: productId,
        name: productCard.querySelector('.product-card__title')?.textContent || 'Товар',
        price: parseInt(productCard.querySelector('.product-card__price')?.textContent) || 0,
        description: productCard.querySelector('.product-card__description')?.textContent || '',
        image: productCard.querySelector('.product-card__image')?.textContent || '📦',
        link: productCard.querySelector('.product-card__link')?.getAttribute('href') || '#'
    };
    
    favorites.toggleItem(product);
}

// ========== ОФОРМЛЕНИЕ ЗАКАЗА ==========

function checkout() {
    const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (cartItems.length === 0) {
        cart.showNotification('Корзина пуста', 'warning');
        return;
    }
    
    if (!currentUser) {
        if (confirm('Для оформления заказа необходимо войти в аккаунт. Перейти на страницу входа?')) {
            window.location.href = 'login.html';
        }
        return;
    }
    
    const order = {
        id: 'ORD-' + Date.now(),
        date: new Date().toISOString(),
        dateFormatted: new Date().toLocaleDateString('ru-RU'),
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        items: cartItems,
        total: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'pending'
    };
    
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    localStorage.setItem('cart', JSON.stringify([]));
    cart.items = [];
    cart.updateCartCount();
    
    cart.showNotification('Заказ успешно оформлен!', 'success');
    
    setTimeout(() => {
        window.location.href = 'account.html';
    }, 1500);
}

// ========== ВАЛИДАЦИЯ ФОРМ ==========

function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return true;

    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            showError(input, 'Это поле обязательно для заполнения');
            isValid = false;
        } else if (input.type === 'email' && !validateEmail(input.value)) {
            showError(input, 'Введите корректный email');
            isValid = false;
        } else if (input.type === 'tel' && !validatePhone(input.value)) {
            showError(input, 'Введите корректный номер телефона');
            isValid = false;
        } else {
            clearError(input);
        }
    });

    return isValid;
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
    return /^[\d\s\-+()]{10,}$/.test(phone);
}

function showError(input, message) {
    const formGroup = input.closest('.form__group');
    if (!formGroup) return;

    let error = formGroup.querySelector('.error-message');
    if (!error) {
        error = document.createElement('div');
        error.className = 'error-message';
        formGroup.appendChild(error);
    }
    error.textContent = message;
    error.style.color = 'red';
    error.style.fontSize = '14px';
    error.style.marginTop = '5px';

    input.style.borderColor = 'red';
}

function clearError(input) {
    const formGroup = input.closest('.form__group');
    if (!formGroup) return;

    const error = formGroup.querySelector('.error-message');
    if (error) error.remove();
    input.style.borderColor = '#ddd';
}

// ========== АВТОРИЗАЦИЯ (ЛОГИН/РЕГИСТРАЦИЯ) ==========

class Auth {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('users')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        this.checkRedirect();
        this.initTabs();
        this.initForms();
    }

    checkRedirect() {
        if (this.currentUser && window.location.pathname.includes('login.html')) {
            window.location.href = 'account.html';
        }
    }

    initTabs() {
        const tabs = document.querySelectorAll('.auth-tab');
        if (!tabs.length) return;
        
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const loginForm = document.getElementById('login-form');
                const registerForm = document.getElementById('register-form');
                if (loginForm) loginForm.style.display = tabName === 'login' ? 'block' : 'none';
                if (registerForm) registerForm.style.display = tabName === 'register' ? 'block' : 'none';
            });
        });
    }

    initForms() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const forgotBtn = document.getElementById('forgot-password');
        
        if (loginForm) loginForm.addEventListener('submit', (e) => { e.preventDefault(); this.login(); });
        if (registerForm) registerForm.addEventListener('submit', (e) => { e.preventDefault(); this.register(); });
        if (forgotBtn) forgotBtn.addEventListener('click', (e) => { e.preventDefault(); this.forgotPassword(); });
    }

    validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    validatePhone(phone) {
        return phone.replace(/\D/g, '').length >= 10;
    }

    register() {
        let isValid = true;
        
        const name = document.getElementById('register-name')?.value.trim();
        const email = document.getElementById('register-email')?.value.trim();
        const phone = document.getElementById('register-phone')?.value.trim();
        const password = document.getElementById('register-password')?.value;
        const confirmPassword = document.getElementById('register-confirm-password')?.value;

        document.querySelectorAll('#register-form .error-message').forEach(el => el.textContent = '');
        document.querySelectorAll('#register-form input').forEach(el => el.classList.remove('error'));

        if (!name) {
            this.showError('register-name-error', 'Введите имя и фамилию');
            document.getElementById('register-name')?.classList.add('error');
            isValid = false;
        }

        if (!email) {
            this.showError('register-email-error', 'Введите email');
            document.getElementById('register-email')?.classList.add('error');
            isValid = false;
        } else if (!this.validateEmail(email)) {
            this.showError('register-email-error', 'Введите корректный email');
            document.getElementById('register-email')?.classList.add('error');
            isValid = false;
        } else if (this.users.some(u => u.email === email)) {
            this.showError('register-email-error', 'Пользователь с таким email уже существует');
            document.getElementById('register-email')?.classList.add('error');
            isValid = false;
        }

        if (phone && !this.validatePhone(phone)) {
            this.showError('register-phone-error', 'Введите корректный номер телефона');
            document.getElementById('register-phone')?.classList.add('error');
            isValid = false;
        }

        if (!password) {
            this.showError('register-password-error', 'Введите пароль');
            document.getElementById('register-password')?.classList.add('error');
            isValid = false;
        } else if (password.length < 6) {
            this.showError('register-password-error', 'Пароль должен содержать минимум 6 символов');
            document.getElementById('register-password')?.classList.add('error');
            isValid = false;
        }

        if (password !== confirmPassword) {
            this.showError('register-confirm-error', 'Пароли не совпадают');
            document.getElementById('register-confirm-password')?.classList.add('error');
            isValid = false;
        }

        if (isValid) {
            const newUser = {
                id: Date.now(),
                name: name,
                email: email,
                phone: phone || '',
                password: password,
                createdAt: new Date().toISOString(),
                orders: [],
                favorites: []
            };
            
            this.users.push(newUser);
            localStorage.setItem('users', JSON.stringify(this.users));
            localStorage.setItem('currentUser', JSON.stringify({
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone
            }));
            
            cart.showNotification('Регистрация успешна!');
            setTimeout(() => {
                window.location.href = 'account.html';
            }, 1000);
        }
    }

    login() {
        let isValid = true;
        
        const email = document.getElementById('login-email')?.value.trim();
        const password = document.getElementById('login-password')?.value;

        document.querySelectorAll('#login-form .error-message').forEach(el => el.textContent = '');
        document.querySelectorAll('#login-form input').forEach(el => el.classList.remove('error'));

        if (!email) {
            this.showError('login-email-error', 'Введите email');
            document.getElementById('login-email')?.classList.add('error');
            isValid = false;
        }

        if (!password) {
            this.showError('login-password-error', 'Введите пароль');
            document.getElementById('login-password')?.classList.add('error');
            isValid = false;
        }

        if (isValid) {
            const user = this.users.find(u => u.email === email && u.password === password);
            
            if (user) {
                localStorage.setItem('currentUser', JSON.stringify({
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone
                }));
                
                cart.showNotification('Добро пожаловать, ' + user.name + '!');
                setTimeout(() => {
                    window.location.href = 'account.html';
                }, 1000);
            } else {
                this.showError('login-password-error', 'Неверный email или пароль');
            }
        }
    }

    forgotPassword() {
        const email = prompt('Введите ваш email для восстановления пароля:');
        if (email) {
            const user = this.users.find(u => u.email === email);
            if (user) {
                alert(`Ваш пароль: ${user.password}`);
            } else {
                alert('Пользователь с таким email не найден');
            }
        }
    }

    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) errorElement.textContent = message;
    }
}

// ========== ЛИЧНЫЙ КАБИНЕТ ==========

class Account {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.users = JSON.parse(localStorage.getItem('users')) || [];
        
        this.checkAuth();
        this.loadUserData();
        this.initEvents();
        this.initSections();
        this.loadOrders();
        this.loadFavorites();
    }

    checkAuth() {
        if (!this.currentUser) {
            window.location.href = 'login.html';
        }
    }

    loadUserData() {
        const user = this.users.find(u => u.id === this.currentUser.id);
        
        if (user) {
            const userNameEl = document.getElementById('userName');
            const userEmailEl = document.getElementById('userEmail');
            const profileNameEl = document.getElementById('profile-name');
            const profileEmailEl = document.getElementById('profile-email');
            const profilePhoneEl = document.getElementById('profile-phone');
            const profileDateEl = document.getElementById('profile-date');
            const editNameEl = document.getElementById('edit-name');
            const editPhoneEl = document.getElementById('edit-phone');
            const avatarEl = document.querySelector('.avatar-icon');
            
            if (userNameEl) userNameEl.textContent = user.name;
            if (userEmailEl) userEmailEl.textContent = user.email;
            if (profileNameEl) profileNameEl.textContent = user.name;
            if (profileEmailEl) profileEmailEl.textContent = user.email;
            if (profilePhoneEl) profilePhoneEl.textContent = user.phone || 'Не указан';
            if (profileDateEl) profileDateEl.textContent = new Date(user.createdAt).toLocaleDateString('ru-RU');
            if (editNameEl) editNameEl.value = user.name;
            if (editPhoneEl) editPhoneEl.value = user.phone || '';
            if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
        }
    }

    initEvents() {
        const logoutBtn = document.getElementById('logoutBtn');
        const editProfileBtn = document.getElementById('editProfileBtn');
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        const saveProfileBtn = document.getElementById('saveProfileBtn');
        const changePasswordBtn = document.getElementById('changePasswordBtn');
        const deleteAccountBtn = document.getElementById('deleteAccountBtn');
        
        if (logoutBtn) logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        });

        if (editProfileBtn) editProfileBtn.addEventListener('click', () => {
            const profileView = document.getElementById('profileView');
            const editForm = document.getElementById('editForm');
            if (profileView) profileView.classList.add('hidden');
            if (editForm) editForm.classList.add('active');
        });

        if (cancelEditBtn) cancelEditBtn.addEventListener('click', () => {
            const profileView = document.getElementById('profileView');
            const editForm = document.getElementById('editForm');
            if (profileView) profileView.classList.remove('hidden');
            if (editForm) editForm.classList.remove('active');
            this.loadUserData();
        });

        if (saveProfileBtn) saveProfileBtn.addEventListener('click', () => {
            this.saveProfile();
        });

        if (changePasswordBtn) changePasswordBtn.addEventListener('click', () => {
            this.changePassword();
        });

        if (deleteAccountBtn) deleteAccountBtn.addEventListener('click', () => {
            this.deleteAccount();
        });
    }

    saveProfile() {
        const newName = document.getElementById('edit-name')?.value.trim();
        const newPhone = document.getElementById('edit-phone')?.value.trim();
        
        if (!newName) {
            cart.showNotification('Введите имя', 'warning');
            return;
        }
        
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex].name = newName;
            this.users[userIndex].phone = newPhone;
            localStorage.setItem('users', JSON.stringify(this.users));
            this.currentUser.name = newName;
            this.currentUser.phone = newPhone;
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.loadUserData();
            
            const profileView = document.getElementById('profileView');
            const editForm = document.getElementById('editForm');
            if (profileView) profileView.classList.remove('hidden');
            if (editForm) editForm.classList.remove('active');
            
            cart.showNotification('Профиль обновлен', 'success');
        }
    }

    changePassword() {
        const newPassword = document.getElementById('new-password')?.value;
        const confirmPassword = document.getElementById('confirm-password')?.value;
        
        if (!newPassword) {
            cart.showNotification('Введите новый пароль', 'warning');
            return;
        }
        if (newPassword.length < 6) {
            cart.showNotification('Пароль должен быть не менее 6 символов', 'warning');
            return;
        }
        if (newPassword !== confirmPassword) {
            cart.showNotification('Пароли не совпадают', 'warning');
            return;
        }
        
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex].password = newPassword;
            localStorage.setItem('users', JSON.stringify(this.users));
            
            const newPasswordInput = document.getElementById('new-password');
            const confirmPasswordInput = document.getElementById('confirm-password');
            if (newPasswordInput) newPasswordInput.value = '';
            if (confirmPasswordInput) confirmPasswordInput.value = '';
            
            cart.showNotification('Пароль успешно изменен', 'success');
        }
    }

    deleteAccount() {
        if (confirm('Вы уверены, что хотите удалить аккаунт? Это действие необратимо.')) {
            this.users = this.users.filter(u => u.id !== this.currentUser.id);
            localStorage.setItem('users', JSON.stringify(this.users));
            localStorage.removeItem('currentUser');
            cart.showNotification('Аккаунт удален', 'info');
            setTimeout(() => window.location.href = 'index.html', 1500);
        }
    }

    initSections() {
        const menuItems = document.querySelectorAll('.sidebar-menu a');
        const sections = {
            profile: document.getElementById('profile-section'),
            orders: document.getElementById('orders-section'),
            favorites: document.getElementById('favorites-section'),
            settings: document.getElementById('settings-section')
        };
        
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                menuItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                Object.values(sections).forEach(s => {
                    if (s) s.style.display = 'none';
                });
                if (sections[section]) sections[section].style.display = 'block';
            });
        });
    }

    loadOrders() {
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const ordersContainer = document.getElementById('orders-list');
        
        if (!ordersContainer) return;
        
        if (orders.length === 0) {
            ordersContainer.innerHTML = '<div class="empty-state">У вас пока нет заказов</div>';
            return;
        }
        
        const userOrders = orders.filter(order => order.userId === this.currentUser.id);
        if (userOrders.length === 0) {
            ordersContainer.innerHTML = '<div class="empty-state">У вас пока нет заказов</div>';
            return;
        }
        
        userOrders.sort((a, b) => new Date(b.date) - new Date(a.date));
        ordersContainer.innerHTML = userOrders.map(order => `
            <div class="order-item">
                <div class="order-header">
                    <span class="order-number">${order.id}</span>
                    <span class="order-date">${order.dateFormatted || new Date(order.date).toLocaleDateString('ru-RU')}</span>
                    <span class="order-status status-${order.status}">${this.getStatusText(order.status)}</span>
                </div>
                <div class="order-items">
                    ${order.items.map(item => `
                        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                            <span>${item.name} x ${item.quantity}</span>
                            <span class="order-total">${(item.price * item.quantity).toLocaleString()} ₽</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-header" style="margin-top: 10px;">
                    <span>Итого:</span>
                    <span class="order-total">${order.total.toLocaleString()} ₽</span>
                </div>
            </div>
        `).join('');
    }

    getStatusText(status) {
        const statuses = {
            pending: 'В обработке',
            processing: 'Выполняется',
            completed: 'Завершен',
            cancelled: 'Отменен'
        };
        return statuses[status] || status;
    }

    loadFavorites() {
        const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const favoritesContainer = document.getElementById('favorites-list');
        
        if (!favoritesContainer) return;
        
        if (favorites.length === 0) {
            favoritesContainer.innerHTML = '<div class="empty-state">У вас пока нет избранных товаров</div>';
            return;
        }
        
        favoritesContainer.innerHTML = `
            <div class="products__grid" style="grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));">
                ${favorites.map(product => `
                    <div class="product-card" data-id="${product.id}">
                        <a href="${product.link || '#'}" class="product-card__link">
                            <div class="product-card__image placeholder-image">${product.image || '📦'}</div>
                            <div class="product-card__content">
                                <h3 class="product-card__title">${product.name}</h3>
                                <p class="product-card__description">${product.description || ''}</p>
                                <div class="product-card__price">${(product.price || 0).toLocaleString()} ₽</div>
                            </div>
                        </a>
                        <button class="product-card__button" onclick="cart.addItem({id:${product.id}, name:'${product.name.replace(/'/g, "\\'")}', price:${product.price || 0}, description:'${(product.description || '').replace(/'/g, "\\'")}', image:'${product.image || '📦'}'})">В корзину</button>
                    </div>
                `).join('')}
            </div>
        `;
    }
}

// ========== СЛАЙДЕР ==========

class Slider {
    constructor() {
        this.track = document.getElementById('sliderTrack');
        this.prevBtn = document.getElementById('sliderPrev');
        this.nextBtn = document.getElementById('sliderNext');
        this.dotsContainer = document.getElementById('sliderDots');
        this.slides = document.querySelectorAll('.slider-slide');
        this.currentIndex = 0;
        this.slideCount = this.slides.length;
        this.autoPlayInterval = null;
        
        if (this.track && this.slides.length > 0) this.init();
    }
    
    init() {
        this.createDots();
        this.updateSlider();
        this.startAutoPlay();
        
        if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.prev());
        if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.next());
        if (this.track) {
            this.track.addEventListener('mouseenter', () => this.stopAutoPlay());
            this.track.addEventListener('mouseleave', () => this.startAutoPlay());
        }
    }
    
    createDots() {
        if (!this.dotsContainer) return;
        this.dotsContainer.innerHTML = '';
        for (let i = 0; i < this.slideCount; i++) {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (i === this.currentIndex) dot.classList.add('active');
            dot.addEventListener('click', () => this.goToSlide(i));
            this.dotsContainer.appendChild(dot);
        }
    }
    
    updateSlider() {
        if (!this.track) return;
        this.track.style.transform = `translateX(-${this.currentIndex * 100}%)`;
        
        document.querySelectorAll('.dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === this.currentIndex);
        });
    }
    
    goToSlide(index) {
        this.currentIndex = index;
        this.updateSlider();
    }
    
    next() {
        this.currentIndex = (this.currentIndex + 1) % this.slideCount;
        this.updateSlider();
    }
    
    prev() {
        this.currentIndex = (this.currentIndex - 1 + this.slideCount) % this.slideCount;
        this.updateSlider();
    }
    
    startAutoPlay() {
        if (this.autoPlayInterval) clearInterval(this.autoPlayInterval);
        this.autoPlayInterval = setInterval(() => this.next(), 5000);
    }
    
    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }
}

// ========== ОТЗЫВЫ ==========

class Reviews {
    constructor() {
        this.reviews = [
            { id: 1, author: "Анна Петрова", company: "StartupHub", rating: 5, text: "Заказали разработку мобильного приложения. Сделали всё качественно, тестирование провели, баги поправили. Очень довольны!", date: "2024-01-15", product: "Мобильное приложение" },
            { id: 2, author: "Михаил Соколов", company: "Лавочка", rating: 5, text: "Нужен был полный аудит безопасности серверов. Специалисты нашли уязвимости, всё исправили. Теперь спим спокойно.", date: "2024-02-20", product: "Аудит безопасности" },
            { id: 3, author: "Екатерина Власова", company: "", rating: 4, text: "Отличный сервис для поиска исполнителей. Удобно, что всё в одном месте: и дизайн, и тексты, и программирование.", date: "2024-03-01", product: "Комплекс услуг" },
            { id: 4, author: "Дмитрий Козлов", company: "TechStart", rating: 5, text: "Разработали для нас сайт-визитку за 5 дней. Всё работает отлично, спасибо!", date: "2024-03-15", product: "Сайт-визитка" },
            { id: 5, author: "Ольга Смирнова", company: "BeautyLab", rating: 5, text: "Отличные тексты для соцсетей. Подписчики активно реагируют, продажи выросли.", date: "2024-03-20", product: "SMM продвижение" }
        ];
        this.currentLimit = 3;
        this.loadMoreBtn = document.getElementById('loadMoreReviews');
        this.reviewsContainer = document.getElementById('reviewsContainer');
        
        if (this.reviewsContainer) {
            this.render();
            this.initLoadMore();
        }
    }
    
    render() {
        const displayedReviews = this.reviews.slice(0, this.currentLimit);
        this.reviewsContainer.innerHTML = displayedReviews.map(review => `
            <div class="review__card">
                <div class="review__rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
                <p class="review__text">"${review.text}"</p>
                <div class="review__author">${review.author}${review.company ? ', ' + review.company : ''}</div>
                <div class="review__meta">
                    <span class="review__product">📌 ${review.product}</span>
                    <span class="review__date">📅 ${new Date(review.date).toLocaleDateString('ru-RU')}</span>
                </div>
            </div>
        `).join('');
        
        if (this.loadMoreBtn) {
            this.loadMoreBtn.style.display = this.currentLimit >= this.reviews.length ? 'none' : 'inline-block';
        }
    }
    
    initLoadMore() {
        if (!this.loadMoreBtn) return;
        this.loadMoreBtn.addEventListener('click', () => {
            this.currentLimit += 3;
            this.render();
        });
    }
}

// ========== ОБРАБОТЧИКИ СОБЫТИЙ ==========

document.addEventListener('submit', function(e) {
    if (e.target.id === 'contactForm' || e.target.id === 'orderForm') {
        e.preventDefault();
        if (validateForm(e.target.id)) {
            cart.showNotification('Форма успешно отправлена!', 'success');
            e.target.reset();
        }
    }
});

document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('.cart__items')) cart.updateCartDisplay();
    
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mouseenter', function() { this.style.transform = 'translateY(-5px)'; });
        card.addEventListener('mouseleave', function() { this.style.transform = 'translateY(0)'; });
    });
    
    const filterBtn = document.querySelector('.filter__button:not(.filter__button--clear)');
    if (filterBtn) filterBtn.addEventListener('click', filterProducts);
    
    const sortSelect = document.getElementById('sortBy');
    if (sortSelect) sortSelect.addEventListener('change', () => filterProducts());
    
    document.querySelectorAll('#minPrice, #maxPrice').forEach(input => {
        input.addEventListener('keypress', (e) => { if (e.key === 'Enter') filterProducts(); });
    });
    
    // Инициализация компонентов только если они есть на странице
    if (document.querySelector('.slider-track')) {
        const slider = new Slider();
    }
    if (document.getElementById('reviewsContainer')) {
        const reviews = new Reviews();
    }
    if (document.getElementById('loginForm') || document.getElementById('registerForm')) {
        const auth = new Auth();
    }
    if (document.getElementById('account-page')) {
        const account = new Account();
    }
});