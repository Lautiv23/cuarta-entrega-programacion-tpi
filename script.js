// public/script.js (Para estudiante.html)

document.addEventListener('DOMContentLoaded', async () => {
    const userId = sessionStorage.getItem('userId');
    const userRole = sessionStorage.getItem('userRole');

    if (!userId || userRole !== 'estudiante') {
        alert('Acceso denegado. Por favor, inicia sesión como estudiante.');
        window.location.href = 'login.html';
        return;
    }

    const studentNameElement = document.getElementById('studentName');
    if (studentNameElement) {
        // En una app real, buscarías el nombre del estudiante por su userId
        // Por ahora, mostraremos un placeholder o lo obtendremos del login si se guarda.
        studentNameElement.textContent = `Estudiante (ID: ${userId})`; 
    }

    // Botón de cerrar sesión
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear(); // Limpiar sesión
            window.location.href = 'login.html';
        });
    }

    const gradesTableBody = document.getElementById('gradesTableBody');
    if (gradesTableBody) {
        try {
            const response = await fetch(`/api/student/${userId}/grades`);
            const data = await response.json();

            if (data.success) {
                if (data.grades.length > 0) {
                    data.grades.forEach(grade => {
                        // --- INICIO DE LA CORRECCIÓN ---
                        // Convertir los campos a flotantes antes de usar toFixed()
                        const parcial1 = parseFloat(grade.nota_parcial_1);
                        const parcial2 = parseFloat(grade.nota_parcial_2);
                        const cuatrimestreFinal = parseFloat(grade.nota_cuatrimestre);
                        // --- FIN DE LA CORRECCIÓN ---

                        const row = gradesTableBody.insertRow();
                        row.insertCell().textContent = grade.materia;
                        row.insertCell().textContent = grade.cuatrimestre === 'q1' ? '1er Cuatrimestre' : '2do Cuatrimestre';
                        
                        // Usar las variables convertidas y verificar si no son NaN
                        row.insertCell().textContent = !isNaN(parcial1) ? parcial1.toFixed(2) : '-';
                        row.insertCell().textContent = !isNaN(parcial2) ? parcial2.toFixed(2) : '-';
                        row.insertCell().textContent = !isNaN(cuatrimestreFinal) ? cuatrimestreFinal.toFixed(2) : '-';
                    });
                } else {
                    gradesTableBody.innerHTML = '<tr><td colspan="5">No hay notas registradas para este estudiante.</td></tr>';
                }
            } else {
                alert(data.message);
                gradesTableBody.innerHTML = '<tr><td colspan="5">Error al cargar las notas.</td></tr>';
            }
        } catch (error) {
            console.error('Error al cargar notas:', error);
            gradesTableBody.innerHTML = '<tr><td colspan="5">Error de conexión al servidor.</td></tr>';
        }
    }
});