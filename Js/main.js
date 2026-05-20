
document.addEventListener('DOMContentLoaded', async () => {
  // Checa se o usuário esta logado
  if (isLogado()) {
    const tipoUsuario = getTipoUsuario();
    
    // Update navbar buttons
    const loginBtn = document.querySelector('a[href="login.html"]');
    const cadastroBtn = document.querySelector('a[href="cadastro.html"]');
    
    if (loginBtn && cadastroBtn) {
      loginBtn.textContent = 'Dashboard';
      loginBtn.href = tipoUsuario === 'voluntario' ? 'dashboard.html' : 'dashboard-solicitante.html';
      cadastroBtn.remove();
    }
  }

  const searchForm = document.getElementById('searchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const params = new URLSearchParams();
      const petType = document.getElementById('petType')?.value;
      const porte = document.getElementById('porte')?.value;
      const idade = document.getElementById('idade')?.value;

      if (petType) params.set('tipo', petType);
      if (porte) params.set('porte', porte);
      if (idade) params.set('idade', idade);

      const queryString = params.toString();
      window.location.href = queryString ? `animais.html?${queryString}` : 'animais.html';
    });
  }

});
