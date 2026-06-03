// ============ CONFIGURACIÓN ============
const API_URL = 'http://localhost:8000/api/v1';
let TOKEN = localStorage.getItem('token') || '';
let USUARIO_ACTUAL = null;

function headers() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`
    };
}

// ============ LOGIN ============
async function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');
    
    if (!email || !password) { errorDiv.textContent = '⚠️ Completa todos los campos'; return; }
    
    try {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);
        
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });
        
        if (response.ok) {
            const data = await response.json();
            TOKEN = data.access_token;
            USUARIO_ACTUAL = data;
            localStorage.setItem('token', TOKEN);
            
            document.getElementById('login-screen').style.display = 'none';
            document.getElementById('app-screen').style.display = 'flex';
            document.getElementById('user-info').textContent = `${data.usuario} (${data.rol})`;
            
            configurarMenu(data.rol);
            mostrarSeccion('dashboard');
        } else {
            const error = await response.json();
            errorDiv.textContent = '❌ ' + error.detail;
        }
    } catch (error) {
        errorDiv.textContent = '❌ Error de conexión';
    }
}

function logout() {
    TOKEN = '';
    USUARIO_ACTUAL = null;
    localStorage.removeItem('token');
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('app-screen').style.display = 'none';
}

// Verificar sesión
if (TOKEN) {
    fetch(`${API_URL}/auth/me`, { headers: headers() })
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(data => {
            USUARIO_ACTUAL = data;
            document.getElementById('login-screen').style.display = 'none';
            document.getElementById('app-screen').style.display = 'flex';
            document.getElementById('user-info').textContent = `${data.nombre} (${data.rol})`;
            configurarMenu(data.rol);
            mostrarSeccion('dashboard');
        })
        .catch(() => logout());
}

// ============ MENÚ POR ROL ============
function configurarMenu(rol) {
    document.getElementById('btn-usuarios').style.display = 'none';
    document.getElementById('btn-estudiantes').style.display = 'block';
    document.getElementById('btn-materias').style.display = 'block';
    document.getElementById('btn-inscripciones').style.display = 'block';
    document.getElementById('btn-notas').style.display = 'block';
    
    if (rol === 'admin') {
        document.getElementById('btn-usuarios').style.display = 'block';
    }
    if (rol === 'estudiante') {
        document.getElementById('btn-estudiantes').style.display = 'none';
        document.getElementById('btn-materias').style.display = 'none';
    }
}

function mostrarSeccion(seccion) {
    document.querySelectorAll('.seccion').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    
    const s = document.getElementById(`seccion-${seccion}`);
    const m = document.getElementById(`btn-${seccion}`);
    if (s) s.classList.add('active');
    if (m) m.classList.add('active');
    
    if (seccion === 'dashboard') cargarDashboard();
    if (seccion === 'estudiantes') cargarEstudiantes();
    if (seccion === 'materias') cargarMaterias();
    if (seccion === 'inscripciones') cargarSelectsInscripciones();
    if (seccion === 'notas') cargarSelectsNotas();
    if (seccion === 'usuarios') cargarUsuarios();
}

// ============ DASHBOARD ============
async function cargarDashboard() {
    try {
        const [usersRes, subjectsRes] = await Promise.all([
            fetch(`${API_URL}/users/`, { headers: headers() }).then(r => r.json()).catch(() => []),
            fetch(`${API_URL}/subjects/`, { headers: headers() }).then(r => r.json()).catch(() => [])
        ]);
        
        const users = Array.isArray(usersRes) ? usersRes : [];
        const subjects = Array.isArray(subjectsRes) ? subjectsRes : [];
        
        document.getElementById('stats-grid').innerHTML = `
            <div class="stat-card"><div class="stat-icon">👥</div><div class="stat-info"><h3>${users.length}</h3><p>Usuarios</p></div></div>
            <div class="stat-card"><div class="stat-icon">📚</div><div class="stat-info"><h3>${subjects.length}</h3><p>Materias</p></div></div>
        `;
    } catch (error) {
        console.error('Error dashboard:', error);
    }
}

// ============ ESTUDIANTES ============
async function cargarEstudiantes() {
    try {
        const response = await fetch(`${API_URL}/users/`, { headers: headers() });
        const users = await response.json();
        const estudiantes = users.filter(u => u.rol === 'estudiante');
        
        const div = document.getElementById('lista-estudiantes');
        if (!estudiantes.length) {
            div.innerHTML = '<p class="sin-datos">No hay estudiantes</p>';
        } else {
            div.innerHTML = estudiantes.map(e => `
                <div class="item-card">
                    <div class="item-info">
                        <h4>👨‍🎓 ${e.nombre} ${e.apellido || ''}</h4>
                        <p>${e.email}</p>
                        <span class="${e.activo ? 'estado-aprobado' : 'estado-riesgo'}">${e.activo ? 'Activo' : 'Inactivo'}</span>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function crearEstudiante() {
    const nombre = document.getElementById('est-nombre').value.trim();
    const apellido = document.getElementById('est-apellido').value.trim();
    const email = document.getElementById('est-email').value.trim();
    const password = document.getElementById('est-password').value || 'est123';
    
    if (!nombre || !email) return alert('⚠️ Nombre y email son obligatorios');
    
    try {
        const params = new URLSearchParams({ nombre, email, password, rol_nombre: 'ESTUDIANTE' });
        const response = await fetch(`${API_URL}/auth/registro?${params}`, { method: 'POST', headers: headers() });
        
        if (response.ok) {
            alert('✅ Estudiante creado');
            document.getElementById('est-nombre').value = '';
            document.getElementById('est-apellido').value = '';
            document.getElementById('est-email').value = '';
            cargarEstudiantes();
        } else {
            const error = await response.json();
            alert('❌ ' + error.detail);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ============ MATERIAS ============
async function cargarMaterias() {
    try {
        const response = await fetch(`${API_URL}/subjects/`, { headers: headers() });
        const materias = await response.json();
        
        const div = document.getElementById('lista-materias');
        if (!materias.length) {
            div.innerHTML = '<p class="sin-datos">No hay materias</p>';
        } else {
            div.innerHTML = materias.map(m => `
                <div class="item-card">
                    <div class="item-info">
                        <h4>📚 ${m.nombre} (${m.codigo})</h4>
                        <p>Créditos: ${m.creditos} | Prof: ${m.profesor || 'N/A'} | Cupo: ${m.cupo_maximo}</p>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function crearMateria() {
    const codigo = document.getElementById('mat-codigo').value.trim();
    const nombre = document.getElementById('mat-nombre').value.trim();
    const creditos = document.getElementById('mat-creditos').value;
    const profesor = document.getElementById('mat-profesor').value.trim();
    const cupo_maximo = document.getElementById('mat-cupo').value;
    
    if (!codigo || !nombre) return alert('⚠️ Código y nombre obligatorios');
    
    try {
        const params = new URLSearchParams({ codigo, nombre, creditos, profesor, cupo_maximo });
        const response = await fetch(`${API_URL}/subjects/?${params}`, { method: 'POST', headers: headers() });
        
        if (response.ok) {
            alert('✅ Materia creada');
            document.getElementById('mat-codigo').value = '';
            document.getElementById('mat-nombre').value = '';
            cargarMaterias();
        } else {
            const error = await response.json();
            alert('❌ ' + error.detail);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ============ INSCRIPCIONES ============
async function cargarSelectsInscripciones() {
    try {
        const [usersRes, subjectsRes] = await Promise.all([
            fetch(`${API_URL}/users/`, { headers: headers() }).then(r => r.json()),
            fetch(`${API_URL}/subjects/`, { headers: headers() }).then(r => r.json())
        ]);
        
        const estudiantes = usersRes.filter(u => u.rol === 'estudiante');
        const opcionesEst = '<option value="">Seleccionar...</option>' + estudiantes.map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
        const opcionesMat = '<option value="">Seleccionar...</option>' + subjectsRes.map(m => `<option value="${m.id}">${m.nombre} (${m.codigo})</option>`).join('');
        
        document.getElementById('ins-estudiante').innerHTML = opcionesEst;
        document.getElementById('ins-materia').innerHTML = opcionesMat;
        document.getElementById('buscar-ins-estudiante').innerHTML = opcionesEst;
    } catch (error) {
        console.error('Error:', error);
    }
}

async function inscribir() {
    const usuario_id = document.getElementById('ins-estudiante').value;
    const materia_id = document.getElementById('ins-materia').value;
    if (!usuario_id || !materia_id) return alert('⚠️ Selecciona estudiante y materia');
    
    try {
        const params = new URLSearchParams({ usuario_id, materia_id });
        const response = await fetch(`${API_URL}/enrollments/?${params}`, { method: 'POST', headers: headers() });
        
        if (response.ok) {
            const data = await response.json();
            alert(`✅ Inscripción exitosa\nID: ${data.id}`);
        } else {
            const error = await response.json();
            alert('❌ ' + error.detail);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function cargarInscripciones() {
    const user_id = document.getElementById('buscar-ins-estudiante').value;
    const div = document.getElementById('resultado-inscripciones');
    if (!user_id) { div.innerHTML = ''; return; }
    
    try {
        const response = await fetch(`${API_URL}/enrollments/student/${user_id}`, { headers: headers() });
        const data = await response.json();
        
        if (!data.length) {
            div.innerHTML = '<p class="sin-datos">No tiene materias inscritas</p>';
            return;
        }
        
        div.innerHTML = data.map(ins => `
            <div class="item-card">
                <div class="item-info">
                    <h4>📚 ${ins.materia} (${ins.codigo})</h4>
                    <p>ID Inscripción: ${ins.id} | Estado: ${ins.estado}</p>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

// ============ NOTAS ============
async function cargarSelectsNotas() {
    try {
        const response = await fetch(`${API_URL}/users/`, { headers: headers() });
        const users = await response.json();
        const estudiantes = users.filter(u => u.rol === 'estudiante');
        const opcionesEst = '<option value="">Seleccionar...</option>' + estudiantes.map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
        document.getElementById('buscar-nota-estudiante').innerHTML = opcionesEst;
    } catch (error) {
        console.error('Error:', error);
    }
}

async function registrarNota() {
    const inscripcion_id = document.getElementById('nota-inscripcion').value;
    const nota = document.getElementById('nota-valor').value;
    const tipo = document.getElementById('nota-tipo').value;
    
    if (!inscripcion_id || !nota) return alert('⚠️ Completa todos los campos');
    
    try {
        const params = new URLSearchParams({ inscripcion_id, nota, tipo });
        const response = await fetch(`${API_URL}/grades/?${params}`, { method: 'POST', headers: headers() });
        
        if (response.ok) {
            alert('✅ Nota registrada');
            document.getElementById('nota-inscripcion').value = '';
            document.getElementById('nota-valor').value = '';
        } else {
            const error = await response.json();
            alert('❌ ' + error.detail);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function cargarNotas() {
    const user_id = document.getElementById('buscar-nota-estudiante').value;
    const div = document.getElementById('resultado-notas');
    if (!user_id) { div.innerHTML = ''; return; }
    
    try {
        const response = await fetch(`${API_URL}/grades/student/${user_id}`, { headers: headers() });
        const data = await response.json();
        
        if (!data.notas || !data.notas.length) {
            div.innerHTML = '<p class="sin-datos">No tiene notas registradas</p>';
            return;
        }
        
        div.innerHTML = `
            <div class="promedio-box">
                <p>Promedio</p>
                <h3>⭐ ${data.promedio}</h3>
            </div>
            ${data.notas.map(n => `
                <div class="nota-item ${n.nota >= 4 ? 'nota-alta' : n.nota >= 3 ? 'nota-media' : 'nota-baja'}">
                    <span>📚 ${n.materia}</span>
                    <span style="font-weight:bold;">${n.nota}</span>
                    <span>${n.tipo}</span>
                </div>
            `).join('')}
        `;
    } catch (error) {
        console.error('Error:', error);
    }
}

// ============ USUARIOS (ADMIN) ============
async function crearUsuario() {
    const nombre = document.getElementById('usr-nombre').value.trim();
    const email = document.getElementById('usr-email').value.trim();
    const password = document.getElementById('usr-password').value.trim();
    const rol = document.getElementById('usr-rol').value;
    
    if (!nombre || !email || !password) return alert('⚠️ Completa todos los campos');
    
    try {
        const params = new URLSearchParams({ nombre, email, password, rol_nombre: rol.toUpperCase() });
        const response = await fetch(`${API_URL}/auth/registro?${params}`, { method: 'POST', headers: headers() });
        
        if (response.ok) {
            alert('✅ Usuario creado');
            document.getElementById('usr-nombre').value = '';
            document.getElementById('usr-email').value = '';
            document.getElementById('usr-password').value = '';
            cargarUsuarios();
        } else {
            const error = await response.json();
            alert('❌ ' + error.detail);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function cargarUsuarios() {
    try {
        const response = await fetch(`${API_URL}/users/`, { headers: headers() });
        const usuarios = await response.json();
        
        const div = document.getElementById('lista-usuarios');
        div.innerHTML = usuarios.map(u => `
            <div class="item-card">
                <div class="item-info">
                    <h4>${u.rol === 'admin' ? '👑' : u.rol === 'docente' ? '👨‍🏫' : '👨‍🎓'} ${u.nombre}</h4>
                    <p>${u.email} | ${u.rol}</p>
                    <span class="${u.activo ? 'estado-aprobado' : 'estado-riesgo'}">${u.activo ? 'Activo' : 'Inactivo'}</span>
                </div>
                ${u.email !== 'admin@universidad.edu' ? `
                    <button class="btn ${u.activo ? 'btn-danger' : 'btn-success'}" onclick="toggleUsuario(${u.id}, ${!u.activo})" style="width:auto;">
                        ${u.activo ? '❌' : '✅'}
                    </button>
                ` : '<span class="estado-aprobado">🔒</span>'}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

async function toggleUsuario(id, activar) {
    try {
        const params = new URLSearchParams({ activo: activar ? 'true' : 'false' });
        const response = await fetch(`${API_URL}/users/${id}?${params}`, { method: 'PUT', headers: headers() });
        
        if (response.ok) {
            cargarUsuarios();
        } else {
            const error = await response.json();
            alert('❌ ' + error.detail);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ============ MODO OSCURO ============
function toggleTema() {
    document.body.classList.toggle('dark-mode');
    const btn = document.getElementById('btn-tema');
    btn.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    localStorage.setItem('tema', document.body.classList.contains('dark-mode') ? 'oscuro' : 'claro');
}

if (localStorage.getItem('tema') === 'oscuro') {
    document.body.classList.add('dark-mode');
    document.getElementById('btn-tema').textContent = '☀️';
}