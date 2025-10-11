// Enhanced Kanban Insumos System
class KanbanSystem {
    constructor() {
        this.products = JSON.parse(localStorage.getItem('kanbanProducts')) || [];
        this.filteredProducts = [];
        this.currentFilter = 'all';
        this.sortColumn = '';
        this.sortDirection = 'asc';
        this.currentPage = 1;
        this.itemsPerPage = 20;
        this.pendingAction = null;
        // Quando true, usa API em vez de localStorage
        this.backend = false;
        // ID do item que está sendo editado (se houver)
        this.editingId = null;
        
        // DOM Elements
        this.elements = {
            productsTableBody: document.getElementById('productsTableBody'),
            searchInput: document.getElementById('searchInput'),
            notification: document.getElementById('notification'),
            installBtn: document.getElementById('installBtn'),
            loadingSpinner: document.getElementById('loadingSpinner'),
            confirmModal: document.getElementById('confirmModal'),
            modalTitle: document.getElementById('modalTitle'),
            modalText: document.getElementById('modalText'),
            confirmBtn: document.getElementById('confirmBtn'),
            csvFileInput: document.getElementById('csvFileInput'),
            
            // Stats
            totalProductsEl: document.getElementById('totalProductsValue'),
            totalWeightEl: document.getElementById('totalWeightValue'),
            expiredProductsEl: document.getElementById('expiredProductsValue'),
            expiringSoonEl: document.getElementById('expiringSoonValue'),
            
            // Pagination
            pageInfo: document.getElementById('pageInfo'),
            prevBtn: document.getElementById('prevBtn'),
            nextBtn: document.getElementById('nextBtn'),
            
            // Form elements
            produto: document.getElementById('produto'),
            op: document.getElementById('op'),
            lote: document.getElementById('lote'),
            quantidade: document.getElementById('quantidade'),
            fabricacao: document.getElementById('fabricacao'),
            validade: document.getElementById('validade'),
            informacao: document.getElementById('informacao'),
            observacoes: document.getElementById('observacoes')
        };
        
        this.init();
    }
    
    async init() {
        this.setupEventListeners();
        this.setCurrentDate();
        await this.loadProducts();
        this.renderProducts();
        this.updateStats();
        this.setupPWA();
        this.hideLoading();
    }
    
    hideLoading() {
        setTimeout(() => {
            if (this.elements.loadingSpinner) {
                this.elements.loadingSpinner.style.display = 'none';
            }
        }, 1000);
    }
    
