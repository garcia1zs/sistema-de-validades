let produtosData = [];
let sortCol = '';
let sortAsc = true;

document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('produtosTable')) return;
    
    await carregarProdutos();

    document.getElementById('searchInput').addEventListener('input', renderTable);
    document.getElementById('filterStatus').addEventListener('change', renderTable);
    
    // Configurar Importação Excel
    const importExcelBtn = document.getElementById('importExcel');
    if (importExcelBtn) importExcelBtn.addEventListener('change', importExcel);
});

// --- LER PRODUTOS ---
async function carregarProdutos() {
    try {
        const { data, error } = await window.supabase.from('produtos').select('*').order('validade', { ascending: true });
        if (error) throw error;
        
        produtosData = data;
        renderTable();
    } catch (err) {
        console.error("Erro ao carregar:", err);
        alert('Erro ao carregar produtos: ' + err.message);
    }
}

// --- RENDERIZAR TABELA ---
function renderTable() {
    const tbody = document.getElementById('tableBody');
    const search = document.getElementById('searchInput').value.toLowerCase();
    const filter = document.getElementById('filterStatus').value;

    tbody.innerHTML = '';

    let filtrados = produtosData.filter(p => 
        (p.nome.toLowerCase().includes(search) || p.categoria.toLowerCase().includes(search))
    );

    filtrados = filtrados.filter(p => {
        const status = calcularStatusValidade(p.validade);
        if (filter === 'all') return true;
        if (filter === 'expired' && status.class === 'red') return true;
        if (filter === 'today' && status.dias === 0) return true;
        if (filter === '7days' && status.dias > 0 && status.dias <= 7) return true;
        if (filter === '30days' && status.dias > 7 && status.dias <= 30) return true;
        if (filter === 'good' && status.class === 'green') return true;
        return false;
    });

    filtrados.forEach(p => {
        const status = calcularStatusValidade(p.validade);
        const tr = document.createElement('tr');
        
        // Botões de Ação (A Lixeira agora vai aparecer para você!)
        const acoesHtml = `
            <button class="btn-icon" title="Editar" onclick="editProduto('${p.id}')"><i class="ph ph-pencil-simple"></i></button>
            <button class="btn-icon" title="Duplicar" onclick="duplicarProduto('${p.id}')"><i class="ph ph-copy"></i></button>
            <button class="btn-icon" title="Excluir" onclick="deleteProduto('${p.id}')"><i class="ph ph-trash text-red" style="color: #EF4444;"></i></button>
        `;

        tr.innerHTML = `
            <td><strong>${p.nome}</strong></td>
            <td>${p.categoria}</td>
            <td>${p.quantidade} ${p.unidade}</td>
            <td>${formatData(p.validade)}</td>
            <td><span class="badge ${status.class}">${status.label}</span></td>
            <td>${acoesHtml}</td>
        `;
        tbody.appendChild(tr);
    });
}

function sortTable(col) {
    if (sortCol === col) sortAsc = !sortAsc;
    else { sortCol = col; sortAsc = true; }

    produtosData.sort((a, b) => {
        let valA = a[col], valB = b[col];
        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
    });
    renderTable();
}

// ==========================================
// CRUD (CRIAR, EDITAR, EXCLUIR, DUPLICAR)
// ==========================================
function openModal() {
    document.getElementById('formProduto').reset();
    document.getElementById('prodId').value = '';
    document.getElementById('modalTitle').textContent = 'Cadastrar Produto';
    document.getElementById('modalProduto').classList.add('show');
}

function closeModal() {
    document.getElementById('modalProduto').classList.remove('show');
}

// Salvar / Adicionar Produto
document.getElementById('formProduto')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('prodId').value;
    const produto = {
        nome: document.getElementById('prodNome').value,
        categoria: document.getElementById('prodCategoria').value,
        quantidade: parseFloat(document.getElementById('prodQtd').value),
        unidade: document.getElementById('prodUnidade').value,
        validade: document.getElementById('prodValidade').value,
        observacoes: document.getElementById('prodObs').value
    };

    try {
        if (id) {
            await window.supabase.from('produtos').update(produto).eq('id', id);
            alert("Produto atualizado com sucesso!");
        } else {
            await window.supabase.from('produtos').insert([produto]);
            alert("Produto cadastrado com sucesso!");
        }
        closeModal();
        carregarProdutos();
    } catch (err) {
        alert("Erro ao salvar: " + err.message);
    }
});

// Abrir Edição
function editProduto(id) {
    const p = produtosData.find(x => x.id === id);
    if(!p) return;
    document.getElementById('prodId').value = p.id;
    document.getElementById('prodNome').value = p.nome;
    document.getElementById('prodCategoria').value = p.categoria;
    document.getElementById('prodQtd').value = p.quantidade;
    document.getElementById('prodUnidade').value = p.unidade;
    document.getElementById('prodValidade').value = p.validade;
    document.getElementById('prodObs').value = p.observacoes;
    document.getElementById('modalTitle').textContent = 'Editar Produto';
    document.getElementById('modalProduto').classList.add('show');
}

// --- FUNÇÃO DE EXCLUIR PRODUTO ---
async function deleteProduto(id) {
    const confirmacao = confirm('Tem certeza que deseja EXCLUIR este produto permanentemente?');
    
    if(confirmacao) {
        try {
            // Deleta o produto do banco de dados
            const { error } = await window.supabase.from('produtos').delete().eq('id', id);
            if (error) throw error;
            
            // Recarrega a tabela para o produto sumir da tela
            carregarProdutos();
        } catch (err) {
            console.error("Erro ao excluir: ", err);
            alert("Erro ao excluir o produto: " + err.message);
        }
    }
}

// --- FUNÇÃO DE DUPLICAR PRODUTO ---
async function duplicarProduto(id) {
    const p = produtosData.find(x => x.id === id);
    if(!p) return;
    
    const confirmacao = confirm(`Deseja duplicar o produto "${p.nome}"?`);
    if (confirmacao) {
        try {
            const { id: _, created_at, updated_at, ...novoProduto } = p;
            novoProduto.nome += " (Cópia)";
            
            await window.supabase.from('produtos').insert([novoProduto]);
            carregarProdutos();
        } catch (err) {
            alert("Erro ao duplicar: " + err.message);
        }
    }
}

// ==========================================
// EXPORTAÇÃO / IMPORTAÇÃO
// ==========================================
function exportExcel() {
    const data = produtosData.map(p => ({
        Nome: p.nome, Categoria: p.categoria, 
        Quantidade: p.quantidade, Unidade: p.unidade, 
        Validade: formatData(p.validade), Observacoes: p.observacoes
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Produtos");
    XLSX.writeFile(wb, "Estoque_ERP.xlsx");
}

function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text("Relatório de Estoque - ERP", 14, 15);
    
    const head = [["Nome", "Categoria", "Qtd", "Unidade", "Validade"]];
    const body = produtosData.map(p => [p.nome, p.categoria, p.quantidade, p.unidade, formatData(p.validade)]);
    
    doc.autoTable({ head: head, body: body, startY: 20 });
    doc.save("Estoque_ERP.pdf");
}

function importExcel(e) {
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = async function(e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, {type: 'array'});
        const firstSheet = workbook.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet]);
        alert(rows.length + " produtos lidos da planilha (Lógica de inserção pronta para ser mapeada).");
    };
    reader.readAsArrayBuffer(file);
}