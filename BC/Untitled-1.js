// ================================
// BEAUTY CALENDAR — script.js
// ================================

// ---- Estado de la app ----
let usuarioActual = null;   // { nombre, correo }
let citas = [];             // Array de citas
let contadorCitas = 0;
let citaAEliminar = null;   // ID de cita pendiente de eliminar

// ---- Íconos por servicio ----
const iconosServicio = {
  'Cabello':    '💇',
  'Facial':     '🧖',
  'Maquillaje': '💄',
  'Manicure':   '💅',
  'Pedicure':   '💅',
  'Depilación': '✨'
};

// ================================================
// NAVEGACIÓN ENTRE PANTALLAS
// ================================================
function mostrarPantalla(id) {
  document.querySelectorAll('.pantalla').forEach(p => p.classList.remove('activa'));
  const pantalla = document.getElementById(id);
  pantalla.classList.add('activa');
  // Re-trigger animation
  pantalla.style.animation = 'none';
  pantalla.offsetHeight;
  pantalla.style.animation = '';
}

function irLogin()    { mostrarPantalla('pantalla-login'); }
function irRegistro() { mostrarPantalla('pantalla-registro'); }
function irMenu()     { mostrarPantalla('pantalla-menu'); }
function irAgendar()  { mostrarPantalla('pantalla-agendar'); }

function irVerCitas() {
  renderizarCitas();
  mostrarPantalla('pantalla-citas');
}

function irPerfil() {
  actualizarPerfil();
  mostrarPantalla('pantalla-perfil');
}

// ================================================
// INICIAR SESIÓN
// ================================================
function iniciarSesion() {
  const correo     = document.getElementById('loginCorreo').value.trim();
  const contrasena = document.getElementById('loginPass').value.trim();
  const errorEl    = document.getElementById('loginError');

  // Validar vacíos
  if (!correo || !contrasena) {
    mostrarMensaje(errorEl, '⚠ Complete todos los campos.', 'error');
    return;
  }

  // Validar formato correo
  if (!correo.includes('@') || !correo.includes('.')) {
    mostrarMensaje(errorEl, '⚠ Ingresa un correo válido.', 'error');
    return;
  }

  // Guardar usuario en sesión
  const nombre = correo.split('@')[0];
  usuarioActual = { nombre: capitalizarPrimera(nombre), correo };

  // Actualizar bienvenida
  document.getElementById('nombreBienvenida').textContent = usuarioActual.nombre;

  // Limpiar y navegar
  document.getElementById('loginCorreo').value = '';
  document.getElementById('loginPass').value   = '';
  errorEl.classList.add('oculto');

  irMenu();
}

// ================================================
// REGISTRARSE
// ================================================
function registrarse() {
  const nombre   = document.getElementById('regNombre').value.trim();
  const correo   = document.getElementById('regCorreo').value.trim();
  const pass     = document.getElementById('regPass').value.trim();
  const errorEl  = document.getElementById('regError');
  const exitoEl  = document.getElementById('regExito');

  if (!nombre || !correo || !pass) {
    mostrarMensaje(errorEl, '⚠ Complete todos los campos.', 'error');
    return;
  }

  if (!correo.includes('@') || !correo.includes('.')) {
    mostrarMensaje(errorEl, '⚠ Ingresa un correo válido.', 'error');
    return;
  }

  if (pass.length < 4) {
    mostrarMensaje(errorEl, '⚠ La contraseña debe tener al menos 4 caracteres.', 'error');
    return;
  }

  // Registro exitoso
  errorEl.classList.add('oculto');
  mostrarMensaje(exitoEl, '✓ Cuenta creada. ¡Inicia sesión!', 'exito');

  setTimeout(() => {
    document.getElementById('regNombre').value = '';
    document.getElementById('regCorreo').value = '';
    document.getElementById('regPass').value   = '';
    exitoEl.classList.add('oculto');
    irLogin();
  }, 1800);
}