    async request(method, path, body) {
        const res = await fetch(path, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: body ? JSON.stringify(body) : undefined,
        });
        const text = await res.text();
        let data;
        try { data = text ? JSON.parse(text) : undefined; } catch { data = { raw: text }; }
        if (!res.ok) {
            const msg = data && typeof data === 'object' ? (data.error || JSON.stringify(data)) : `HTTP ${res.status}`;
            const issues = data && data.issues ? ` issues=${JSON.stringify(data.issues)}` : '';
            throw new Error(`HTTP ${res.status}: ${msg}${issues}`);
        }
        return data;
    }

    async loadProducts() {
        try {
            // Usa a API paginada; para a tela, buscamos a primeira página com um limite maior
            const resp = await this.request('GET', '/api/products?status=active&page=1&limit=100');
            if (resp && resp.success && resp.data && Array.isArray(resp.data.items)) {
                this.products = resp.data.items.map(p => ({
                    id: p.id,
                    produto: p.name,
                    op: p.op || '',
                    lote: p.batch,
                    quantidade: Number(p.quantity) || 0,
                    fabricacao: p.manufactureDate ? new Date(p.manufactureDate).toISOString().slice(0,10) : '',
                    validade: p.expiryDate ? new Date(p.expiryDate).toISOString().slice(0,10) : '',
                    informacao: p.information || '',
                    observacoes: p.notes || '',
                    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString(),
                    updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : new Date().toISOString(),
                }));
                this.backend = true;
                // Migração: se a API estiver vazia mas houver dados locais, enviar para o servidor
                try {
                    const local = JSON.parse(localStorage.getItem('kanbanProducts') || '[]');
                    if (Array.isArray(local) && local.length > 0 && this.products.length === 0) {
                        for (const lp of local) {
                            const payload = {
                                name: lp.produto,
                                op: lp.op || null,
                                batch: lp.lote,
                                quantity: Number(lp.quantidade) || 0,
                                manufactureDate: lp.fabricacao || null,
                                expiryDate: lp.validade,
                                information: lp.informacao || null,
                                notes: lp.observacoes || null,
                            };
                            try {
                                await this.request('POST', '/api/products', payload);
                            } catch (e) {
                                // Se falhar algum item, mantém no localStorage
                                console.warn('Falha ao migrar item do localStorage para API', e);
                            }
                        }
                        // Recarrega da API após migração
                        const again = await this.request('GET', '/api/products?status=active&page=1&limit=100');
                        if (again && again.success && again.data && Array.isArray(again.data.items)) {
                            this.products = again.data.items.map(p => ({
                                id: p.id,
                                produto: p.name,
                                op: p.op || '',
                                lote: p.batch,
                                quantidade: Number(p.quantity) || 0,
                                fabricacao: p.manufactureDate ? new Date(p.manufactureDate).toISOString().slice(0,10) : '',
                                validade: p.expiryDate ? new Date(p.expiryDate).toISOString().slice(0,10) : '',
                                informacao: p.information || '',
                                observacoes: p.notes || '',
                                createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString(),
                                updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : new Date().toISOString(),
                            }));
                            // Limpa o localStorage após migrar com sucesso
                            localStorage.removeItem('kanbanProducts');
                            localStorage.removeItem('kanbanLastSave');
                            this.showNotification('Dados locais migrados para o servidor.', 'success');
                        }
                        // Se ainda estiver vazio após tentativa de migração, exibe dados locais na UI
                        if (this.products.length === 0) {
                            this.products = local;
                            this.backend = false; // trabalhar em modo local até próxima tentativa
                        }
                    }
                } catch (mErr) {
                    console.warn('Falha na migração local->API', mErr);
                    // Exibe local caso API vazia e migração falhou
                    const local = JSON.parse(localStorage.getItem('kanbanProducts') || '[]');
                    if (Array.isArray(local) && local.length > 0 && this.products.length === 0) {
                        this.products = local;
                        this.backend = false;
                    }
                }
                // não retorna aqui — segue fluxo para renderizar
            }
        } catch (e) {
            // fallback para localStorage
            this.backend = false;
            const local = JSON.parse(localStorage.getItem('kanbanProducts') || '[]');
            if (Array.isArray(local)) {
                this.products = local;
            }
        }
    }
    
    setupEventListeners() {
        // Search functionality
        if (this.elements.searchInput) {
            this.elements.searchInput.addEventListener('input', 
                this.debounce(() => this.filterProducts(), 300));
        }
        
        // Form validation
        const requiredFields = ['produto', 'lote', 'quantidade', 'validade'];
        requiredFields.forEach(field => {
            if (this.elements[field]) {
                this.elements[field].addEventListener('blur', () => this.validateField(field));
            }
        });
        
        // Enter key to add product
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.target.closest('.add-form')) {
                e.preventDefault();
                this.addProduct();
            }
        });
        
        // CSV import
        if (this.elements.csvFileInput) {
            this.elements.csvFileInput.addEventListener('change', (e) => {
                this.handleCSVImport(e);
            });
        }
        
        // Modal close on background click
        if (this.elements.confirmModal) {
            this.elements.confirmModal.addEventListener('click', (e) => {
                if (e.target === this.elements.confirmModal) {
                    this.closeModal();
                }
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 's':
                        e.preventDefault();
                        this.exportData();
                        break;
                    case 'n':
                        e.preventDefault();
                        if (this.elements.produto) {
                            this.elements.produto.focus();
                        }
                        break;
                }
            }
        });
    }
    
    validateField(fieldName) {
        const field = this.elements[fieldName];
        if (!field) return true;
        
        const value = field.value.trim();
        
        field.classList.remove('error');
        
        if (!value && field.hasAttribute('required')) {
            field.classList.add('error');
            return false;
        }
        
        // Specific validations
        if (fieldName === 'quantidade' && value <= 0) {
            field.classList.add('error');
            return false;
        }
        
        if (fieldName === 'validade' && value) {
            const today = new Date();
            const validityDate = new Date(value);
            if (validityDate < today.setMonth(today.getMonth() - 60)) { // 5 years in the past
                field.classList.add('error');
                this.showNotification('Data de validade muito antiga', 'warning');
                return false;
            }
        }
        
        return true;
    }
    
    setCurrentDate() {
        const today = new Date();
        const formattedDate = today.toISOString().substr(0, 10);
        const currentDateEl = document.getElementById('currentDate');
        if (currentDateEl) {
            currentDateEl.value = formattedDate;
        }
    }
    
    async addProduct() {
        // Validate all required fields
        const requiredFields = ['produto', 'lote', 'quantidade', 'validade'];
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        if (!isValid) {
            this.showNotification('Preencha todos os campos obrigatórios corretamente', 'error');
            return;
        }
        
        // Check for duplicate lot
        const lote = this.elements.lote.value.trim();
        if (this.products.some(p => p.lote.toLowerCase() === lote.toLowerCase())) {
            this.showNotification('Já existe um produto com este lote', 'warning');
            return;
        }
        
        // Create new product (form values)
        const localProduct = {
            id: Date.now() + Math.random(),
            produto: this.elements.produto.value.trim(),
            op: this.elements.op.value.trim(),
            lote: this.elements.lote.value.trim(),
            quantidade: parseFloat(this.elements.quantidade.value),
            fabricacao: this.elements.fabricacao.value,
            validade: this.elements.validade.value,
            informacao: this.elements.informacao.value,
            observacoes: this.elements.observacoes.value.trim(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (this.backend && !this.editingId) {
            try {
                const payload = {
                    name: localProduct.produto,
                    op: localProduct.op || null,
                    batch: localProduct.lote,
                    quantity: localProduct.quantidade,
                    manufactureDate: localProduct.fabricacao || null,
                    expiryDate: localProduct.validade,
                    information: localProduct.informacao || null,
                    notes: localProduct.observacoes || null,
                };
                const data = await this.request('POST', '/api/products', payload);
                const p = data && data.success ? data.data : data.product || data;
                const mapped = {
                    id: p.id,
                    produto: p.name,
                    op: p.op || '',
                    lote: p.batch,
                    quantidade: Number(p.quantity) || 0,
                    fabricacao: p.manufactureDate ? new Date(p.manufactureDate).toISOString().slice(0,10) : '',
                    validade: p.expiryDate ? new Date(p.expiryDate).toISOString().slice(0,10) : '',
                    informacao: p.information || '',
                    observacoes: p.notes || '',
                    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString(),
                    updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : new Date().toISOString(),
                };
                this.products.unshift(mapped);
            } catch (e) {
                const msg = (e && e.message) ? String(e.message) : 'Falha no salvamento';
                // Se for erro de validação/regra (HTTP 400), não salva local para não mascarar problemas
                if (msg.includes('HTTP 400')) {
                    this.showNotification(`Erro de validação: ${msg}`, 'error');
                    // mantém backend=true para próximas tentativas
                } else {
                    // Falha de rede/servidor: salva local como fallback
                    this.showNotification('Falha ao salvar no servidor. Usando armazenamento local.', 'warning');
                    this.backend = false;
                    this.products.unshift(localProduct);
                    this.saveData();
                }
            }
        } else if (this.backend && this.editingId) {
            // Atualização via API (PUT)
            try {
                const payload = {
                    name: localProduct.produto,
                    op: localProduct.op || null,
                    batch: localProduct.lote,
                    quantity: localProduct.quantidade,
                    manufactureDate: localProduct.fabricacao || null,
                    expiryDate: localProduct.validade,
                    information: localProduct.informacao || null,
                    notes: localProduct.observacoes || null,
                };
                const data = await this.request('PUT', `/api/products/${this.editingId}`, payload);
                const p = data && data.success ? data.data : data.product || data;
                const mapped = {
                    id: p.id,
                    produto: p.name,
                    op: p.op || '',
                    lote: p.batch,
                    quantidade: Number(p.quantity) || 0,
                    fabricacao: p.manufactureDate ? new Date(p.manufactureDate).toISOString().slice(0,10) : '',
                    validade: p.expiryDate ? new Date(p.expiryDate).toISOString().slice(0,10) : '',
                    informacao: p.information || '',
                    observacoes: p.notes || '',
                    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString(),
                    updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : new Date().toISOString(),
                };
                const idx = this.products.findIndex(pr => String(pr.id) === String(this.editingId));
                if (idx >= 0) this.products[idx] = mapped; else this.products.unshift(mapped);
            } catch (e) {
                this.showNotification('Falha ao atualizar no servidor. Tente novamente.', 'error');
                return;
            } finally {
                this.editingId = null;
            }
        } else {
            // Add to list (local)
            if (this.editingId) {
                const idx = this.products.findIndex(pr => String(pr.id) === String(this.editingId));
                if (idx >= 0) this.products[idx] = { ...localProduct, id: this.editingId };
                else this.products.unshift(localProduct);
                this.editingId = null;
            } else {
                this.products.unshift(localProduct);
            }
            this.saveData();
        }
        this.renderProducts();
        this.updateStats();
        this.clearForm();
        
        this.showNotification('Produto adicionado com sucesso!', 'success');
        
        // Auto-focus on product field for next entry
        setTimeout(() => {
            if (this.elements.produto) {
                this.elements.produto.focus();
            }
        }, 100);
    }
    
    clearForm() {
        const formFields = ['produto', 'op', 'lote', 'quantidade', 'fabricacao', 'validade', 'informacao', 'observacoes'];
        formFields.forEach(field => {
            if (this.elements[field]) {
                this.elements[field].value = '';
                this.elements[field].classList.remove('error');
            }
        });
    }
    
    removeProduct(id, productName) {
        this.pendingAction = async () => {
            if (this.backend) {
                try {
                    await this.request('DELETE', `/api/products/${id}`);
                } catch (e) {
                    this.showNotification('Falha ao remover no servidor. Tente novamente.', 'error');
                    return;
                }
            }
            this.products = this.products.filter(product => product.id !== id);
            if (!this.backend) this.saveData();
            this.renderProducts();
            this.updateStats();
            this.showNotification('Produto removido com sucesso!', 'success');
        };
        
        this.showConfirmModal(
            'Remover Produto',
            `Tem certeza que deseja remover "${productName}"?`,
            'Remover'
        );
    }
    
    editProduct(id) {
        const product = this.products.find(p => String(p.id) === String(id));
        if (!product) return;
        
        // Fill form with product data
        if (this.elements.produto) this.elements.produto.value = product.produto;
        if (this.elements.op) this.elements.op.value = product.op || '';
        if (this.elements.lote) this.elements.lote.value = product.lote;
        if (this.elements.quantidade) this.elements.quantidade.value = product.quantidade;
        if (this.elements.fabricacao) this.elements.fabricacao.value = product.fabricacao || '';
        if (this.elements.validade) this.elements.validade.value = product.validade;
        if (this.elements.informacao) this.elements.informacao.value = product.informacao || '';
        if (this.elements.observacoes) this.elements.observacoes.value = product.observacoes || '';
        
        // Marca estado de edição
        this.editingId = product.id;
        
        // Focus on first field
        if (this.elements.produto) {
            this.elements.produto.focus();
            this.elements.produto.select();
        }
        
        this.showNotification('Produto carregado para edição. Ao salvar, o item será atualizado.', 'info');
    }
    
    duplicateProduct(id) {
        const product = this.products.find(p => String(p.id) === String(id));
        if (!product) return;
        
        // Fill form with product data but clear lote
        if (this.elements.produto) this.elements.produto.value = product.produto;
        if (this.elements.op) this.elements.op.value = product.op || '';
        if (this.elements.lote) this.elements.lote.value = '';
        if (this.elements.quantidade) this.elements.quantidade.value = product.quantidade;
        if (this.elements.fabricacao) this.elements.fabricacao.value = '';
        if (this.elements.validade) this.elements.validade.value = '';
        if (this.elements.informacao) this.elements.informacao.value = product.informacao || '';
        if (this.elements.observacoes) this.elements.observacoes.value = product.observacoes || '';
        
        // Focus on lote field
        if (this.elements.lote) {
            this.elements.lote.focus();
        }
        
        this.showNotification('Produto duplicado - preencha lote e validade', 'info');
    }
    
    filterProducts() {
        const searchTerm = this.elements.searchInput ? this.elements.searchInput.value.toLowerCase() : '';
        let filtered = [...this.products];
        
        // Apply text search
        if (searchTerm) {
            filtered = filtered.filter(product => 
                product.produto.toLowerCase().includes(searchTerm) ||
                product.op.toLowerCase().includes(searchTerm) ||
                product.lote.toLowerCase().includes(searchTerm) ||
                (product.observacoes && product.observacoes.toLowerCase().includes(searchTerm))
            );
        }
        
        // Apply status filter
        if (this.currentFilter !== 'all') {
            const today = new Date();
            filtered = filtered.filter(product => {
                const validityDate = new Date(product.validade);
                const diffTime = validityDate - today;
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                switch(this.currentFilter) {
                    case 'expired':
                        return diffDays < 0;
                    case 'expiring':
                        return diffDays >= 0 && diffDays <= 7;
                    default:
                        return true;
                }
            });
        }
        
        this.filteredProducts = filtered;
        this.currentPage = 1;
        this.renderProducts();
        this.updatePagination();
    }
    
    filterByStatus(status) {
        this.currentFilter = status;
        
        // Update filter button states
        document.querySelectorAll('.filter-group .btn').forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        });
        
        const activeBtn = document.getElementById(`filter${status.charAt(0).toUpperCase() + status.slice(1)}`) || 
                         document.getElementById('filterAll');
        if (activeBtn) {
            activeBtn.classList.remove('btn-secondary');
            activeBtn.classList.add('btn-primary');
        }
        
        this.filterProducts();
        
        const statusLabels = {
            all: 'todos os produtos',
            expired: 'produtos vencidos',
            expiring: 'produtos vencendo em 7 dias'
        };
        
        this.showNotification(`Exibindo ${statusLabels[status]}`, 'info');
    }
    
    sortTable(column) {
        if (this.sortColumn === column) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = column;
            this.sortDirection = 'asc';
        }
        
        // Update header indicators
        document.querySelectorAll('.products-table th').forEach(th => {
            th.classList.remove('sort-asc', 'sort-desc');
        });
        
        const headerCell = document.querySelector(`th[onclick="sortTable('${column}')"]`);
        if (headerCell) {
            headerCell.classList.add(`sort-${this.sortDirection}`);
        }
        
        this.renderProducts();
    }
    
    getSortedProducts() {
        const productsToSort = this.filteredProducts.length > 0 ? this.filteredProducts : this.products;
        
        if (!this.sortColumn) return productsToSort;
        
        return [...productsToSort].sort((a, b) => {
            let aVal = a[this.sortColumn];
            let bVal = b[this.sortColumn];
            
            // Handle different data types
            if (this.sortColumn === 'quantidade') {
                aVal = parseFloat(aVal) || 0;
                bVal = parseFloat(bVal) || 0;
            } else if (this.sortColumn === 'validade' || this.sortColumn === 'fabricacao') {
                aVal = new Date(aVal || '1900-01-01');
                bVal = new Date(bVal || '1900-01-01');
            } else {
                aVal = String(aVal || '').toLowerCase();
                bVal = String(bVal || '').toLowerCase();
            }
            
            let result = 0;
            if (aVal < bVal) result = -1;
            if (aVal > bVal) result = 1;
            
            return this.sortDirection === 'desc' ? -result : result;
        });
    }
    
    renderProducts() {
        if (!this.elements.productsTableBody) return;
        
        const sortedProducts = this.getSortedProducts();
        
        if (sortedProducts.length === 0) {
            this.elements.productsTableBody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-state">
                        <div class="empty-state-icon">📦</div>
                        <p>Nenhum produto encontrado</p>
                        <small>Tente ajustar os filtros de busca</small>
                    </td>
                </tr>
            `;
            this.updatePagination();
            return;
        }
        
        // Pagination
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedProducts = sortedProducts.slice(startIndex, endIndex);
        
        this.elements.productsTableBody.innerHTML = '';
        
        paginatedProducts.forEach(product => {
            const row = document.createElement('tr');
            
            // Validity status
            const today = new Date();
            const validityDate = new Date(product.validade);
            const diffTime = validityDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            let dateClass = 'date-ok';
            let rowClass = '';
            
            if (diffDays < 0) {
                dateClass = 'date-expired';
                rowClass = 'expired';
            } else if (diffDays <= 7) {
                dateClass = 'date-warning';
                rowClass = 'expires-soon';
            }
            
            if (rowClass) {
                row.classList.add(rowClass);
            }
            
            // Format information badge
            let infoBadge = '';
            if (product.informacao) {
                let infoClass = 'info-tag';
                if (product.informacao.includes('Retirado')) infoClass += ' info-retirado';
                else if (product.informacao.includes('Utilizado')) infoClass += ' info-utilizado';
                else if (product.informacao.includes('Retirar')) infoClass += ' info-retirar';
                else if (product.informacao.includes('Envase')) infoClass += ' info-envase';
                
                infoBadge = `<span class="${infoClass}">${product.informacao}</span>`;
            }
            
            const idStr = String(product.id).replace(/"/g, '&quot;').replace(/'/g, "&#39;");
            row.innerHTML = `
                <td><strong>${product.produto}</strong></td>
                <td>${product.op || '-'}</td>
                <td><span class="lote">${product.lote}</span></td>
                <td><strong>${product.quantidade.toFixed(2)}</strong></td>
                <td>${product.fabricacao ? this.formatDate(product.fabricacao) : '-'}</td>
                <td class="date-cell ${dateClass}">${this.formatDate(product.validade)}</td>
                <td>${infoBadge}</td>
                <td><small>${product.observacoes || '-'}</small></td>
                <td>
                    <button class="btn btn-info btn-sm" onclick="kanbanSystem.editProduct('${idStr}')" title="Editar">
                        ✏️
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="kanbanSystem.duplicateProduct('${idStr}')" title="Duplicar">
                        📋
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="kanbanSystem.removeProduct('${idStr}', ${JSON.stringify(product.produto)})" title="Remover">
                        🗑️
                    </button>
                </td>
            `;
            
            this.elements.productsTableBody.appendChild(row);
        });
        
        this.updatePagination();
    }
    
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR');
    }
    
    updatePagination() {
        if (!this.elements.pageInfo) return;
        
        const totalProducts = (this.filteredProducts.length > 0 ? this.filteredProducts : this.products).length;
        const totalPages = Math.ceil(totalProducts / this.itemsPerPage);
        
        this.elements.pageInfo.textContent = `Página ${this.currentPage} de ${totalPages} (${totalProducts} produtos)`;
        
        if (this.elements.prevBtn) this.elements.prevBtn.disabled = this.currentPage <= 1;
        if (this.elements.nextBtn) this.elements.nextBtn.disabled = this.currentPage >= totalPages;
    }
    
    changePage(direction) {
        const totalProducts = (this.filteredProducts.length > 0 ? this.filteredProducts : this.products).length;
        const totalPages = Math.ceil(totalProducts / this.itemsPerPage);
        
        this.currentPage += direction;
        this.currentPage = Math.max(1, Math.min(this.currentPage, totalPages));
        
        this.renderProducts();
    }
    
    updateStats() {
        const today = new Date();
        
        // Total products
        if (this.elements.totalProductsEl) {
            this.elements.totalProductsEl.textContent = this.products.length;
        }
        
        // Total weight
        const totalWeight = this.products.reduce((sum, product) => sum + product.quantidade, 0);
        if (this.elements.totalWeightEl) {
            this.elements.totalWeightEl.textContent = totalWeight.toFixed(2);
        }
        
        // Expired products
        const expired = this.products.filter(product => {
            const validityDate = new Date(product.validade);
            return validityDate < today;
        });
        if (this.elements.expiredProductsEl) {
            this.elements.expiredProductsEl.textContent = expired.length;
        }
        
        // Products expiring soon (7 days)
        const expiringSoon = this.products.filter(product => {
            const validityDate = new Date(product.validade);
            const diffTime = validityDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays > 0 && diffDays <= 7;
        });
        if (this.elements.expiringSoonEl) {
            this.elements.expiringSoonEl.textContent = expiringSoon.length;
        }
        
        // Update stat card animations
        this.animateStats();
    }
    
    animateStats() {
        const statNumbers = document.querySelectorAll('.stat-number');
        statNumbers.forEach(stat => {
            stat.style.transform = 'scale(1.1)';
            setTimeout(() => {
                stat.style.transform = 'scale(1)';
            }, 200);
        });
    }
    
    exportData() {
        if (this.products.length === 0) {
            this.showNotification('Nenhum dado para exportar', 'warning');
            return;
        }
        
        // Enhanced CSV with more fields
        let csvContent = "Produto,OP,Lote,Quantidade (kg),Fabricação,Validade,Informação,Observações,Data Criação\n";
        
        this.products.forEach(product => {
            const fabricacao = product.fabricacao ? this.formatDate(product.fabricacao) : '';
            const validade = this.formatDate(product.validade);
            const criacao = new Date(product.createdAt).toLocaleDateString('pt-BR');
            
            csvContent += `"${product.produto}","${product.op || ''}","${product.lote}",${product.quantidade},"${fabricacao}","${validade}","${product.informacao || ''}","${product.observacoes || ''}","${criacao}"\n`;
        });
        
        const encodedUri = encodeURI("data:text/csv;charset=utf-8,\uFEFF" + csvContent);
        const link = document.createElement("a");
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `kanban_insumos_${timestamp}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showNotification(`${this.products.length} produtos exportados com sucesso!`, 'success');
    }
    
    importData() {
        if (this.elements.csvFileInput) {
            this.elements.csvFileInput.click();
        }
    }
    
    handleCSVImport(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const csv = e.target.result;
                const lines = csv.split('\n');
                const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
                
                let importedCount = 0;
                let duplicateCount = 0;
                
                if (this.backend) {
                    for (let i = 1; i < lines.length; i++) {
                        const line = lines[i].trim();
                        if (!line) continue;
                        const values = line.split(',').map(v => v.replace(/"/g, '').trim());
                        if (values.length >= 3) {
                            const produto = values[0];
                            const op = values[1];
                            const lote = values[2];
                            const quantidade = parseFloat(values[3]) || 0;
                            if (this.products.some(p => p.lote.toLowerCase() === lote.toLowerCase())) {
                                duplicateCount++;
                                continue;
                            }
                            const payload = {
                                name: produto,
                                op: op || null,
                                batch: lote,
                                quantity: quantidade,
                                manufactureDate: values[4] || null,
                                expiryDate: values[5] || new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
                                information: values[6] || null,
                                notes: values[7] || null,
                            };
                            try {
                                const data = await this.request('POST', '/api/products', payload);
                                const p = data.product;
                                this.products.push({
                                    id: p.id,
                                    produto: p.name,
                                    op: p.op || '',
                                    lote: p.batch,
                                    quantidade: Number(p.quantity) || 0,
                                    fabricacao: p.manufactureDate ? new Date(p.manufactureDate).toISOString().slice(0,10) : '',
                                    validade: p.expiryDate ? new Date(p.expiryDate).toISOString().slice(0,10) : '',
                                    informacao: p.information || '',
                                    observacoes: p.notes || '',
                                    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString(),
                                    updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : new Date().toISOString(),
                                });
                                importedCount++;
                            } catch (err) {
                                this.showNotification('Erro ao importar via API. Usando modo local para o restante.', 'warning');
                                this.backend = false;
                                break;
                            }
                        }
                    }
                }

                if (!this.backend) {
                    for (let i = 1; i < lines.length; i++) {
                        const line = lines[i].trim();
                        if (!line) continue;
                        const values = line.split(',').map(v => v.replace(/"/g, '').trim());
                        if (values.length >= 3) {
                            const produto = values[0];
                            const op = values[1];
                            const lote = values[2];
                            const quantidade = parseFloat(values[3]) || 0;
                            if (this.products.some(p => p.lote.toLowerCase() === lote.toLowerCase())) {
                                duplicateCount++;
                                continue;
                            }
                            const newProduct = {
                                id: Date.now() + Math.random() + i,
                                produto,
                                op,
                                lote,
                                quantidade,
                                fabricacao: values[4] || '',
                                validade: values[5] || new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
                                informacao: values[6] || '',
                                observacoes: values[7] || '',
                                createdAt: new Date().toISOString(),
                                updatedAt: new Date().toISOString()
                            };
                            this.products.push(newProduct);
                            importedCount++;
                        }
                    }
                    this.saveData();
                }

                this.renderProducts();
                this.updateStats();
                
                let message = `${importedCount} produtos importados com sucesso!`;
                if (duplicateCount > 0) {
                    message += ` (${duplicateCount} duplicados ignorados)`;
                }
                
                this.showNotification(message, 'success');
                
            } catch (error) {
                console.error('Error importing CSV:', error);
                this.showNotification('Erro ao importar CSV. Verifique o formato do arquivo.', 'error');
            }
        };
        
        reader.readAsText(file, 'UTF-8');
        event.target.value = ''; // Reset file input
    }
    
    clearAllData() {
        if (this.products.length === 0) {
            this.showNotification('Nenhum dado para limpar', 'info');
            return;
        }
        
        this.pendingAction = () => {
            this.products = [];
            this.filteredProducts = [];
            this.saveData();
            this.renderProducts();
            this.updateStats();
            this.showNotification('Todos os dados foram removidos!', 'success');
        };
        
        this.showConfirmModal(
            'Limpar Todos os Dados',
            `Tem certeza que deseja remover TODOS os ${this.products.length} produtos?\n\nEsta ação não pode ser desfeita!`,
            'Limpar Tudo'
        );
    }
    
    saveData() {
        if (this.backend) return; // quando usando API, não persiste em localStorage
        try {
            localStorage.setItem('kanbanProducts', JSON.stringify(this.products));
            localStorage.setItem('kanbanLastSave', new Date().toISOString());
        } catch (error) {
            console.error('Error saving data:', error);
            this.showNotification('Erro ao salvar dados. Verifique o espaço de armazenamento.', 'error');
        }
    }
    
    showNotification(message, type = 'success') {
        if (!this.elements.notification) return;
        
        const notification = this.elements.notification;
        notification.textContent = message;
        notification.className = `notification ${type} show`;
        
        // Auto-hide after 4 seconds
        setTimeout(() => {
            notification.classList.remove('show');
        }, 4000);
    }
    
    showConfirmModal(title, text, confirmText) {
        if (!this.elements.modalTitle || !this.elements.modalText || !this.elements.confirmBtn || !this.elements.confirmModal) return;
        
        this.elements.modalTitle.textContent = title;
        this.elements.modalText.textContent = text;
        this.elements.confirmBtn.textContent = confirmText;
        this.elements.confirmModal.classList.add('show');
    }
    
    closeModal() {
        if (this.elements.confirmModal) {
            this.elements.confirmModal.classList.remove('show');
        }
        this.pendingAction = null;
    }
    
    confirmAction() {
        if (this.pendingAction) {
            this.pendingAction();
            this.pendingAction = null;
        }
        this.closeModal();
    }
    
    // Utility function for debouncing
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    setupPWA() {
        let deferredPrompt;
        
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            if (this.elements.installBtn) {
                this.elements.installBtn.style.display = 'block';
            }
        });
        
        if (this.elements.installBtn) {
            this.elements.installBtn.addEventListener('click', async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    const { outcome } = await deferredPrompt.userChoice;
                    if (outcome === 'accepted') {
                        this.elements.installBtn.style.display = 'none';
                        this.showNotification('App instalado com sucesso!', 'success');
                    }
                    deferredPrompt = null;
                }
            });
        }
        
        // Service worker registration (if available)
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                this.registerServiceWorker();
            });
        }
    }
    
    async registerServiceWorker() {
        try {
            await navigator.serviceWorker.register('/sw.js');
            console.log('Service Worker registered successfully');
        } catch (error) {
            console.log('Service Worker registration failed:', error);
        }
    }
}

