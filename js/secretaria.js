// Página da secretaria: mantém cursos, disciplinas, usuários e períodos
let secretaria = null;
let periodo = null;

async function iniciar() {
  secretaria = await Usuario.exigir('secretaria');
  if (!secretaria) return;
  await carregar();
}

// Executa uma ação, mostra a mensagem e recarrega a tela
async function executar(acao, mensagemSucesso) {
  try {
    await acao();
    mostrarMensagem(mensagemSucesso);
    await carregar();
  } catch (e) {
    erro(e);
  }
}

async function carregar() {
  try {
    const [cursos, disciplinas, usuarios, cobrancas] = await Promise.all([
      Curso.listar(),
      Disciplina.listar(),
      secretaria.listarUsuarios(),
      secretaria.listarCobrancas()
    ]);
    periodo = await PeriodoMatricula.atual();

    // Período
    document.getElementById('periodoAtual').innerHTML = periodo ? `
      <strong>${periodo.semestre}</strong> · ${dataBR(periodo.data_inicio)} a ${dataBR(periodo.data_fim)}
      ${periodo.encerrado
        ? '<span class="badge bg-secondary ms-2">Encerrado</span>'
        : `<span class="badge ${periodo.estaAberto() ? 'bg-success' : 'bg-warning text-dark'} ms-2">${periodo.estaAberto() ? 'Aberto' : 'Fora das datas'}</span>
           <button class="btn btn-sm btn-danger ms-3" onclick="encerrarPeriodo()">Encerrar período</button>
           <div class="form-text">Ao encerrar, disciplinas com ${Disciplina.MIN_ALUNOS}+ alunos ficam ativas; as demais são canceladas.</div>`}
    ` : 'Nenhum período cadastrado.';

    // Selects
    const opcoesCursos = cursos.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');
    document.getElementById('discCurso').innerHTML = opcoesCursos;
    document.getElementById('usuCurso').innerHTML = '<option value="">Curso (aluno)</option>' + opcoesCursos;
    document.getElementById('discProfessor').innerHTML = '<option value="">Professor</option>' +
      usuarios.filter(u => u.tipo === 'professor').map(p => `<option value="${p.id}">${p.nome}</option>`).join('');

    // Disciplinas
    document.getElementById('tabelaDisciplinas').innerHTML = disciplinas.map(d => `
      <tr>
        <td>${d.nome}</td><td>${d.semestre}</td><td>${d.curso}</td><td>${d.professor}</td>
        <td>${d.inscritos}/${Disciplina.MAX_ALUNOS}</td><td>${badgeStatus(d.status)}</td>
        <td class="text-end"><button class="btn btn-sm btn-outline-danger" onclick="removerDisciplina(${d.id})">Excluir</button></td>
      </tr>`).join('');

    // Cursos
    document.getElementById('tabelaCursos').innerHTML = cursos.map(c => `
      <tr>
        <td>${c.nome}</td><td>${c.creditos}</td>
        <td class="text-end"><button class="btn btn-sm btn-outline-danger" onclick="removerCurso(${c.id})">Excluir</button></td>
      </tr>`).join('');

    // Usuários
    document.getElementById('tabelaUsuarios').innerHTML = usuarios.map(u => `
      <tr>
        <td>${u.nome}</td><td>${u.email}</td><td>${u.tipo}</td><td>${u.curso?.nome || '-'}</td>
        <td class="text-end">${u.id !== secretaria.id
          ? `<button class="btn btn-sm btn-outline-danger" onclick="removerUsuario('${u.id}')">Excluir</button>` : ''}</td>
      </tr>`).join('');

    // Cobranças
    document.getElementById('tabelaCobrancas').innerHTML = cobrancas.map(c => `
      <tr>
        <td>${c.aluno?.nome || '-'}</td><td>${c.semestre}</td><td>${c.qtd_disciplinas}</td>
        <td>R$ ${Number(c.valor).toFixed(2)}</td><td>${new Date(c.notificado_em).toLocaleString('pt-BR')}</td>
      </tr>`).join('') || '<tr><td colspan="5" class="text-muted">Nenhuma notificação.</td></tr>';
  } catch (e) {
    erro(e);
  }
}

// ---------- Formulários ----------
document.getElementById('formPeriodo').addEventListener('submit', e => {
  e.preventDefault();
  executar(() => secretaria.abrirPeriodo(
    document.getElementById('perSemestre').value,
    document.getElementById('perInicio').value,
    document.getElementById('perFim').value
  ), 'Período de matrículas aberto.');
  e.target.reset();
});

document.getElementById('formDisciplina').addEventListener('submit', e => {
  e.preventDefault();
  executar(() => secretaria.criarDisciplina(
    document.getElementById('discNome').value,
    document.getElementById('discSemestre').value,
    document.getElementById('discCurso').value,
    document.getElementById('discProfessor').value
  ), 'Disciplina adicionada.');
  e.target.reset();
});

document.getElementById('formCurso').addEventListener('submit', e => {
  e.preventDefault();
  executar(() => secretaria.criarCurso(
    document.getElementById('cursoNome').value,
    document.getElementById('cursoCreditos').value
  ), 'Curso adicionado.');
  e.target.reset();
});

document.getElementById('formUsuario').addEventListener('submit', e => {
  e.preventDefault();
  executar(() => secretaria.cadastrarUsuario(
    document.getElementById('usuNome').value,
    document.getElementById('usuEmail').value,
    document.getElementById('usuSenha').value,
    document.getElementById('usuTipo').value,
    document.getElementById('usuCurso').value
  ), 'Usuário cadastrado.');
  e.target.reset();
});

// ---------- Botões ----------
function encerrarPeriodo() {
  if (!confirm('Encerrar o período? As disciplinas serão ativadas ou canceladas.')) return;
  executar(() => secretaria.encerrarPeriodo(periodo), 'Período encerrado e disciplinas atualizadas.');
}

function removerDisciplina(id) {
  if (confirm('Excluir esta disciplina?')) executar(() => secretaria.removerDisciplina(id), 'Disciplina excluída.');
}

function removerCurso(id) {
  if (confirm('Excluir este curso e suas disciplinas?')) executar(() => secretaria.removerCurso(id), 'Curso excluído.');
}

function removerUsuario(id) {
  if (confirm('Excluir este usuário?')) executar(() => secretaria.removerUsuario(id), 'Usuário excluído.');
}

iniciar();