// ================================================
// GUARDAR CITA
// ================================================
function guardarCita() {
  const servicio = document.getElementById('citaServicio').value;
  const fecha    = document.getElementById('citaFecha').value;
  const hora     = document.getElementById('citaHora').value;
  const errorEl  = document.getElementById('agendarError');
  const exitoEl  = document.getElementById('agendarExito');

  // Validar campos
  if (!servicio || !fecha || !hora) {
    mostrarMensaje(errorEl, '⚠ Complete todos los campos para agendar.', 'error');
    return;
  }

  // Validar que no sea fecha pasada
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fechaCita = new Date(fecha + 'T00:00:00');
  if (fechaCita < hoy) {
    mostrarMensaje(errorEl, '⚠ No puedes agendar en una fecha pasada.', 'error');
    return;
  }

  // Crear cita
  contadorCitas++;
  const cita = {
    id:       contadorCitas,
    servicio: servicio,
    fecha:    formatearFecha(fecha),
    hora:     formatearHora(hora),
    icono:    iconosServicio[servicio] || '📅'
  };

  citas.push(cita);

  // Feedback
  errorEl.classList.add('oculto');
  mostrarMensaje(exitoEl, `✓ ¡Cita de ${servicio} agendada con éxito!`, 'exito');

  // Limpiar formulario
  setTimeout(() => {
    document.getElementById('citaServicio').value = '';
    document.getElementById('citaFecha').value    = '';
    document.getElementById('citaHora').value     = '';
    exitoEl.classList.add('oculto');
  }, 2000);
}

// ================================================
// RENDERIZAR CITAS
// ================================================
function renderizarCitas() {
  const lista = document.getElementById('listaCitas');
  lista.innerHTML = '';

  if (citas.length === 0) {
    lista.innerHTML = `
      <div class="citas-vacio">
        <p>🗓 No tienes citas agendadas</p>
      </div>`;
    return;
  }

  citas.forEach(cita => {
    const div = document.createElement('div');
    div.classList.add('cita-card');
    div.setAttribute('data-id', cita.id);
    div.innerHTML = `
      <div class="cita-icono">${cita.icono}</div>
      <div class="cita-info">
        <p class="cita-servicio-nombre">${cita.servicio}</p>
        <p class="cita-detalle-texto">${cita.fecha} &nbsp;·&nbsp; ${cita.hora}</p>
      </div>
      <div class="cita-acciones">
        <button class="btn-modificar" onclick="modificarCita(${cita.id})">Modificar</button>
        <button class="btn-cancelar-cita" onclick="pedirEliminar(${cita.id})">Cancelar</button>
      </div>`;
    lista.appendChild(div);
  });
}

// ================================================
// MODIFICAR CITA (Vuelve a agendar con los datos)
// ================================================
function modificarCita(id) {
  const cita = citas.find(c => c.id === id);
  if (!cita) return;

  // Eliminar la cita anterior
  citas = citas.filter(c => c.id !== id);

  // Poner el servicio en el formulario
  document.getElementById('citaServicio').value = cita.servicio;

  // Ir a agendar
  irAgendar();
}

// ================================================
// ELIMINAR CITA (con confirmación)
// ================================================
function pedirEliminar(id) {
  citaAEliminar = id;
  document.getElementById('modalEliminar').classList.remove('oculto');
}

function confirmarEliminar() {
  if (citaAEliminar !== null) {
    citas = citas.filter(c => c.id !== citaAEliminar);
    citaAEliminar = null;
    cerrarModal();
    renderizarCitas();
  }
}

function cerrarModal() {
  document.getElementById('modalEliminar').classList.add('oculto');
  citaAEliminar = null;
}

// ================================================
// PERFIL
// ================================================
function actualizarPerfil() {
  if (!usuarioActual) return;
  document.getElementById('perfilNombre').textContent  = usuarioActual.nombre;
  document.getElementById('perfilCorreo').textContent  = usuarioActual.correo;
  document.getElementById('perfilCitas').textContent   = citas.length;
  document.getElementById('avatarLetra').textContent   = usuarioActual.nombre.charAt(0).toUpperCase();
}

// ================================================
// CERRAR SESIÓN
// ================================================
function cerrarSesion() {
  usuarioActual = null;
  citas = [];
  contadorCitas = 0;
  citaAEliminar = null;
  irLogin();
}

// ================================================
// UTILIDADES
// ================================================
function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className   = tipo === 'error' ? 'msg-error' : 'msg-exito';

  clearTimeout(elemento._timer);
  elemento._timer = setTimeout(() => {
    elemento.classList.add('oculto');
  }, 4000);
}

function formatearFecha(fecha) {
  const [anio, mes, dia] = fecha.split('-');
  return `${dia}/${mes}/${anio}`;
}

function formatearHora(hora) {
  const [hh, mm] = hora.split(':');
  const h = parseInt(hh);
  const periodo = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mm} ${periodo}`;
}

function capitalizarPrimera(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// Enter para submit
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const login    = document.getElementById('pantalla-login');
  const registro = document.getElementById('pantalla-registro');
  const agendar  = document.getElementById('pantalla-agendar');

  if (login.classList.contains('activa'))    iniciarSesion();
  else if (registro.classList.contains('activa')) registrarse();
  else if (agendar.classList.contains('activa'))  guardarCita();
});
