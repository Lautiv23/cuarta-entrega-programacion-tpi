// public/alumnado.js

document.addEventListener('DOMContentLoaded', async () => {
    const userRole = sessionStorage.getItem('userRole');
    if (userRole !== 'alumnado') {
        alert('Acceso denegado. Por favor, inicia sesión como Alumnado.');
        window.location.href = 'login.html';
        return;
    }

    // Botón de cerrar sesión
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear(); // Limpiar sesión
            window.location.href = 'login.html';
        });
    }

    // --- Lógica para cargar/actualizar notas ---
    const gradeForm = document.getElementById('gradeForm');
    if (gradeForm) {
        gradeForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const estudianteId = document.getElementById('studentSelect').value;
            const materiaId = document.getElementById('subjectSelect').value;
            const cuatrimestre = document.getElementById('quarterSelect').value;
            const notaParcial1 = document.getElementById('partial1').value;
            const notaParcial2 = document.getElementById('partial2').value;
            const notaCuatrimestre = document.getElementById('finalQuarter').value;

            if (!estudianteId || !materiaId || !cuatrimestre) {
                alert('Por favor, selecciona un estudiante, materia y cuatrimestre.');
                return;
            }

            try {
                const response = await fetch('/api/alumnado/grades', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        estudianteId,
                        materiaId,
                        cuatrimestre,
                        notaParcial1: notaParcial1 || null, // Envía null si está vacío
                        notaParcial2: notaParcial2 || null,
                        notaCuatrimestre: notaCuatrimestre || null,
                    }),
                });

                const data = await response.json();

                if (data.success) {
                    alert(data.message);
                    gradeForm.reset(); // Limpiar formulario
                    loadGradesTable(); // Recargar la tabla de notas
                } else {
                    alert(data.message);
                }
            } catch (error) {
                console.error('Error al cargar/actualizar notas:', error);
                alert('Error de conexión al servidor al intentar guardar las notas.');
            }
        });
    }

    // --- Lógica para poblar selectores (simulada por ahora, idealmente vendría del backend) ---
    // (Estas funciones necesitarían rutas en el backend para ser dinámicas)
    async function populateSelects() {
        const studentSelect = document.getElementById('studentSelect');
        const subjectSelect = document.getElementById('subjectSelect');

        // SIMULACIÓN: En una aplicación real, estas opciones vendrían de rutas GET del backend
        const simulatedStudents = [
            { id: 5, nombre: 'Lautaro Pérez' }, // ID 5 es Lautaro del seed de la BD
            { id: 6, nombre: 'Sofía Martínez' },
            { id: 7, nombre: 'Carlos Rodríguez' },
            { id: 8, nombre: 'Laura Fernández' }
        ];
        const simulatedSubjects = [
            { id: 1, nombre: 'Matemáticas' },
            { id: 2, nombre: 'Historia' },
            { id: 3, nombre: 'Literatura' },
            { id: 4, nombre: 'Física' },
            { id: 5, nombre: 'Química' }
        ];

        simulatedStudents.forEach(student => {
            const opt = document.createElement('option');
            opt.value = student.id;
            opt.textContent = student.nombre;
            studentSelect.appendChild(opt);
        });

        simulatedSubjects.forEach(subject => {
            const opt = document.createElement('option');
            opt.value = subject.id;
            opt.textContent = subject.nombre;
            subjectSelect.appendChild(opt);
        });
    }
    populateSelects();


    // --- Lógica para mostrar tabla de notas existentes (similar al estudiante, pero para todos) ---
    // Esta tabla idealmente mostraría las notas de los estudiantes del profesor logueado
    // Por simplicidad, aquí cargaría TODAS las notas, o se podría filtrar
    async function loadGradesTable() {
        const currentGradesBody = document.getElementById('currentGradesBody');
        if (!currentGradesBody) return;
        currentGradesBody.innerHTML = '<tr><td colspan="7">Cargando notas...</td></tr>';

        try {
            // NOTA: Esta ruta debería ser diferente, tal vez /api/alumnado/mygrades o /api/alumnado/studentsgrades
            // Por ahora, usaré una simulación o una ruta general si la creamos en server.js
            // Para simplificar, obtenemos todas las notas de todos los estudiantes (requeriría una nueva ruta en server.js)
            // Por ahora, usaremos una simulación o haríamos un GET a /api/admin/users y luego GET a /api/student/{id}/grades
            
            // Para mantenerlo funcional con las rutas existentes, esto es más complejo.
            // Una opción simple es que el Alumnado solo ve las notas cuando las carga.
            // Para una tabla de "todas las notas", necesitaríamos una nueva ruta GET en server.js
            currentGradesBody.innerHTML = '<tr><td colspan="7">Para ver todas las notas, necesitaríamos una ruta GET específica en el backend.</td></tr>';
            
            // Si quieres que muestre las notas de Lautaro (id 5) como ejemplo:
            // const response = await fetch(`/api/student/5/grades`); // Simula ver las notas de un estudiante
            // const data = await response.json();
            // ... (procesar data.grades como en script.js)
            // currentGradesBody.innerHTML = ''; // Limpiar para mostrar datos reales
            // ...

        } catch (error) {
            console.error('Error al cargar la tabla de notas:', error);
            currentGradesBody.innerHTML = '<tr><td colspan="7">Error al cargar la tabla de notas.</td></tr>';
        }
    }
    loadGradesTable();
});