// Global functions for onclick handlers
let kanbanSystem;

// Initialize system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    kanbanSystem = new KanbanSystem();
    // expõe no escopo global (window) para uso em onclick inline
    window.kanbanSystem = kanbanSystem;
});

// Global functions for backward compatibility
function addProduct() {
    if (kanbanSystem) kanbanSystem.addProduct();
}
window.addProduct = addProduct;

function exportData() {
    if (kanbanSystem) kanbanSystem.exportData();
}
window.exportData = exportData;

function importData() {
    if (kanbanSystem) kanbanSystem.importData();
}
window.importData = importData;

function clearAllData() {
    if (kanbanSystem) kanbanSystem.clearAllData();
}
window.clearAllData = clearAllData;

function filterByStatus(status) {
    if (kanbanSystem) kanbanSystem.filterByStatus(status);
}
window.filterByStatus = filterByStatus;

function sortTable(column) {
    if (kanbanSystem) kanbanSystem.sortTable(column);
}
window.sortTable = sortTable;

function changePage(direction) {
    if (kanbanSystem) kanbanSystem.changePage(direction);
}
window.changePage = changePage;

function closeModal() {
    if (kanbanSystem) kanbanSystem.closeModal();
}
window.closeModal = closeModal;

function confirmAction() {
    if (kanbanSystem) kanbanSystem.confirmAction();
}
window.confirmAction = confirmAction;

function clearForm() {
    if (kanbanSystem) kanbanSystem.clearForm();
}
window.clearForm = clearForm;

// Enhanced error handling
window.addEventListener('error', (event) => {
    console.error('Application error:', event.error);
    if (kanbanSystem) {
        kanbanSystem.showNotification('Ocorreu um erro. Verifique o console para detalhes.', 'error');
    }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && kanbanSystem) {
        // Refresh data when page becomes visible
        kanbanSystem.updateStats();
    }
});