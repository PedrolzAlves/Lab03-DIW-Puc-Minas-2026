// =====================================================================
// Classes do sistema (seguem o Diagrama de Classes do README)
// =====================================================================

// ----------------------------- Usuario --------------------------------
class Usuario {
  constructor(dados = {}) {
    this.id = dados.id;
    this.nome = dados.nome;
    this.email = dados.email;
    this.tipo = dados.tipo; // 'aluno' | 'professor' | 'secretaria'
  }

  // Login com e-mail e senha (Supabase Auth)
  static async login(email, senha) {
    const { error } = await db.auth.signInWithPassword({ email, password: senha });
    if (error) throw new Error('E-mail ou senha inválidos.');
    return Usuario.usuarioLogado();
  }

  static async logout() {
    await db.auth.signOut();
    window.location.href = 'index.html';
  }

  // Retorna um objeto Aluno, Professor ou Secretaria de acordo com o perfil
  static async usuarioLogado() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return null;

    const { data } = await db.from('perfis').select('*').eq('id', session.user.id).maybeSingle();
    if (!data) return null;

    if (data.tipo === 'aluno') return new Aluno(data);
    if (data.tipo === 'professor') return new Professor(data);
    return new Secretaria(data);
  }

  // Protege a página: só entra o tipo de usuário informado
  static async exigir(tipo) {
    const usuario = await Usuario.usuarioLogado();
    if (!usuario || usuario.tipo !== tipo) {
      window.location.href = 'index.html';
      return null;
    }
    document.getElementById('nomeUsuario').textContent = usuario.nome;
    return usuario;
  }
}

// ------------------------------ Aluno ---------------------------------
class Aluno extends Usuario {
  constructor(dados = {}) {
    super(dados);
    this.curso_id = dados.curso_id;
  }

  async listarMatriculas(semestre) {
    const { data, error } = await db.from('matriculas')
      .select('*, disciplina:disciplinas!disciplina_id(nome, semestre, status)')
      .eq('aluno_id', this.id);
    if (error) throw error;
    return data
      .filter(m => m.disciplina.semestre === semestre)
      .map(m => new Matricula(m));
  }

  async matricular(disciplina, tipo, periodo) {
    if (!periodo || !periodo.estaAberto()) throw new Error('O período de matrículas está fechado.');
    if (disciplina.status !== 'aberta') throw new Error('Esta disciplina não está aberta para matrícula.');

    const inscritos = await disciplina.contarInscritos();
    if (inscritos >= Disciplina.MAX_ALUNOS) throw new Error('Disciplina lotada (60 alunos). Inscrições encerradas.');

    const minhas = await this.listarMatriculas(periodo.semestre);
    if (minhas.some(m => m.disciplina_id === disciplina.id)) throw new Error('Você já está matriculado nesta disciplina.');

    const limite = tipo === 'obrigatoria' ? Matricula.MAX_OBRIGATORIAS : Matricula.MAX_OPTATIVAS;
    if (minhas.filter(m => m.tipo === tipo).length >= limite) {
      throw new Error(`Limite de ${limite} disciplinas ${tipo === 'obrigatoria' ? 'obrigatórias' : 'optativas'} atingido.`);
    }

    const { error } = await db.from('matriculas').insert({ aluno_id: this.id, disciplina_id: disciplina.id, tipo });
    if (error) throw error;

    await SistemaCobranca.notificar(this, periodo.semestre);
  }

  async cancelarMatricula(matriculaId, periodo) {
    if (!periodo || !periodo.estaAberto()) throw new Error('O período de matrículas está fechado.');

    const { error } = await db.from('matriculas').delete().eq('id', matriculaId);
    if (error) throw error;

    await SistemaCobranca.notificar(this, periodo.semestre);
  }
}

// ---------------------------- Professor -------------------------------
class Professor extends Usuario {
  async listarDisciplinas() {
    const { data, error } = await db.from('disciplinas')
      .select('*, curso:cursos!curso_id(nome)')
      .eq('professor_id', this.id)
      .order('semestre', { ascending: false });
    if (error) throw error;
    return data.map(d => new Disciplina(d));
  }

  async listarAlunos(disciplinaId) {
    const { data, error } = await db.from('matriculas')
      .select('tipo, aluno:perfis!aluno_id(nome, email)')
      .eq('disciplina_id', disciplinaId);
    if (error) throw error;
    return data;
  }
}

