
window.DEMO_MODE = true;
window.API_URL = 'https://pousapet-backend.onrender.com';
const API_URL = window.API_URL; 
// Token management
function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function clearToken() {
  localStorage.removeItem('token');
}

function getUsuarioLogado() {
  const usuario = localStorage.getItem('usuarioLogado');
  try {
    return usuario ? JSON.parse(usuario) : null;
  } catch (error) {
    return null;
  }
}

function setUsuarioLogado(usuario) {
  localStorage.setItem('usuarioLogado', JSON.stringify(usuario));
}

function getTipoUsuario() {
  return localStorage.getItem('tipoUsuario');
}

function setTipoUsuario(tipo) {
  localStorage.setItem('tipoUsuario', tipo);
}

function isLogado() {
  return !!getToken();
}
