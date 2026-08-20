const state = {
  token: localStorage.getItem('authToken') || '',
  user: JSON.parse(localStorage.getItem('authUser') || 'null'),
};

const authSection = document.getElementById('authSection');
const dashboardSection = document.getElementById('dashboardSection');
const logoutBtn = document.getElementById('logoutBtn');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const profileForm = document.getElementById('profileForm');
const userList = document.getElementById('userList');
const toast = document.getElementById('toast');

const tabs = document.querySelectorAll('.tab');
const forms = {
  login: document.getElementById('loginForm'),
  register: document.getElementById('registerForm'),
};

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.remove('hidden');
  toast.style.background = isError ? '#b91c1c' : '#0f172a';

  setTimeout(() => {
    toast.classList.add('hidden');
  }, 2600);
}

function setTab(tabName) {
  tabs.forEach((tab) => {
    const isActive = tab.dataset.tab === tabName;
    tab.classList.toggle('active', isActive);
  });

  Object.entries(forms).forEach(([key, form]) => {
    form.classList.toggle('active', key === tabName);
  });
}

function saveSession(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem('authToken', token);
  localStorage.setItem('authUser', JSON.stringify(user));
}

function clearSession() {
  state.token = '';
  state.user = null;
  localStorage.removeItem('authToken');
  localStorage.removeItem('authUser');
}

function apiFetch(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  return fetch(url, {
    ...options,
    headers,
  }).then(async (response) => {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.erro || data.message || 'Erro inesperado.');
    }

    return data;
  });
}

function renderProfile() {
  const user = state.user;
  if (!user) {
    authSection.classList.remove('hidden');
    dashboardSection.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    return;
  }

  document.getElementById('welcomeName').textContent = `Olá, ${user.nome}`;
  document.getElementById('userEmail').textContent = user.email;
  document.getElementById('userId').textContent = user.id;
  document.getElementById('profileNome').value = user.nome;
  document.getElementById('profileEmail').value = user.email;
  document.getElementById('profileAtivo').checked = user.ativo !== false;
  document.getElementById('statusBadge').textContent = user.ativo === false ? 'Inativo' : 'Ativo';
  document.getElementById('statusBadge').style.background = user.ativo === false ? 'rgba(220,38,38,0.1)' : 'rgba(22,163,74,0.12)';
  document.getElementById('statusBadge').style.color = user.ativo === false ? '#b91c1c' : '#16a34a';

  authSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');
  logoutBtn.classList.remove('hidden');
}

async function carregarPerfil() {
  if (!state.token) {
    renderProfile();
    return;
  }

  try {
    const usuario = await apiFetch('/usuarios/me');
    state.user = usuario;
    localStorage.setItem('authUser', JSON.stringify(usuario));
    renderProfile();
    await carregarUsuarios();
  } catch (error) {
    clearSession();
    renderProfile();
    showToast('Sessão expirada, faça login novamente.', true);
  }
}

async function carregarUsuarios() {
  try {
    const usuarios = await apiFetch('/usuarios');
    userList.innerHTML = '';

    usuarios.forEach((usuario) => {
      const item = document.createElement('li');
      item.innerHTML = `
        <div>
          <strong>${usuario.nome}</strong><br>
          <small>${usuario.email}</small>
        </div>
        <span>${usuario.ativo ? 'Ativo' : 'Inativo'}</span>
      `;
      userList.appendChild(item);
    });
  } catch (error) {
    userList.innerHTML = '<li>Não foi possível carregar os usuários.</li>';
  }
}

async function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById('loginEmail').value.trim();
  const senha = document.getElementById('loginSenha').value;

  try {
    const response = await apiFetch('/usuarios/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    });

    saveSession(response.token, response.usuario);
    renderProfile();
    await carregarUsuarios();
    loginForm.reset();
    showToast('Login realizado com sucesso!');
  } catch (error) {
    showToast(error.message, true);
  }
}

async function handleRegister(event) {
  event.preventDefault();

  const nome = document.getElementById('registerNome').value.trim();
  const email = document.getElementById('registerEmail').value.trim();
  const senha = document.getElementById('registerSenha').value;

  try {
    await apiFetch('/usuarios', {
      method: 'POST',
      body: JSON.stringify({ nome, email, senha }),
    });

    registerForm.reset();
    setTab('login');
    showToast('Cadastro realizado com sucesso!');
  } catch (error) {
    showToast(error.message, true);
  }
}

async function handleProfileUpdate(event) {
  event.preventDefault();

  if (!state.user) return;

  const nome = document.getElementById('profileNome').value.trim();
  const email = document.getElementById('profileEmail').value.trim();
  const ativo = document.getElementById('profileAtivo').checked;
  const senha = document.getElementById('profileSenha').value;

  try {
    const payload = { nome, email, ativo };
    if (senha) {
      payload.senha = senha;
    }

    const response = await apiFetch(`/usuarios/${state.user.id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    state.user = response.usuario;
    localStorage.setItem('authUser', JSON.stringify(response.usuario));
    document.getElementById('profileSenha').value = '';
    await carregarPerfil();
    showToast('Perfil atualizado com sucesso!');
  } catch (error) {
    showToast(error.message, true);
  }
}

async function handleDeleteAccount() {
  if (!state.user) return;

  const confirmed = window.confirm('Deseja realmente excluir sua conta?');
  if (!confirmed) return;

  try {
    await apiFetch(`/usuarios/${state.user.id}`, {
      method: 'DELETE',
    });

    clearSession();
    renderProfile();
    showToast('Conta excluída com sucesso.');
  } catch (error) {
    showToast(error.message, true);
  }
}

logoutBtn.addEventListener('click', () => {
  clearSession();
  renderProfile();
  showToast('Você saiu da sessão.');
});

loginForm.addEventListener('submit', handleLogin);
registerForm.addEventListener('submit', handleRegister);
profileForm.addEventListener('submit', handleProfileUpdate);
document.getElementById('deleteUserBtn').addEventListener('click', handleDeleteAccount);

tabs.forEach((tab) => {
  tab.addEventListener('click', () => setTab(tab.dataset.tab));
});

renderProfile();
carregarPerfil();
