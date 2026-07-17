// Utilitários Compartilhados
function formatData(dataISO) {
    if (!dataISO) return '';
    const [ano, mes, dia] = dataISO.split('-');
    return `${dia}/${mes}/${ano}`;
}

function calcularStatusValidade(validade) {
    const hoje = new Date();
    hoje.setHours(0,0,0,0);
    const dataValidade = new Date(validade + 'T00:00:00'); 
    
    const diffTime = dataValidade - hoje;
    const diffDias = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDias < 0) return { label: 'Vencido', class: 'red', dias: diffDias };
    if (diffDias === 0) return { label: 'Vence Hoje', class: 'orange', dias: 0 };
    if (diffDias <= 7) return { label: `Vence em ${diffDias} dias`, class: 'orange', dias: diffDias };
    if (diffDias <= 30) return { label: `Vence em ${diffDias} dias`, class: 'yellow', dias: diffDias };
    return { label: 'Normal', class: 'green', dias: diffDias };
}

// Verifica se é admin (temporariamente ignorado na tela de produtos para você testar)
async function isUserAdmin() {
    try {
        const { data: { user } } = await window.supabase.auth.getUser();
        return user?.user_metadata?.role === 'admin';
    } catch (e) {
        return false;
    }
}