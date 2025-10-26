// Declaración de Módulos
const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2'); // Módulo Mysql2
const path = require('path');

const app = express();
const port = 3000; // Puerto donde correrá el servidor

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Configuración para servir archivos estáticos (HTML, CSS, JS) desde la carpeta 'public'
app.use(express.static(path.join(__dirname, 'public'))); 

// -----------------------------------------------------
// CONFIGURACIÓN Y CONEXIÓN A LA BASE DE DATOS (MYSQL)
// Asegúrate de que MySQL esté corriendo (XAMPP/WAMP)
// -----------------------------------------------------
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '', // Contraseña por defecto (vacía o 'root' si no la cambiaste)
    database: 'boletin_digital',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// Verificar la conexión a la base de datos
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Error al conectar a la base de datos MySQL:', err.message);
        console.error('Asegúrate de que MySQL esté activo en XAMPP.');
        return;
    }
    console.log('Conexión a MySQL exitosa como ID:', connection.threadId);
    connection.release();
});

// -----------------------------------------------------
// DESARROLLO DE RUTAS PRINCIPALES
// -----------------------------------------------------

// Ruta Raíz: Redirige a la página principal del diseño institucional
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'principal.html'));
});

// -----------------------------------------------------
// RUTA 1: LOGIN (POST) - Acceso a la aplicación
// -----------------------------------------------------
app.post('/api/login', (req, res) => {
    const { dni, password } = req.body;
    
    // Consulta SQL para buscar usuario y obtener su rol y ID
    const sql = 'SELECT id, rol, nombre, apellido FROM usuarios WHERE dni = ? AND password = ?'; 
    
    pool.query(sql, [dni, password], (err, results) => {
        if (err) {
            console.error('Error en la consulta de login:', err);
            return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
        
        if (results.length > 0) {
            const user = results[0];
            // Login exitoso. Devolver datos para la sesión en el frontend.
            res.json({ success: true, role: user.rol, userId: user.id, userName: `${user.nombre} ${user.apellido}` });
        } else {
            res.json({ success: false, message: 'DNI o contraseña incorrectos.' });
        }
    });
});

// -----------------------------------------------------
// RUTA 2: REGISTRO (POST) - Inserta un nuevo estudiante
// -----------------------------------------------------
app.post('/api/register', (req, res) => {
    const { nombre, apellido, dni, curso, email, password } = req.body;
    const rol = 'estudiante'; // Rol fijo para registro público
    
    // Consulta SQL para insertar el nuevo estudiante
    const sql = 'INSERT INTO usuarios (dni, nombre, apellido, email, password, rol, curso) VALUES (?, ?, ?, ?, ?, ?, ?)';
    
    pool.query(sql, [dni, nombre, apellido, email, password, rol, curso], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ success: false, message: 'El DNI o el Email ya se encuentran registrados.' });
            }
            console.error('Error en el registro:', err);
            return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
        
        res.json({ success: true, message: 'Registro completado. Ahora puedes iniciar sesión.' });
    });
});

// -----------------------------------------------------
// RUTA 3: OBTENER TODOS LOS USUARIOS (ADMIN)
// -----------------------------------------------------
app.get('/api/admin/users', (req, res) => {
    const sql = 'SELECT id, dni, nombre, apellido, rol, curso, email FROM usuarios';
    
    pool.query(sql, (err, results) => {
        if (err) {
            console.error('Error al obtener usuarios:', err);
            return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
        res.json({ success: true, users: results });
    });
});

// -----------------------------------------------------
// RUTA 4: EDITAR UN USUARIO (ADMIN)
// -----------------------------------------------------
app.put('/api/admin/users/:id', (req, res) => {
    const { id } = req.params;
    const { dni, nombre, apellido, rol, curso, email } = req.body;
    
    const sql = 'UPDATE usuarios SET dni = ?, nombre = ?, apellido = ?, rol = ?, curso = ?, email = ? WHERE id = ?';
    
    pool.query(sql, [dni, nombre, apellido, rol, curso, email, id], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ success: false, message: 'El DNI o Email ya está en uso por otro usuario.' });
            }
            console.error('Error al editar usuario:', err);
            return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
        
        if (results.affectedRows > 0) {
            res.json({ success: true, message: 'Usuario actualizado correctamente.' });
        } else {
            res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        }
    });
});

// -----------------------------------------------------
// RUTA 5: ELIMINAR UN USUARIO (ADMIN)
// -----------------------------------------------------
app.delete('/api/admin/users/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM usuarios WHERE id = ?';
    
    pool.query(sql, [id], (err, results) => {
        if (err) {
            console.error('Error al eliminar usuario:', err);
            return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
        
        if (results.affectedRows > 0) {
            res.json({ success: true, message: 'Usuario eliminado correctamente.' });
        } else {
            res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        }
    });
});

// -----------------------------------------------------
// RUTA 6: OBTENER NOTAS DEL ESTUDIANTE (ESTUDIANTE)
// -----------------------------------------------------
app.get('/api/student/:userId/grades', (req, res) => {
    const { userId } = req.params;
    
    // Consulta para obtener todas las notas de un estudiante
    const sql = `
        SELECT 
            m.nombre AS materia,
            n.cuatrimestre,
            n.nota_parcial_1,
            n.nota_parcial_2,
            n.nota_cuatrimestre
        FROM notas n
        JOIN materias m ON n.materia_id = m.id
        WHERE n.estudiante_id = ?
        ORDER BY m.nombre, n.cuatrimestre;
    `;
    
    pool.query(sql, [userId], (err, results) => {
        if (err) {
            console.error('Error al obtener notas del estudiante:', err);
            return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
        res.json({ success: true, grades: results });
    });
});

// -----------------------------------------------------
// RUTA 7: CARGAR/ACTUALIZAR NOTAS (ALUMNADO/PROFESOR)
// -----------------------------------------------------
app.post('/api/alumnado/grades', (req, res) => {
    const { estudianteId, materiaId, cuatrimestre, notaParcial1, notaParcial2, notaCuatrimestre } = req.body;
    
    // Consulta SQL para insertar o actualizar notas
    // La clave UNIQUE(estudiante_id, materia_id, cuatrimestre) en la BD maneja la duplicidad.
    const sql = `
        INSERT INTO notas (estudiante_id, materia_id, cuatrimestre, nota_parcial_1, nota_parcial_2, nota_cuatrimestre)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            nota_parcial_1 = VALUES(nota_parcial_1),
            nota_parcial_2 = VALUES(nota_parcial_2),
            nota_cuatrimestre = VALUES(nota_cuatrimestre);
    `;
    
    pool.query(sql, [estudianteId, materiaId, cuatrimestre, notaParcial1, notaParcial2, notaCuatrimestre], (err, results) => {
        if (err) {
            console.error('Error al cargar/actualizar notas:', err);
            return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
        res.json({ success: true, message: 'Notas actualizadas correctamente.' });
    });
});


// Iniciar el servidor
app.listen(port, () => {
    console.log(`Servidor de Programación IV corriendo en http://localhost:${port}`);
});