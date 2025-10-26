// public/login.js

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const dni = document.getElementById('dni').value.trim();
            const password = document.getElementById('password').value;

            try {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ dni, password }),
                });

                const data = await response.json();

                if (data.success) {
                    alert(`Bienvenido. Accediendo como ${data.role}.`);
                    // Almacenar el rol y el ID del usuario en sessionStorage para usar en otras páginas
                    sessionStorage.setItem('userRole', data.role);
                    sessionStorage.setItem('userId', data.userId); 

                    // Redirigir según el rol
                    switch (data.role) {
                        case 'estudiante':
                            window.location.href = 'estudiante.html';
                            break;
                        case 'alumnado':
                            window.location.href = 'alumnado.html';
                            break;
                        case 'administrador':
                            window.location.href = 'admin.html';
                            break;
                        default:
                            alert('Rol de usuario no reconocido.');
                            break;
                    }
                } else {
                    alert(data.message); // Mostrar mensaje de error del backend
                }
            } catch (error) {
                console.error('Error al iniciar sesión:', error);
                alert('Ocurrió un error al intentar iniciar sesión. Inténtalo de nuevo más tarde.');
            }
        });
    }
});