// ---------------------------- Secretaria ------------------------------
class Secretaria extends Usuario {
  // Usuários (alunos e professores)
  async cadastrarUsuario(nome, email, senha, tipo, cursoId) {
    // Cliente temporário: cria a conta sem deslogar a secretaria
    const temp = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, storageKey: 'cadastro-temp' }
    });
    const { error } = await temp.auth.signUp({
      email,
      password: senha,
      options: { data: { nome, tipo, curso_id: cursoId || '' } }
    });
    if (error) throw error;
  }

  async listarUsuarios() {
    const { data, error } = await db.from('perfis').select('*, curso:cursos!curso_id(nome)').order('nome');
    if (error) throw error;
    return data;
  }

  async removerUsuario(id) {
    const { error } = await db.from('perfis').delete().eq('id', id);
    if (error) throw error;
  }

  // Cursos
  async criarCurso(nome, creditos) {
    const { error } = await db.from('cursos').insert({ nome, creditos });
    if (error) throw error;
  }

  async removerCurso(id) {
    const { error } = await db.from('cursos').delete().eq('id', id);
    if (error) throw error;
  }

  // Disciplinas (currículo do semestre)
  async criarDisciplina(nome, semestre, cursoId, professorId) {
    const { error } = await db.from('disciplinas').insert({
      nome, semestre, curso_id: cursoId, professor_id: professorId || null
    });
    if (error) throw error;
  }

  async removerDisciplina(id) {
    const { error } = await db.from('disciplinas').delete().eq('id', id);
    if (error) throw error;
  }

  // Período de matrículas
  async abrirPeriodo(semestre, dataInicio, dataFim) {
    const { error } = await db.from('periodos_matricula').insert({ semestre, data_inicio: dataInicio, data_fim: dataFim });
    if (error) throw error;
  }

  // Ao encerrar: disciplina com 3+ alunos fica ATIVA, senão é CANCELADA
  async encerrarPeriodo(periodo) {
    const disciplinas = await Disciplina.listar(periodo.semestre);
    for (const d of disciplinas) {
      const status = d.inscritos >= Disciplina.MIN_ALUNOS ? 'ativa' : 'cancelada';
      await db.from('disciplinas').update({ status }).eq('id', d.id);
    }
    const { error } = await db.from('periodos_matricula').update({ encerrado: true }).eq('id', periodo.id);
    if (error) throw error;
  }

  async listarCobrancas() {
    const { data, error } = await db.from('cobrancas')
      .select('*, aluno:perfis!aluno_id(nome)')
      .order('notificado_em', { ascending: false });
    if (error) throw error;
    return data;
  }
}

// ------------------------------ Curso ---------------------------------
class Curso {
  constructor(dados = {}) {
    this.id = dados.id;
    this.nome = dados.nome;
    this.creditos = dados.creditos;
  }

  static async listar() {
    const { data, error } = await db.from('cursos').select('*').order('nome');
    if (error) throw error;
    return data.map(c => new Curso(c));
  }
}

// ---------------------------- Disciplina ------------------------------
class Disciplina {
  static MIN_ALUNOS = 3;
  static MAX_ALUNOS = 60;

  constructor(dados = {}) {
    this.id = dados.id;
    this.nome = dados.nome;
    this.semestre = dados.semestre;
    this.curso_id = dados.curso_id;
    this.professor_id = dados.professor_id;
    this.status = dados.status;
    this.curso = dados.curso?.nome || '-';
    this.professor = dados.professor?.nome || 'A definir';
    this.inscritos = dados.matriculas?.[0]?.count ?? 0;
  }

  static async listar(semestre) {
    let consulta = db.from('disciplinas')
      .select('*, curso:cursos!curso_id(nome), professor:perfis!professor_id(nome), matriculas(count)')
      .order('nome');
    if (semestre) consulta = consulta.eq('semestre', semestre);

    const { data, error } = await consulta;
    if (error) throw error;
    return data.map(d => new Disciplina(d));
  }

  async contarInscritos() {
    const { count, error } = await db.from('matriculas')
      .select('*', { count: 'exact', head: true })
      .eq('disciplina_id', this.id);
    if (error) throw error;
    return count;
  }

  estaLotada() {
    return this.inscritos >= Disciplina.MAX_ALUNOS;
  }
}

// ----------------------------- Matricula ------------------------------
class Matricula {
  static MAX_OBRIGATORIAS = 4;
  static MAX_OPTATIVAS = 2;

  constructor(dados = {}) {
    this.id = dados.id;
    this.aluno_id = dados.aluno_id;
    this.disciplina_id = dados.disciplina_id;
    this.tipo = dados.tipo; // 'obrigatoria' | 'optativa'
    this.disciplina = dados.disciplina;
  }
}

// ------------------------- PeriodoMatricula ---------------------------
class PeriodoMatricula {
  constructor(dados = {}) {
    this.id = dados.id;
    this.semestre = dados.semestre;
    this.data_inicio = dados.data_inicio;
    this.data_fim = dados.data_fim;
    this.encerrado = dados.encerrado;
  }

  // Período mais recente cadastrado
  static async atual() {
    const { data, error } = await db.from('periodos_matricula')
      .select('*').order('id', { ascending: false }).limit(1).maybeSingle();
    if (error) throw error;
    return data ? new PeriodoMatricula(data) : null;
  }

  estaAberto() {
    const hoje = new Date().toLocaleDateString('sv-SE'); // formato AAAA-MM-DD
    return !this.encerrado && hoje >= this.data_inicio && hoje <= this.data_fim;
  }
}

// ------------------------- SistemaCobranca ----------------------------
// Simula o sistema externo de cobranças: é notificado sempre que o aluno
// se matricula ou cancela uma matrícula no semestre.
class SistemaCobranca {
  static VALOR_POR_DISCIPLINA = 500;

  static async notificar(aluno, semestre) {
    const matriculas = await aluno.listarMatriculas(semestre);
    const qtd = matriculas.length;
    const { error } = await db.from('cobrancas').upsert({
      aluno_id: aluno.id,
      semestre,
      qtd_disciplinas: qtd,
      valor: qtd * SistemaCobranca.VALOR_POR_DISCIPLINA,
      notificado_em: new Date().toISOString()
    }, { onConflict: 'aluno_id,semestre' });
    if (error) throw error;
  }

  static async consultar(aluno, semestre) {
    const { data, error } = await db.from('cobrancas')
      .select('*').eq('aluno_id', aluno.id).eq('semestre', semestre).maybeSingle();
    if (error) throw error;
    return data;
  }
}
