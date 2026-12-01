// Traz os dados do endereço antigo (bwernerdev.github.io) para o novo. O navegador separa os
// dados por endereço: o antigo abre numa janela (migrar.html) e manda tudo por postMessage.
// Só aparece no endereço novo.
const ANTIGO = 'https://bwernerdev.github.io';
const NOVO = 'https://controladoria-cds.github.io';
const BANCO = 'dashboard-compras';
const LOJA = 'importacoes'; // keyPath "tipo": a chave vem dentro do valor
const PREFIXO = 'dashboard-compras:';

function gravarBanco(registros) {
  return new Promise((resolver) => {
    const req = indexedDB.open(BANCO, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(LOJA, { keyPath: 'tipo' });
    req.onerror = () => resolver(0);
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction(LOJA, 'readwrite');
      registros.forEach((r) => tx.objectStore(LOJA).put(r));
      tx.oncomplete = () => { db.close(); resolver(registros.length); };
      tx.onabort = () => { db.close(); resolver(0); };
    };
  });
}

export function ligarMigracao(botao) {
  if (!botao || globalThis.location?.origin !== NOVO) return;
  botao.hidden = false;
  botao.addEventListener('click', () => {
    if (botao.disabled) return;
    if (!confirm('Trazer os dados do endereço antigo? Itens com o mesmo nome são substituídos; o resto fica como está.')) return;
    botao.disabled = true;
    const janela = window.open(`${ANTIGO}/dashboard-compras/migrar.html`, 'migrar-compras', 'width=420,height=320');
    if (!janela) { botao.disabled = false; alert('O navegador bloqueou a janela. Libere pop-ups para este site e tente de novo.'); return; }
    const limite = setTimeout(() => {
      botao.disabled = false;
      window.removeEventListener('message', ouvir);
      alert('Não recebi os dados do endereço antigo. Tente de novo.');
    }, 15000);
    async function ouvir(ev) {
      if (ev.origin !== ANTIGO || ev.source !== janela) return;
      const d = ev.data;
      if (!d || d.tipo !== 'dashboard-compras:dados' || !Array.isArray(d.banco) || typeof d.local !== 'object' || !d.local) return;
      clearTimeout(limite);
      window.removeEventListener('message', ouvir);
      botao.disabled = false;
      const n = await gravarBanco(d.banco.filter((r) => r && typeof r.tipo === 'string' && /^[\w-]{1,40}$/.test(r.tipo)));
      let m = 0;
      for (const [k, v] of Object.entries(d.local)) {
        if (!k.startsWith(PREFIXO) || typeof v !== 'string' || v.length > 1_000_000) continue;
        try { localStorage.setItem(k, v); m++; } catch { /* modo privado */ }
      }
      try { janela.close(); } catch { /* já fechada */ }
      if (n === 0 && d.banco.length > 0) alert('Não consegui gravar as bases importadas neste navegador. Só as preferências foram trazidas.');
      else alert(n + m ? 'Pronto: dados trazidos. A página vai recarregar.' : 'O endereço antigo não tinha dados para trazer.');
      if (n + m) location.reload();
    }
    window.addEventListener('message', ouvir);
  });
}
