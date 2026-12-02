// Página do professor: vê os alunos matriculados em cada disciplina
async function iniciar() {
  const professor = await Usuario.exigir('professor');
  if (!professor) return;

  try {
    const disciplinas = await professor.listarDisciplinas();
    if (disciplinas.length === 0) {
      document.getElementById('disciplinas').innerHTML =
        '<p class="text-muted">Nenhuma disciplina atribuída a você.</p>';
      return;
    }

    let html = '';
    for (const d of disciplinas) {
      const alunos = await professor.listarAlunos(d.id);
      html += `
        <div class="card mb-3">
          <div class="card-header d-flex justify-content-between">
            <span><strong>${d.nome}</strong> · ${d.curso} · ${d.semestre}</span>
            <span>${badgeStatus(d.status)} <span class="badge bg-dark">${alunos.length} aluno(s)</span></span>
          </div>
          <div class="card-body p-0">
            <table class="table mb-0">
              <thead><tr><th>Aluno</th><th>E-mail</th><th>Tipo</th></tr></thead>
              <tbody>
                ${alunos.map(a => `
                  <tr>
                    <td>${a.aluno.nome}</td>
                    <td>${a.aluno.email}</td>
                    <td>${a.tipo === 'obrigatoria' ? 'Obrigatória' : 'Optativa'}</td>
                  </tr>`).join('') || '<tr><td colspan="3" class="text-muted">Nenhum aluno matriculado.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>`;
    }
    document.getElementById('disciplinas').innerHTML = html;
  } catch (e) {
    erro(e);
  }
}

iniciar();
