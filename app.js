// --- ESPACIO DE NOMBRES Y ESTADO GLOBAL ---
const App = {
  usuarios: [],
  miembros: [],
  usuarioActual: null,

  // --- SELECCIONES DEL DOM ---
  dom: {
    // Login
    loginContainer: document.getElementById('login-container'),
    loginForm: document.getElementById('login-form'),
    usernameInput: document.getElementById('username'),
    passwordInput: document.getElementById('password'),
    loginError: document.getElementById('login-error'),

    // App
    appContainer: document.getElementById('app-container'),
    currentUserSpan: document.getElementById('current-user'),
    logoutBtn: document.getElementById('logout-btn'),

    // Tabs
    mainTabs: document.getElementById('main-tabs'),
    tabButtons: document.querySelectorAll('.tab-button'),
    panels: document.querySelectorAll('.panel'),

    // Formulario de Miembros
    supporterForm: document.getElementById('supporter-form'),
    nombreInput: document.getElementById('nombre'),
    apellidoInput: document.getElementById('apellido'),
    cedulaInput: document.getElementById('cedula'),
    telefonoInput: document.getElementById('telefono'),
    centroInput: document.getElementById('centro_votacion'),
    mesaInput: document.getElementById('numero_mesa'),
    dupError: document.getElementById('dup-error'),
    okMsg: document.getElementById('ok-msg'),

    // Panel Admin
    adminTabButton: document.querySelector('[data-tab="admin"]'),
    newUserForm: document.getElementById('new-user-form'),
    newLoginInput: document.getElementById('new-login'),
    newPassInput: document.getElementById('new-pass'),
    newRoleSelect: document.getElementById('new-role'),
    userOkMsg: document.getElementById('user-ok'),
    clanTableBody: document.querySelector('#clan-table tbody'),
    globalTableBody: document.querySelector('#global-table tbody'),
    emptyClanMsg: document.getElementById('empty-clan'),
    emptyGlobalMsg: document.getElementById('empty-global'),
  },

  // --- INICIALIZACIÓN ---
  init() {
    this.cargarDatos();
    this.verificarSesion();
    this.asignarEventos();
  },

  // --- MANEJO DE DATOS (LOCALSTORAGE) ---
  guardarDatos() {
    localStorage.setItem('app_usuarios', JSON.stringify(this.usuarios));
    localStorage.setItem('app_miembros', JSON.stringify(this.miembros));
  },

  cargarDatos() {
    const usuariosGuardados = localStorage.getItem('app_usuarios');
    const miembrosGuardados = localStorage.getItem('app_miembros');

    this.usuarios = usuariosGuardados ? JSON.parse(usuariosGuardados) : this.getUsuariosDefault();
    this.miembros = miembrosGuardados ? JSON.parse(miembrosGuardados) : [];
  },

  getUsuariosDefault() {
    // Crea usuarios por defecto si no existe ninguno
    return [
      { username: 'admin', password: 'admin123', role: 'admin' },
      { username: 'usuario', password: 'user123', role: 'user' }
    ];
  },

  // --- MANEJO DE SESIÓN ---
  verificarSesion() {
    const usuarioGuardado = localStorage.getItem('app_usuarioActual');
    if (usuarioGuardado) {
      this.usuarioActual = JSON.parse(usuarioGuardado);
      this.mostrarApp();
    } else {
      this.mostrarLogin();
    }
  },

  iniciarSesion(username, password) {
    const usuario = this.usuarios.find(u => u.username === username && u.password === password);
    if (usuario) {
      this.usuarioActual = usuario;
      localStorage.setItem('app_usuarioActual', JSON.stringify(usuario));
      this.mostrarApp();
      this.limpiarFormulario(this.dom.loginForm);
    } else {
      this.dom.loginError.classList.remove('hidden');
      setTimeout(() => this.dom.loginError.classList.add('hidden'), 3000);
    }
  },

  cerrarSesion() {
    this.usuarioActual = null;
    localStorage.removeItem('app_usuarioActual');
    this.mostrarLogin();
  },

  // --- RENDERIZADO DE LA INTERFAZ ---
  mostrarLogin() {
    this.dom.loginContainer.classList.remove('hidden');
    this.dom.appContainer.classList.add('hidden');
  },

  mostrarApp() {
    this.dom.loginContainer.classList.add('hidden');
    this.dom.appContainer.classList.remove('hidden');
    this.dom.currentUserSpan.textContent = this.usuarioActual.username;

    // Mostrar/ocultar pestaña de admin
    if (this.usuarioActual.role === 'admin') {
      this.dom.adminTabButton.classList.remove('hidden');
    } else {
      this.dom.adminTabButton.classList.add('hidden');
      // Si estaba en la pestaña admin, volver a la primera
      if (document.querySelector('.tab-button.active').dataset.tab === 'admin') {
        this.cambiarPestania('form');
      }
    }
    
    this.renderizarTablas();
  },

  cambiarPestania(tabName) {
    this.dom.tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    this.dom.panels.forEach(panel => {
      panel.classList.toggle('active', panel.id === `${tabName}-panel`);
    });
  },

  renderizarTablas() {
    this.renderizarTablaClan();
    this.renderizarTablaGlobal();
  },

  renderizarTablaClan() {
    const miembrosDeUsuario = this.miembros.filter(m => m.addedBy === this.usuarioActual.username);
    this.dom.clanTableBody.innerHTML = '';

    if (miembrosDeUsuario.length === 0) {
      this.dom.emptyClanMsg.classList.remove('hidden');
    } else {
      this.dom.emptyClanMsg.classList.add('hidden');
      miembrosDeUsuario.forEach(miembro => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${miembro.nombre} ${miembro.apellido}</td>
          <td>${miembro.cedula}</td>
          <td>${miembro.telefono || 'N/A'}</td>
          <td>${miembro.centro_votacion}</td>
          <td>${miembro.numero_mesa}</td>
        `;
        this.dom.clanTableBody.appendChild(tr);
      });
    }
  },

  renderizarTablaGlobal() {
    this.dom.globalTableBody.innerHTML = '';
    if (this.miembros.length === 0) {
      this.dom.emptyGlobalMsg.classList.remove('hidden');
    } else {
      this.dom.emptyGlobalMsg.classList.add('hidden');
      this.miembros.forEach(miembro => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${miembro.addedBy}</td>
          <td>${miembro.nombre} ${miembro.apellido}</td>
          <td>${miembro.cedula}</td>
          <td>${miembro.centro_votacion}</td>
          <td>${miembro.numero_mesa}</td>
        `;
        this.dom.globalTableBody.appendChild(tr);
      });
    }
  },
  
  // --- MANEJO DE FORMULARIOS ---
  limpiarFormulario(form) {
    form.reset();
  },

  ocultarAlertas() {
    document.querySelectorAll('.alert').forEach(alerta => alerta.classList.add('hidden'));
  },

  agregarMiembro(data) {
    // Verificar si la cédula ya existe
    if (this.miembros.some(m => m.cedula === data.cedula)) {
      this.dom.dupError.classList.remove('hidden');
      setTimeout(() => this.dom.dupError.classList.add('hidden'), 3000);
      return;
    }

    const nuevoMiembro = {
      ...data,
      addedBy: this.usuarioActual.username,
    };
    this.miembros.push(nuevoMiembro);
    this.guardarDatos();
    this.renderizarTablas();
    this.limpiarFormulario(this.dom.supporterForm);
    this.dom.okMsg.classList.remove('hidden');
    setTimeout(() => this.dom.okMsg.classList.add('hidden'), 3000);
  },

  crearUsuario(data) {
    if (this.usuarios.some(u => u.username === data.username)) {
      alert('El nombre de usuario ya existe.'); // Simple validación
      return;
    }
    this.usuarios.push(data);
    this.guardarDatos();
    this.limpiarFormulario(this.dom.newUserForm);
    this.dom.userOkMsg.classList.remove('hidden');
    setTimeout(() => this.dom.userOkMsg.classList.add('hidden'), 3000);
  },

  // --- ASIGNACIÓN DE EVENTOS ---
  asignarEventos() {
    // Login
    this.dom.loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.iniciarSesion(this.dom.usernameInput.value, this.dom.passwordInput.value);
    });

    // Logout
    this.dom.logoutBtn.addEventListener('click', () => this.cerrarSesion());

    // Tabs
    this.dom.mainTabs.addEventListener('click', (e) => {
      if (e.target.classList.contains('tab-button')) {
        this.cambiarPestania(e.target.dataset.tab);
      }
    });

    // Formulario de miembros
    this.dom.supporterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.ocultarAlertas();
      const data = {
        nombre: this.dom.nombreInput.value,
        apellido: this.dom.apellidoInput.value,
        cedula: this.dom.cedulaInput.value,
        telefono: this.dom.telefonoInput.value,
        centro_votacion: this.dom.centroInput.value,
        numero_mesa: this.dom.mesaInput.value,
      };
      this.agregarMiembro(data);
    });

    // Formulario de nuevo usuario (Admin)
    this.dom.newUserForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.ocultarAlertas();
      const data = {
        username: this.dom.newLoginInput.value,
        password: this.dom.newPassInput.value,
        role: this.dom.newRoleSelect.value,
      };
      this.crearUsuario(data);
    });
  }
};

// --- PUNTO DE ENTRADA ---
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});