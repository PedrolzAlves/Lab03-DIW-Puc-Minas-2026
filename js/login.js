// Página de login: autentica e envia cada usuário para sua página
// (aluno.html, professor.html ou secretaria.html)

// Se já estiver logado, vai direto para a página do usuário
Usuario.usuarioLogado().then(usuario => {
  if (usuario) window.location.href = `${usuario.tipo}.html`;
});

document.getElementById('formLogin').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const usuario = await Usuario.login(email, senha);
    if (!usuario) throw new Error('Perfil do usuário não encontrado.');
    window.location.href = `${usuario.tipo}.html`;
  } catch (e) {
    erro(e);
  }
});
