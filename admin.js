// public/admin.js

document.addEventListener('DOMContentLoaded', async () => {
    const userRole = sessionStorage.getItem('userRole');
    if (userRole !== 'administrador') {
        alert('Acceso denegado. Por favor, inicia sesión como Administrador.');
        window.location.href = 'login.html';
        return;
    }

    const adminNameElement = document.getElementById('adminName');
    if (adminNameElement) {
        // En una app real, buscarías el nombre del admin por su userId
        adminNameElement.textContent = `Hola, Admin (ID: ${sessionStorage.getItem('userId')})`; 
    }

    // Botón de cerrar sesión
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear(); // Limpiar sesión
            window.location.href = 'login.html';
        });
    }

    // --- Lógica para obtener y renderizar usuarios ---
    async function renderUsers(filterText = '') {
        const tableBody = document.getElementById('userTableBody');
        tableBody.innerHTML = '<tr><td colspan="5">Cargando usuarios...</td></tr>'; // Mensaje de carga

        try {
            const response = await fetch('/api/admin/users');
            const data = await response.json();

            if (data.success) {
                const users = data.users;
                const normalizedFilter = removeAccents(filterText).toLowerCase();

                const filteredUsers = users.filter(user => {
                    const normalizedName = removeAccents(user.nombre).toLowerCase();
                    return user.dni.includes(filterText) || normalizedName.includes(normalizedFilter);
                });

                // Actualizar tarjetas de resumen
                document.getElementById('totalUsersCount').textContent = users.length;
                document.getElementById('studentCount').textContent = users.filter(u => u.rol === 'estudiante').length;
                document.getElementById('alumnadoCount').textContent = users.filter(u => u.rol === 'alumnado').length;

                tableBody.innerHTML = ''; // Limpiar antes de renderizar
                if (filteredUsers.length > 0) {
                    filteredUsers.forEach(user => {
                        const row = tableBody.insertRow();
                        row.insertCell().textContent = user.dni;
                        row.insertCell().textContent = `${user.nombre} ${user.apellido}`;
                        row.insertCell().textContent = user.curso || '-'; // Mostrar '-' si no tiene curso
                        row.insertCell().textContent = user.rol;
                        
                        const actionCell = row.insertCell();
                        actionCell.innerHTML = `
                            <button class="action-btn edit-btn" data-id="${user.id}">Editar</button>
                            <button class="action-btn delete-btn" data-id="${user.id}">Eliminar</button>
                        `;
                    });
                } else {
                    tableBody.innerHTML = '<tr><td colspan="5">No se encontraron usuarios.</td></tr>';
                }
            } else {
                alert(data.message);
                tableBody.innerHTML = '<tr><td colspan="5">Error al cargar usuarios.</td></tr>';
            }
        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            tableBody.innerHTML = '<tr><td colspan="5">Error de conexión al servidor.</td></tr>';
        }
    }

    // Función de utilidad para eliminar acentos (se mantiene la del frontend)
    function removeAccents(str) {
        return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    // --- Manejo de eventos ---
    renderUsers(''); // Cargar usuarios al inicio

    // Búsqueda
    document.getElementById('userSearchInput').addEventListener('input', (e) => {
        renderUsers(e.target.value);
    });

    // Delegación de eventos para botones de acción (Editar y Eliminar)
    document.getElementById('userTableBody').addEventListener('click', async (e) => {
        const target = e.target;
        const id = target.dataset.id; // ID del usuario afectado
        
        if (!id) return; // Asegurarse de que el clic fue en un botón con ID

        if (target.classList.contains('delete-btn')) {
            if (confirm(`¿Seguro que quieres eliminar al usuario con ID ${id}?`)) {
                try {
                    const response = await fetch(`/api/admin/users/${id}`, {
                        method: 'DELETE',
                    });
                    const data = await response.json();
                    if (data.success) {
                        alert(data.message);
                        renderUsers(document.getElementById('userSearchInput').value); // Recargar tabla
                    } else {
                        alert(data.message);
                    }
                } catch (error) {
                    console.error('Error al eliminar usuario:', error);
                    alert('Error de conexión al servidor al eliminar usuario.');
                }
            }
        } else if (target.classList.contains('edit-btn')) {
            // SIMULACIÓN DE EDICIÓN: En un proyecto real, esto abriría un modal o una página de edición
            const currentUsers = await (await fetch('/api/admin/users')).json(); // Obtener lista actual para encontrar el usuario
            const userToEdit = currentUsers.users.find(u => u.id == id);
            
            if (userToEdit) {
                const newDni = prompt(`Editar DNI (actual: ${userToEdit.dni}):`, userToEdit.dni);
                const newNombre = prompt(`Editar Nombre (actual: ${userToEdit.nombre}):`, userToEdit.nombre);
                const newApellido = prompt(`Editar Apellido (actual: ${userToEdit.apellido}):`, userToEdit.apellido);
                const newRol = prompt(`Editar Rol (actual: ${userToEdit.rol} - estudiante, alumnado, administrador):`, userToEdit.rol);
                const newCurso = prompt(`Editar Curso/Departamento (actual: ${userToEdit.curso || '-'}):`, userToEdit.curso || '');
                const newEmail = prompt(`Editar Email (actual: ${userToEdit.email}):`, userToEdit.email);

                if (newDni && newNombre && newApellido && newRol && newEmail) {
                    try {
                        const response = await fetch(`/api/admin/users/${id}`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                                dni: newDni,
                                nombre: newNombre,
                                apellido: newApellido,
                                rol: newRol,
                                curso: newCurso,
                                email: newEmail,
                            }),
                        });
                        const data = await response.json();
                        if (data.success) {
                            alert(data.message);
                            renderUsers(document.getElementById('userSearchInput').value); // Recargar tabla
                        } else {
                            alert(data.message);
                        }
                    } catch (error) {
                        console.error('Error al editar usuario:', error);
                        alert('Error de conexión al servidor al editar usuario.');
                    }
                } else {
                    alert('Edición cancelada o campos obligatorios vacíos.');
                }
            }
        }
    });
});