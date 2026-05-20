document.addEventListener('DOMContentLoaded', () => {
  const filtros = {
    tipo: document.getElementById('petTypeFilter'),
    porte: document.getElementById('animalPorte'),
    idade: document.getElementById('idadeAnimal'),
    sortBy: document.getElementById('sortBy')
  };

  aplicarFiltrosDaUrl(filtros);
  buscarEExibirAnimais();

  Object.values(filtros).forEach((filtro) => {
    if (filtro) filtro.addEventListener('change', buscarEExibirAnimais);
  });
});

function aplicarFiltrosDaUrl(filtros) {
  const params = new URLSearchParams(window.location.search);

  if (filtros.tipo && params.has('tipo')) filtros.tipo.value = params.get('tipo');
  if (filtros.porte && params.has('porte')) filtros.porte.value = params.get('porte');
  if (filtros.idade && params.has('idade')) filtros.idade.value = params.get('idade');
}

async function buscarEExibirAnimais() {
  const container = document.getElementById('animaisList');
  const resultCount = document.getElementById('resultCount');
  const pagination = document.getElementById('paginacaoAnimais');

  if (!container) return;

  try {
    const animais = removerAnimaisDeTeste(await carregarAnimais());
    const animaisFiltrados = filtrarAnimais(animais);

    container.innerHTML = '';
    if (resultCount) resultCount.textContent = animaisFiltrados.length;
    if (pagination) pagination.classList.toggle('d-none', animaisFiltrados.length === 0);

    if (animaisFiltrados.length === 0) {
      container.innerHTML = `
        <div class="col-12">
          <div class="alert alert-info text-center">
            <i class="bi bi-info-circle"></i>
            <h5 class="mb-3">Nenhum animal encontrado</h5>
            <p>Não há animais disponíveis para os filtros selecionados.</p>
          </div>
        </div>
      `;
      return;
    }

    animaisFiltrados.forEach((animal) => {
      const col = document.createElement('div');
      col.className = 'col-md-6 col-lg-4';
      col.innerHTML = `
        <div class="card h-100 shadow-sm border-0">
          <div class="card-body">
            <h5 class="card-title">${animal.nome_animal || 'Animal sem nome'}</h5>
            <p class="card-text text-muted mb-2">
              <i class="bi bi-paw"></i> ${formatarValor(animal.tipo_animal)}
              <span class="mx-1">|</span>
              <i class="bi bi-rulers"></i> ${formatarValor(animal.porte)}
            </p>
            <p class="card-text small text-muted mb-0">
              ${animal.idade_aproximada || 'Idade não informada'}
            </p>
          </div>
        </div>
      `;
      container.appendChild(col);
    });
  } catch (error) {
    console.error('Erro ao buscar animais:', error);
    if (resultCount) resultCount.textContent = '0';
    if (pagination) pagination.classList.add('d-none');
    container.innerHTML = `
      <div class="col-12">
        <div class="alert alert-danger text-center">
          <i class="bi bi-exclamation-triangle-fill"></i>
          <h5 class="mb-3">Erro ao carregar animais</h5>
          <p>${error.message}</p>
        </div>
      </div>
    `;
  }
}

function removerAnimaisDeTeste(animais) {
  const nomesDeTeste = ['caramelo123', 'caramelo', 'jose', 'bolinha (na nuvem)'];

  return animais.filter((animal) => {
    const nome = normalizarTexto(animal.nome_animal);
    return !nomesDeTeste.includes(nome);
  });
}

async function carregarAnimais() {
  if (typeof API !== 'undefined' && API.listarAnimais) {
    const dados = await API.listarAnimais();
    return Array.isArray(dados) ? dados : [];
  }

  const apiUrl = window.API_URL || 'https://pousapet-backend.onrender.com';
  const response = await fetch(`${apiUrl}/animais`);

  if (!response.ok) {
    throw new Error('Não foi possível carregar os animais no momento.');
  }

  const dados = await response.json();
  return Array.isArray(dados) ? dados : [];
}

function filtrarAnimais(animais) {
  const tipo = document.getElementById('petTypeFilter')?.value || '';
  const porte = document.getElementById('animalPorte')?.value || '';
  const idade = document.getElementById('idadeAnimal')?.value || '';
  const sortBy = document.getElementById('sortBy')?.value || 'relevance';

  const filtrados = animais.filter((animal) => {
    const tipoOk = !tipo || animal.tipo_animal === tipo;
    const porteOk = !porte || animal.porte === porte;
    const idadeOk = !idade || !animal.idade_aproximada || animal.idade_aproximada.toLowerCase().includes(idade);

    return tipoOk && porteOk && idadeOk;
  });

  if (sortBy === 'location') {
    filtrados.sort((a, b) => (a.nome_animal || '').localeCompare(b.nome_animal || ''));
  }

  return filtrados;
}

function formatarValor(valor) {
  if (!valor) return 'Não informado';
  return valor.charAt(0).toUpperCase() + valor.slice(1).replace('_', ' ');
}

function normalizarTexto(valor) {
  return (valor || '')
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}
