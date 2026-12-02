// Configuração do Supabase
// Pegue esses valores em: Supabase > Project Settings > API
const SUPABASE_URL = 'https://fpmgyevelsvvyescnalu.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZwbWd5ZXZlbHN2dnllc2NuYWx1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNjY4NDcsImV4cCI6MjExMTc0Mjg0N30.0cYkSTOyeGrGyYvrqqMoQuUFz6TIcO96yq0ck2K2yKE';

// Cliente principal (usado em todo o sistema)
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Funções utilitárias de interface
function mostrarMensagem(texto, tipo = 'success') {
  const area = document.getElementById('mensagem');
  if (!area) return alert(texto);
  area.innerHTML = `<div class="alert alert-${tipo} alert-dismissible fade show">${texto}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}

function erro(e) {
  console.error(e);
  mostrarMensagem(e.message || e, 'danger');
}

// '2027-01-31' -> '31/01/2027'
function dataBR(data) {
  return data ? data.split('-').reverse().join('/') : '';
}

function badgeStatus(status) {
  const cores = { aberta: 'bg-info text-dark', ativa: 'bg-success', cancelada: 'bg-danger' };
  return `<span class="badge ${cores[status] || 'bg-secondary'}">${status}</span>`;
}
