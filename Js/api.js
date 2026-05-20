const demoStorage = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  },

  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

function isDemoMode() {
  return window.DEMO_MODE === true;
}

function getDemoUsuarios() {
  return demoStorage.get('demoUsuarios', []);
}

function setDemoUsuarios(usuarios) {
  demoStorage.set('demoUsuarios', usuarios);
}

function getDemoAnimais() {
  return demoStorage.get('demoAnimais', []);
}

function setDemoAnimais(animais) {
  demoStorage.set('demoAnimais', animais);
}

function criarDemoToken(usuario) {
  return `demo-token-${usuario.id}-${Date.now()}`;
}

const API = {
  login: async (email, senha) => {
    if (isDemoMode()) {
      const usuario = getDemoUsuarios().find((item) => item.email === email);

      if (!usuario || usuario.senha !== senha) {
        return { error: 'E-mail ou senha inválidos.' };
      }

      return {
        token: criarDemoToken(usuario),
        usuario: {
          id: usuario.id,
          nome: usuario.nome_completo,
          nome_completo: usuario.nome_completo,
          email: usuario.email,
          role: usuario.role,
          tipo_usuario: usuario.role
        }
      };
    }

    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    });
    return response.json();
  },

  registrar: async (userData) => {
    if (isDemoMode()) {
      const usuarios = getDemoUsuarios();
      const emailJaExiste = usuarios.some((usuario) => usuario.email === userData.email);

      if (emailJaExiste) {
        return { error: 'Este e-mail já está cadastrado nesta demonstração.' };
      }

      const novoUsuario = {
        id: Date.now(),
        nome_completo: userData.nome_completo,
        email: userData.email,
        senha: userData.senha,
        telefone: userData.telefone,
        cidade: userData.cidade,
        estado: userData.estado || 'PB',
        role: userData.role || userData.tipo_usuario || 'solicitante'
      };

      usuarios.push(novoUsuario);
      setDemoUsuarios(usuarios);

      return {
        id: novoUsuario.id,
        nome_completo: novoUsuario.nome_completo,
        email: novoUsuario.email,
        cidade: novoUsuario.cidade,
        estado: novoUsuario.estado,
        role: novoUsuario.role,
        tipo_usuario: novoUsuario.role
      };
    }

    const response = await fetch(`${API_URL}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return response.json();
  },

  criarAnimal: async (animalData) => {
    if (isDemoMode()) {
      const usuario = getUsuarioLogado();
      const animais = getDemoAnimais();
      const novoAnimal = {
        id: Date.now(),
        solicitante_id: usuario?.id,
        status: 'buscando_lar',
        data_cadastro: new Date().toISOString(),
        ...animalData
      };

      animais.unshift(novoAnimal);
      setDemoAnimais(animais);
      return novoAnimal;
    }

    const token = getToken();
    const response = await fetch(`${API_URL}/animais`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(animalData)
    });
    return response.json();
  },

  listarAnimais: async () => {
    if (isDemoMode()) return getDemoAnimais();

    const response = await fetch(`${API_URL}/animais`);
    return response.json();
  },

  obterAnimal: async (id) => {
    if (isDemoMode()) {
      return getDemoAnimais().find((animal) => animal.id === Number(id)) || { error: 'Animal não encontrado.' };
    }

    const response = await fetch(`${API_URL}/animais/${id}`);
    return response.json();
  },

  atualizarAnimal: async (id, animalData) => {
    if (isDemoMode()) {
      const animais = getDemoAnimais().map((animal) => (
        animal.id === Number(id) ? { ...animal, ...animalData } : animal
      ));
      setDemoAnimais(animais);
      return animais.find((animal) => animal.id === Number(id));
    }

    const token = getToken();
    const response = await fetch(`${API_URL}/animais/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(animalData)
    });
    return response.json();
  },

  deletarAnimal: async (id) => {
    if (isDemoMode()) {
      setDemoAnimais(getDemoAnimais().filter((animal) => animal.id !== Number(id)));
      return { message: 'Animal removido da demonstração.' };
    }

    const token = getToken();
    const response = await fetch(`${API_URL}/animais/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },

  criarPerfilVoluntario: async (perfilData) => {
    if (isDemoMode()) return { id: Date.now(), ...perfilData };

    const token = getToken();
    const response = await fetch(`${API_URL}/voluntarios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(perfilData)
    });
    return response.json();
  },

  listarVoluntarios: async () => {
    if (isDemoMode()) return [];

    const response = await fetch(`${API_URL}/voluntarios`);
    return response.json();
  },

  obterVoluntario: async (id) => {
    if (isDemoMode()) return { error: 'Voluntário não encontrado nesta demonstração.' };

    const response = await fetch(`${API_URL}/voluntarios/${id}`);
    return response.json();
  },

  obterPerfilVoluntarioDoUsuario: async (usuarioId) => {
    if (isDemoMode()) {
      return {
        id: Number(usuarioId),
        usuario_id: Number(usuarioId),
        titulo_perfil: 'Voluntário PousaPet',
        disponivel: true
      };
    }

    const token = getToken();
    const response = await fetch(`${API_URL}/voluntarios/usuario/${usuarioId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },

  criarSolicitacao: async (solicitacaoData) => {
    if (isDemoMode()) return { id: Date.now(), status_solicitacao: 'pendente', ...solicitacaoData };

    const token = getToken();
    const response = await fetch(`${API_URL}/solicitacoes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(solicitacaoData)
    });
    return response.json();
  },

  listarSolicitacoesVoluntario: async (voluntarioId) => {
    if (isDemoMode()) return [];

    const token = getToken();
    const response = await fetch(`${API_URL}/solicitacoes/voluntario/${voluntarioId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },

  listarSolicitacoesSolicitante: async (solicitanteId) => {
    if (isDemoMode()) return [];

    const token = getToken();
    const response = await fetch(`${API_URL}/solicitacoes/solicitante/${solicitanteId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },

  atualizarStatusSolicitacao: async (id, status) => {
    if (isDemoMode()) return { id, status_solicitacao: status };

    const token = getToken();
    const response = await fetch(`${API_URL}/solicitacoes/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status_solicitacao: status })
    });
    return response.json();
  },

  listarAvaliacoesVoluntario: async () => {
    if (isDemoMode()) return [];
    return [];
  },

  obterMediaAvaliacoes: async () => {
    if (isDemoMode()) return { media: 0, total: 0 };
    return { media: 0, total: 0 };
  },

  obterDashboardStats: async () => {
    if (isDemoMode()) {
      return {
        hospedagens_ativas: 0,
        animais_ajudados: 0,
        solicitacoes_pendentes: 0,
        avaliacao_media: 0,
        animais_cadastrados: getDemoAnimais().length,
        em_lar_temporario: 0,
        aguardando_lar: getDemoAnimais().length,
        adotados: 0
      };
    }

    const usuario = getUsuarioLogado();
    const response = await fetch(`${API_URL}/dashboard/stats/${usuario.id}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    return response.json();
  }
};
