// Функция загрузки компонентов
async function loadComponent(componentName, targetPosition) {
    try {
        let pathPrefix = '';
        const currentPath = window.location.pathname;
        const cleanPath = currentPath.split('?')[0].split('#')[0];
        
        // Получаем путь относительно корня
        const pathParts = cleanPath.split('/').filter(p => p && p !== '');
        
        // Если есть папки (например visual/logo.html)
        if (pathParts.length > 1) {
            // Убираем последний элемент (имя файла), остаются папки
            const folderDepth = pathParts.length - 1;
            pathPrefix = '../'.repeat(folderDepth);
        }
        
        console.log(`Загрузка: ${pathPrefix}${componentName}.html`);
        
        const response = await fetch(`${pathPrefix}${componentName}.html`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: не найден ${pathPrefix}${componentName}.html`);
        }
        
        const html = await response.text();
        
        if (targetPosition === 'afterbegin') {
            document.body.insertAdjacentHTML('afterbegin', html);
        } else if (targetPosition === 'beforeend') {
            document.body.insertAdjacentHTML('beforeend', html);
        }
        
        if (componentName === 'header') {
            highlightActiveNav();
            updateCartCount();
            updateAuthLink();
        }
        
        return true;
    } catch (error) {
        console.error(`Ошибка загрузки ${componentName}:`, error);
        return false;
    }
}

// Подсветка активного пункта меню
function highlightActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav__link').forEach(link => {
        const href = link.getAttribute('href');
        // Убираем слеш в начале для сравнения
        const cleanHref = href.replace(/^\//, '');
        if (cleanHref === currentPage || href === currentPage) {
            link.classList.add('nav__link--active');
        }
    });
}

// Обновление счетчика корзины
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countElements = document.querySelectorAll('.cart__count');
    countElements.forEach(element => {
        element.textContent = totalCount;
    });
}

// Обновление ссылки на вход/личный кабинет
function updateAuthLink() {
    const authLink = document.getElementById('authLink');
    if (!authLink) return;
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        const firstName = currentUser.name.split(' ')[0];
        authLink.textContent = '👤 ' + firstName;
        authLink.href = '/account.html';
    } else {
        authLink.textContent = 'Войти';
        authLink.href = '/login.html';
    }
}

// Ждем загрузки DOM, затем подключаем компоненты
document.addEventListener('DOMContentLoaded', async function() {
    await loadComponent('header', 'afterbegin');
    await loadComponent('footer', 'beforeend');
});
