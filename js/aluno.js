// Página do aluno: matricular e cancelar matrículas no período aberto
let aluno = null;
let periodo = null;
let disciplinas = [];

async function iniciar() {
  aluno = await Usuario.exigir('aluno');
  if (!aluno) return;
  await carregar();
}

async function carregar() {
  try {
    periodo = await PeriodoMatricula.atual();
    if (!periodo) {
      document.getElementById('periodo').textContent = 'Nenhum período cadastrado.';
      return;
    }

    const aberto = periodo.estaAberto();
    document.getElementById('periodo').innerHTML = `
      <strong>${periodo.semestre}</strong> · ${dataBR(periodo.data_inicio)} a ${dataBR(periodo.data_fim)}
      <span class="badge ${aberto ? 'bg-success' : 'bg-secondary'} ms-2">${aberto ? 'Aberto' : 'Fechado'}</span>`;

    disciplinas = await Disciplina.listar(periodo.semestre);
    const matriculas = await aluno.listarMatriculas(periodo.semestre);
    const cobranca = await SistemaCobranca.consultar(aluno, periodo.semestre);

    // Cobrança
    document.getElementById('cobranca').innerHTML = cobranca
      ? `<strong>R$ ${Number(cobranca.valor).toFixed(2)}</strong> (${cobranca.qtd_disciplinas} disciplina(s))<br>
         <small class="text-muted">Sistema de cobranças notificado em ${new Date(cobranca.notificado_em).toLocaleString('pt-BR')}</small>`
      : 'Nenhuma cobrança gerada.';

    // Contadores
    const obrig = matriculas.filter(m => m.tipo === 'obrigatoria').length;
    const opt = matriculas.filter(m => m.tipo === 'optativa').length;
    document.getElementById('contadores').textContent =
      `Obrigatórias: ${obrig}/${Matricula.MAX_OBRIGATORIAS} · Optativas: ${opt}/${Matricula.MAX_OPTATIVAS}`;

    // Minhas matrículas
    document.getElementById('tabelaMatriculas').innerHTML = matriculas.map(m => `
      <tr>
        <td>${m.disciplina.nome}</td>
        <td>${m.tipo === 'obrigatoria' ? 'Obrigatória' : 'Optativa'}</td>
        <td>${badgeStatus(m.disciplina.status)}</td>
        <td class="text-end">
          ${aberto ? `<button class="btn btn-sm btn-outline-danger" onclick="cancelar(${m.id})">Cancelar</button>` : ''}
        </td>
      </tr>`).join('') || '<tr><td colspan="4" class="text-muted">Nenhuma matrícula.</td></tr>';

    // Disciplinas disponíveis
    const idsMatriculados = matriculas.map(m => m.disciplina_id);
    document.getElementById('tabelaDisciplinas').innerHTML = disciplinas.map(d => {
      const podeMatricular = aberto && d.status === 'aberta' && !d.estaLotada() && !idsMatriculados.includes(d.id);
      return `
      <tr>
        <td>${d.nome}</td>
        <td>${d.curso}</td>
        <td>${d.professor}</td>
        <td>${d.inscritos}/${Disciplina.MAX_ALUNOS}</td>
        <td>${d.estaLotada() ? '<span class="badge bg-danger">Lotada</span>' : badgeStatus(d.status)}</td>
        <td>
          ${idsMatriculados.includes(d.id) ? '<span class="text-success">Matriculado</span>' : ''}
          ${podeMatricular ? `
            <button class="btn btn-sm btn-primary" onclick="matricular(${d.id}, 'obrigatoria')">Obrigatória</button>
            <button class="btn btn-sm btn-outline-primary" onclick="matricular(${d.id}, 'optativa')">Optativa</button>` : ''}
        </td>
      </tr>`;
    }).join('') || '<tr><td colspan="6" class="text-muted">Nenhuma disciplina neste semestre.</td></tr>';
  } catch (e) {
    erro(e);
  }
}

async function matricular(disciplinaId, tipo) {
  try {
    const disciplina = disciplinas.find(d => d.id === disciplinaId);
    await aluno.matricular(disciplina, tipo, periodo);
    mostrarMensagem(`Matrícula em "${disciplina.nome}" realizada! Sistema de cobranças notificado.`);
    await carregar();
  } catch (e) {
    erro(e);
  }
}

async function cancelar(matriculaId) {
  if (!confirm('Deseja cancelar esta matrícula?')) return;
  try {
    await aluno.cancelarMatricula(matriculaId, periodo);
    mostrarMensagem('Matrícula cancelada. Sistema de cobranças notificado.');
    await carregar();
  } catch (e) {
    erro(e);
  }
}

iniciar();
