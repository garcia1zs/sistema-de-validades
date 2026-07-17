document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('categoryChart')) return;

    const { data: produtos, error } = await supabase.from('produtos').select('*');
    if (error) { console.error(error); return; }

    let total = 0, vencidos = 0, dias7 = 0, dias30 = 0;
    const categoriasCount = {};
    const statusCount = { red: 0, orange: 0, yellow: 0, green: 0 };

    produtos.forEach(p => {
        total += Number(p.quantidade);
        const status = calcularStatusValidade(p.validade);
        
        if (status.class === 'red') vencidos++;
        if (status.class === 'orange') dias7++;
        if (status.class === 'yellow') dias30++;
        
        statusCount[status.class]++;
        categoriasCount[p.categoria] = (categoriasCount[p.categoria] || 0) + 1;
    });

    document.getElementById('totalProdutos').textContent = produtos.length;
    document.getElementById('totalVencidos').textContent = vencidos;
    document.getElementById('total7Dias').textContent = dias7;
    document.getElementById('total30Dias').textContent = dias30;

    // Renderizar Gráficos
    const ctxCat = document.getElementById('categoryChart').getContext('2d');
    new Chart(ctxCat, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categoriasCount),
            datasets: [{
                data: Object.values(categoriasCount),
                backgroundColor: ['#C62828', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#8B5CF6']
            }]
        }
    });

    const ctxStat = document.getElementById('statusChart').getContext('2d');
    new Chart(ctxStat, {
        type: 'bar',
        data: {
            labels: ['Vencidos', 'Até 7 Dias', 'Até 30 Dias', 'Normais'],
            datasets: [{
                label: 'Qtd de Produtos',
                data: [statusCount.red, statusCount.orange, statusCount.yellow, statusCount.green],
                backgroundColor: ['#EF4444', '#F97316', '#EAB308', '#22C55E']
            }]
        }
    });
});