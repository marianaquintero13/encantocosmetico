// Función para probar la conectividad con la API
async function testAPIConnection() {
  try {
    console.log('=== PRUEBA DE CONECTIVIDAD ===');
    // Ruta corregida: desde public/ hacia api/
    const response = await fetch('../api/test.php');
    const text = await response.text();
    console.log('Respuesta de test.php:', text);
    
    try {
      const data = JSON.parse(text);
      console.log('✅ API accesible:', data);
      return true;
    } catch (e) {
      console.error('❌ API devolvió algo que no es JSON:', text.substring(0, 200));
      return false;
    }
  } catch (error) {
    console.error('❌ Error al conectar con API:', error);
    return false;
  }
}

document.getElementById('registerForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirmPassword').value;
  
  console.log('=== INICIANDO REGISTRO ===');
  console.log('Nombre:', name);
  console.log('Email:', email);
  
  if (password !== confirmPassword) {
    alert('Las contraseñas no coinciden');
    return;
  }
  
  if (password.length < 6) {
    alert('La contraseña debe tener al menos 6 caracteres');
    return;
  }
  
  const submitBtn = this.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Creando cuenta...';
  
  const apiWorking = await testAPIConnection();
  if (!apiWorking) {
    alert('⚠️ No se puede conectar con la API. Revisa:\n1. Que XAMPP esté corriendo\n2. Que los archivos estén en la carpeta api/\n3. La consola (F12) para más detalles');
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
    return;
  }
  
  try {
    console.log('=== ENVIANDO PETICIÓN DE REGISTRO ===');
    // Ruta corregida: desde public/ hacia api/
    const url = '../api/register.php';
    console.log('URL:', url);
    
    const payload = {
      name: name,
      email: email,
      password: password,
      confirmPassword: confirmPassword
    };
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    console.log('=== RESPUESTA RECIBIDA ===');
    console.log('Status:', response.status);
    console.log('OK:', response.ok);
    
    const responseText = await response.text();
    console.log('Respuesta (texto):', responseText);
    
    let data;
    try {
      data = JSON.parse(responseText);
      console.log('✅ JSON parseado correctamente:', data);
    } catch (jsonError) {
      console.error('❌ ERROR AL PARSEAR JSON');
      console.error('Respuesta:', responseText.substring(0, 500));
      
      alert('❌ Error: El servidor no devolvió un JSON válido.\nRevisa la consola (F12) para más detalles.');
      
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      return;
    }
    
    if (data.success) {
      console.log('✅ Registro exitoso');
      console.log('Usuario creado:', data.user);
      
      const successMessage = document.getElementById('successMessage');
      if (successMessage) {
        successMessage.style.display = 'block';
      }
      
      // Guardar datos del usuario
      localStorage.setItem('user', JSON.stringify(data.user));
      console.log('Usuario guardado en localStorage');
      
      console.log('Redirigiendo a main.html en 2 segundos...');
      setTimeout(() => {
        window.location.href = 'main.html';
      }, 2000);
      
    } else {
      console.warn('⚠️ Registro fallido:', data.message);
      alert(data.message || 'Error al crear la cuenta');
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
    
  } catch (error) {
    console.error('=== ERROR CRÍTICO ===');
    console.error('Error:', error.message);
    
    alert('❌ Error de conexión.\n\nVerifica:\n1. Que XAMPP esté corriendo\n2. Que los archivos estén en las carpetas correctas\n3. La consola (F12) para más detalles');
    
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
});

// Verificar sesión activa
window.addEventListener('DOMContentLoaded', function() {
  console.log('=== PÁGINA CARGADA ===');
  console.log('URL actual:', window.location.href);
  
  const user = localStorage.getItem('user');
  if (user) {
    console.log('⚠️ Usuario ya tiene sesión activa');
    window.location.href = 'main.html';
  } else {
    console.log('✅ No hay sesión activa');
  }
  
  testAPIConnection();
});