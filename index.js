       const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt'); 
const multer = require('multer');
const path = require('path');
require('dotenv').config(); 

// Guardamos la conexión de la base de datos
const pool = require('./src/db'); 

// 1. Iniciamos la aplicación
const app = express();

// 2. Middlewares (Configuraciones base)
app.use(cors());
app.use(express.json());

// Para que las fotos se puedan ver desde el navegador después
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 3. Configuración para guardar los archivos (Multer)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); 
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// ==========================================
// RUTA DE PRUEBA
// ==========================================
app.get('/', (req, res) => {
    res.json({ mensaje: '¡El backend del SRAC está vivo y funcionando!' });
});

// ==========================================
// RUTAS PARA "MATERIAS"
// ==========================================
app.get('/api/materias', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT * FROM Materias');
        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al obtener las materias' });
    }
});

app.post('/api/materias', async (req, res) => {
    try {
        const { clave_materia, nombre_materia } = req.body;
        const resultado = await pool.query(
            'INSERT INTO Materias (clave_materia, nombre_materia) VALUES ($1, $2) RETURNING *',
            [clave_materia, nombre_materia]
        );
        res.json({ mensaje: '¡Materia guardada con éxito!', materia: resultado.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al guardar la materia' });
    }
});

// ==========================================
// RUTAS PARA "GRUPOS"
// ==========================================
app.get('/api/grupos', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT * FROM Grupos');
        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al obtener los grupos' });
    }
});

app.post('/api/grupos', async (req, res) => {
    try {
        const { nombre_grupo, cuatrimestre } = req.body;
        const resultado = await pool.query(
            'INSERT INTO Grupos (nombre_grupo, cuatrimestre) VALUES ($1, $2) RETURNING *',
            [nombre_grupo, cuatrimestre]
        );
        res.json({ mensaje: '¡Grupo guardado con éxito!', grupo: resultado.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al guardar el grupo' });
    }
});

// ==========================================
// RUTAS PARA "REGISTROS DE CLASE" 
// ==========================================
app.get('/api/registros', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT * FROM Registros_Clase ORDER BY fecha_hora DESC');
        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al obtener los registros' });
    }
});

app.post('/api/registros', async (req, res) => {
    try {
        const { id_usuario, id_materia, id_grupo, tema_clase, descripcion, espacio_fisico } = req.body;
        const fecha_hora = new Date(); 

        const resultado = await pool.query(
            `INSERT INTO Registros_Clase 
            (id_usuario, id_materia, id_grupo, fecha_hora, tema_clase, descripcion, espacio_fisico) 
            VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [id_usuario, id_materia, id_grupo, fecha_hora, tema_clase, descripcion, espacio_fisico]
        );
        res.json({ mensaje: '¡Registro de clase exitoso!', registro: resultado.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al guardar el registro. Verifica que los IDs existan.' });
    }
});

app.get('/api/registros-detalle', async (req, res) => {
    try {
        const { rol, id_usuario } = req.query;
        const params = [];
        let whereClause = '';

        if (rol !== 'admin') {
            if (!id_usuario) {
                return res.status(400).json({ error: 'El id_usuario es obligatorio para consultar registros del docente.' });
            }

            params.push(id_usuario);
            whereClause = 'WHERE rc.id_usuario = $1';
        }

        const resultado = await pool.query(
            `SELECT
                rc.id_registro,
                rc.fecha_hora,
                rc.tema_clase,
                rc.descripcion,
                rc.espacio_fisico,
                rc.estatus_sync,
                u.id_usuario,
                u.nombre_completo,
                u.correo,
                u.rol,
                m.nombre_materia,
                m.clave_materia,
                g.nombre_grupo,
                g.cuatrimestre,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'id_evidencia', e.id_evidencia,
                            'ruta_archivo', e.ruta_archivo,
                            'fecha_subida', e.fecha_subida
                        )
                    ) FILTER (WHERE e.id_evidencia IS NOT NULL),
                    '[]'::json
                ) AS evidencias
            FROM Registros_Clase rc
            INNER JOIN Usuarios u ON u.id_usuario = rc.id_usuario
            INNER JOIN Materias m ON m.id_materia = rc.id_materia
            INNER JOIN Grupos g ON g.id_grupo = rc.id_grupo
            LEFT JOIN Evidencias e ON e.id_registro = rc.id_registro
            ${whereClause}
            GROUP BY
                rc.id_registro,
                rc.fecha_hora,
                rc.tema_clase,
                rc.descripcion,
                rc.espacio_fisico,
                rc.estatus_sync,
                u.id_usuario,
                u.nombre_completo,
                u.correo,
                u.rol,
                m.nombre_materia,
                m.clave_materia,
                g.nombre_grupo,
                g.cuatrimestre
            ORDER BY rc.fecha_hora DESC`,
            params
        );

        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al obtener el detalle de registros.' });
    }
});

// ==========================================
// RUTAS PARA "USUARIOS" Y "LOGIN"
// ==========================================
app.post('/api/usuarios', async (req, res) => {
    try {
        const { nombre_completo, correo, contrasena, rol } = req.body;
        const salt = await bcrypt.genSalt(10);
        const contrasenaEncriptada = await bcrypt.hash(contrasena, salt);
        
        const resultado = await pool.query(
            'INSERT INTO Usuarios (nombre_completo, correo, contrasena, rol) VALUES ($1, $2, $3, $4) RETURNING id_usuario, nombre_completo, correo, rol',
            [nombre_completo, correo, contrasenaEncriptada, rol]
        );
        res.json({ mensaje: '¡Usuario registrado con éxito!', usuario: resultado.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al registrar el usuario. ¿Quizás el correo ya existe?' });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { correo, contrasena } = req.body;
        const resultado = await pool.query('SELECT * FROM Usuarios WHERE correo = $1', [correo]);
        
        if (resultado.rows.length === 0) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
        }
        
        const usuario = resultado.rows[0];
        const contrasenaValida = await bcrypt.compare(contrasena, usuario.contrasena);
        
        if (!contrasenaValida) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
        }
        
        res.json({ 
            mensaje: '¡Login exitoso!', 
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre_completo: usuario.nombre_completo,
                rol: usuario.rol
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al intentar iniciar sesión' });
    }
});

// ==========================================
// RUTAS PARA "EVIDENCIAS" (Subir fotos)
// ==========================================
app.post('/api/evidencias', upload.single('archivo_evidencia'), async (req, res) => {
    try {
        const { id_registro } = req.body; 
        
        if (!req.file) {
            return res.status(400).json({ error: 'No se subió ningún archivo' });
        }

        const ruta_archivo = '/uploads/' + req.file.filename;

        const resultado = await pool.query(
            'INSERT INTO Evidencias (id_registro, ruta_archivo) VALUES ($1, $2) RETURNING *',
            [id_registro, ruta_archivo]
        );

        res.json({ mensaje: '¡Evidencia guardada con éxito!', evidencia: resultado.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al guardar la evidencia' });
    }
});

// ==========================================
// ENCENDIDO DEL SERVIDOR (Siempre debe ir al final)
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor activo y escuchando en el puerto ${PORT}`);
});                                 

