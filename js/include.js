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
            fixAllLinks();  // ← ДОБАВЛЕНО: исправляем все ссылки после загрузки header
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

// ДОБАВЛЕНА НОВАЯ ФУНКЦИЯ: исправление всех ссылок для GitHub Pages
function fixAllLinks() {
    // Определяем глубину вложенности текущей страницы
    const path = window.location.pathname;
    const pathParts = path.split('/').filter(p => p && p !== '');
    
    // Убираем имя репозитория из подсчёта для GitHub Pages
    let depth = pathParts.length;
    
    // Проверяем, находимся ли мы на GitHub Pages
    const isGitHubPages = window.location.hostname.includes('github.io');
    
    if (isGitHubPages && pathParts.length > 0) {
        // На GitHub Pages: первый сегмент — это имя репозитория
        // Глубина считается от корня репозитория
        depth = pathParts.length - 1;
    }
    
    // Создаём префикс для подъёма на нужный уровень
    const prefix = depth > 0 ? '../'.repeat(depth) : '';
    
    // Исправляем все внутренние ссылки, начинающиеся с /
    document.querySelectorAll('a[href^="/"]').forEach(link => {
        const originalHref = link.getAttribute('href');
        // Пропускаем внешние ссылки (http://, https://, //)
        if (originalHref && originalHref.startsWith('/') && !originalHref.startsWith('//') && !originalHref.startsWith('http')) {
            // Убираем слеш и добавляем префикс
            const newHref = prefix + originalHref.slice(1);
            link.setAttribute('href', newHref);
            console.log(`Ссылка исправлена: ${originalHref} → ${newHref}`);
        }
    });
    
    // Также исправляем ссылки на картинки и другие ресурсы, если нужно
    document.querySelectorAll('img[src^="/"]').forEach(img => {
        const originalSrc = img.getAttribute('src');
        if (originalSrc && originalSrc.startsWith('/') && !originalSrc.startsWith('//')) {
            const newSrc = prefix + originalSrc.slice(1);
            img.setAttribute('src', newSrc);
        }
    });
}

// Ждем загрузки DOM, затем подключаем компоненты
document.addEventListener('DOMContentLoaded', async function() {
    await loadComponent('header', 'afterbegin');
    await loadComponent('footer', 'beforeend');
});
