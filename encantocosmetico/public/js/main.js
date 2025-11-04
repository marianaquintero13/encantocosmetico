// Carrusel de categorías
let currentIndex = 0;

function moveCarousel(direction) {
    const carousel = document.getElementById('carousel');
    const cards = carousel.getElementsByClassName('category-card');
    const totalCards = cards.length;
    
    currentIndex += direction;
    
    if (currentIndex < 0) {
        currentIndex = totalCards - 1;
    } else if (currentIndex >= totalCards) {
        currentIndex = 0;
    }
    
    const cardWidth = cards[0].offsetWidth;
    const gap = 32; // 2rem en pixels
    const offset = -(currentIndex * (cardWidth + gap));
    
    carousel.style.transform = `translateX(${offset}px)`;
}

// Función para cerrar sesión
async function logout(event) {
    event.preventDefault();
    
    try {
        // Ruta corregida: desde public/ hacia api/
        const response = await fetch('../api/logout.php', {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Limpiar localStorage
            localStorage.removeItem('user');
            
            // Redirigir a la página principal
            window.location.href = 'main.html';
        }
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        // Igualmente limpiar localStorage y redirigir
        localStorage.removeItem('user');
        window.location.href = 'main.html';
    }
}

// Verificar si hay usuario autenticado al cargar la página
window.addEventListener('DOMContentLoaded', function() {
    const user = localStorage.getItem('user');
    
    if (user) {
        // Usuario autenticado
        console.log('✅ Usuario autenticado');
        
        // Mostrar enlaces de navegación para usuarios autenticados
        const authRequiredLinks = document.querySelectorAll('.auth-required');
        authRequiredLinks.forEach(link => {
            link.style.display = '';
        });
        
        // Ocultar botones de login y registro
        const noAuthElements = document.querySelectorAll('.no-auth');
        noAuthElements.forEach(element => {
            element.style.display = 'none';
        });
        
    } else {
        // Usuario NO autenticado
        console.log('⚠️ Usuario NO autenticado');
        
        // Ocultar enlaces solo para usuarios autenticados
        const authRequiredLinks = document.querySelectorAll('.auth-required');
        authRequiredLinks.forEach(link => {
            link.style.display = 'none';
        });
        
        // Mostrar botones de login y registro
        const noAuthElements = document.querySelectorAll('.no-auth');
        noAuthElements.forEach(element => {
            element.style.display = '';
        });
    }
});