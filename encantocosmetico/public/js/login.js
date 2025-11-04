document.getElementById('loginForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  console.log('=== INICIANDO LOGIN ===');
  
  const submitBtn = this.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Iniciando sesión...';
  
  try {
    // Ruta corregida: desde public/ hacia api/
    const response = await fetch('../api/login.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email,
        password: password
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Login exitoso');
      
      // Guardar datos del usuario
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Mostrar mensaje de éxito
      const successMessage = document.getElementById('successMessage');
      if (successMessage) {
        successMessage.style.display = 'block';
      }
      
      // Redirigir a main.html
      setTimeout(() => {
        window.location.href = 'main.html';
      }, 1500);
      
    } else {
      console.warn('⚠️ Login fallido:', data.message);
      alert(data.message || 'Error al iniciar sesión');
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
    alert('Error de conexión. Verifica que XAMPP esté corriendo.');
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
});