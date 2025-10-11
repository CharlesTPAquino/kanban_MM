import { c as createComponent, d as createAstro, m as maybeRenderHead, f as addAttribute, r as renderTemplate, j as renderComponent, i as renderScript } from '../chunks/astro/server_xb3qHfGC.mjs';
import 'kleur/colors';
import { $ as $$Layout, a as $$Header } from '../chunks/Header_DAo_NnIf.mjs';
import 'clsx';
/* empty css                                 */
/* empty css                                          */
export { renderers } from '../renderers.mjs';

const $$Astro = createAstro();
const $$StatsCard = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$StatsCard;
  const { id, value, label, type = "default", onClick } = Astro2.props;
  const getIcon = (type2, id2) => {
    if (id2 === "totalProducts") return "\u{1F4E6}";
    if (id2 === "activeProducts") return "\u2705";
    if (id2 === "expiringProducts") return "\u23F0";
    if (id2 === "expiredProducts") return "\u26A0\uFE0F";
    return "\u{1F4CA}";
  };
  const icon = getIcon(type, id);
  return renderTemplate`${maybeRenderHead()}<div${addAttribute(`stat-card ${type}`, "class")}${addAttribute(id, "id")}${addAttribute(onClick, "onclick")}${addAttribute(onClick ? "cursor: pointer;" : "", "style")} data-astro-cid-iwq4ldbs> <div class="stat-icon" data-astro-cid-iwq4ldbs>${icon}</div> <div class="stat-content" data-astro-cid-iwq4ldbs> <span class="stat-number"${addAttribute(`${id}Value`, "id")} data-astro-cid-iwq4ldbs>${value}</span> <div class="stat-label" data-astro-cid-iwq4ldbs>${label}</div> </div> <div class="stat-decoration" data-astro-cid-iwq4ldbs></div> </div> `;
}, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/components/StatsCard.astro", void 0);

const $$ProductForm = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${maybeRenderHead()}<div class="form-section card" data-astro-cid-d2dpbuih> <div class="form-header" data-astro-cid-d2dpbuih> <h2 class="section-title" data-astro-cid-d2dpbuih> <span class="title-icon" data-astro-cid-d2dpbuih>➕</span>
Adicionar Produto
</h2> <p class="section-subtitle" data-astro-cid-d2dpbuih>Preencha os dados do novo produto para o sistema Kanban</p> </div> <div class="add-form" data-astro-cid-d2dpbuih> <div class="form-grid" data-astro-cid-d2dpbuih> <div class="form-group" data-astro-cid-d2dpbuih> <label class="form-label" data-astro-cid-d2dpbuih> <span class="label-icon" data-astro-cid-d2dpbuih>📦</span>
Produto *
</label> <input type="text" class="form-control" id="produto" placeholder="Nome do produto" required data-astro-cid-d2dpbuih> </div> <div class="form-group" data-astro-cid-d2dpbuih> <label class="form-label" data-astro-cid-d2dpbuih> <span class="label-icon" data-astro-cid-d2dpbuih>🔢</span>
OP
</label> <input type="text" class="form-control" id="op" placeholder="Número da OP" data-astro-cid-d2dpbuih> </div> <div class="form-group" data-astro-cid-d2dpbuih> <label class="form-label" data-astro-cid-d2dpbuih> <span class="label-icon" data-astro-cid-d2dpbuih>🏷️</span>
Lote *
</label> <input type="text" class="form-control" id="lote" placeholder="Código do lote" required data-astro-cid-d2dpbuih> </div> <div class="form-group" data-astro-cid-d2dpbuih> <label class="form-label" data-astro-cid-d2dpbuih> <span class="label-icon" data-astro-cid-d2dpbuih>⚖️</span>
Quantidade (kg) *
</label> <input type="number" class="form-control" id="quantidade" step="0.01" placeholder="0.00" required data-astro-cid-d2dpbuih> </div> <div class="form-group" data-astro-cid-d2dpbuih> <label class="form-label" data-astro-cid-d2dpbuih> <span class="label-icon" data-astro-cid-d2dpbuih>🏭</span>
Data de Fabricação
</label> <input type="date" class="form-control" id="fabricacao" data-astro-cid-d2dpbuih> </div> <div class="form-group" data-astro-cid-d2dpbuih> <label class="form-label" data-astro-cid-d2dpbuih> <span class="label-icon" data-astro-cid-d2dpbuih>📅</span>
Data de Validade *
</label> <input type="date" class="form-control" id="validade" required data-astro-cid-d2dpbuih> </div> <div class="form-group form-group-full" data-astro-cid-d2dpbuih> <label class="form-label" data-astro-cid-d2dpbuih> <span class="label-icon" data-astro-cid-d2dpbuih>ℹ️</span>
Status da Informação
</label> <select class="form-control" id="informacao" data-astro-cid-d2dpbuih> <option value="" data-astro-cid-d2dpbuih>Selecione o status...</option> <option value="OK" data-astro-cid-d2dpbuih>✅ OK - Produto em condições</option> <option value="NOK" data-astro-cid-d2dpbuih>❌ NOK - Produto com problemas</option> <option value="Retirado do KB" data-astro-cid-d2dpbuih>📤 Retirado do KB</option> <option value="Utilizado" data-astro-cid-d2dpbuih>✔️ Utilizado</option> <option value="Retirar" data-astro-cid-d2dpbuih>🔄 Retirar</option> <option value="Envase" data-astro-cid-d2dpbuih>📦 Envase</option> </select> </div> <div class="form-group form-group-full" data-astro-cid-d2dpbuih> <label class="form-label" data-astro-cid-d2dpbuih> <span class="label-icon" data-astro-cid-d2dpbuih>📝</span>
Observações
</label> <textarea class="form-control form-textarea" id="observacoes" placeholder="Observações adicionais sobre o produto..." rows="3" data-astro-cid-d2dpbuih></textarea> </div> </div> </div> <div class="form-actions" data-astro-cid-d2dpbuih> <button class="btn btn-success" onclick="addProduct()" data-astro-cid-d2dpbuih> <span class="btn-icon" data-astro-cid-d2dpbuih>➕</span>
Adicionar Produto
</button> <button class="btn btn-secondary" onclick="clearForm()" data-astro-cid-d2dpbuih> <span class="btn-icon" data-astro-cid-d2dpbuih>🗑️</span>
Limpar Formulário
</button> </div> </div> `;
}, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/components/ProductForm.astro", void 0);

const $$ProductTable = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${maybeRenderHead()}<div class="table-section" data-astro-cid-cdx5punh> <div class="toolbar" data-astro-cid-cdx5punh> <div class="search-group" data-astro-cid-cdx5punh> <label for="searchInput" data-astro-cid-cdx5punh>🔍 Buscar</label> <input type="text" class="form-control" id="searchInput" placeholder="Buscar por produto, OP, lote ou observações..." data-astro-cid-cdx5punh> </div> <div class="filter-group" data-astro-cid-cdx5punh> <button class="btn btn-primary" id="filterAll" onclick="filterByStatus('all')" data-astro-cid-cdx5punh>
📋 Todos
</button> <button class="btn btn-secondary" id="filterExpired" onclick="filterByStatus('expired')" data-astro-cid-cdx5punh>
⚠️ Vencidos
</button> <button class="btn btn-secondary" id="filterExpiring" onclick="filterByStatus('expiring_soon')" data-astro-cid-cdx5punh>
⏰ Vencendo
</button> </div> <div class="action-group" data-astro-cid-cdx5punh> <button class="btn btn-info" onclick="exportData()" data-astro-cid-cdx5punh>
📊 Exportar CSV
</button> <button class="btn btn-warning" onclick="importData()" data-astro-cid-cdx5punh>
📥 Importar CSV
</button> <button class="btn btn-danger" onclick="clearAllData()" data-astro-cid-cdx5punh>
🗑️ Limpar Tudo
</button> </div> </div> <div class="table-container" data-astro-cid-cdx5punh> <table class="products-table" data-astro-cid-cdx5punh> <thead data-astro-cid-cdx5punh> <tr data-astro-cid-cdx5punh> <th onclick="sortTable('produto')" class="sortable" data-astro-cid-cdx5punh>Produto</th> <th onclick="sortTable('op')" class="sortable" data-astro-cid-cdx5punh>OP</th> <th onclick="sortTable('lote')" class="sortable" data-astro-cid-cdx5punh>Lote</th> <th onclick="sortTable('quantidade')" class="sortable" data-astro-cid-cdx5punh>QNTD (kg)</th> <th onclick="sortTable('fabricacao')" class="sortable" data-astro-cid-cdx5punh>Fabricação</th> <th onclick="sortTable('validade')" class="sortable" data-astro-cid-cdx5punh>Validade</th> <th data-astro-cid-cdx5punh>Informação</th> <th data-astro-cid-cdx5punh>Observações</th> <th data-astro-cid-cdx5punh>Ações</th> </tr> </thead> <tbody id="productsTableBody" data-astro-cid-cdx5punh> <!-- Conteúdo será preenchido pelo JavaScript --> </tbody> </table> </div> <div class="pagination" data-astro-cid-cdx5punh> <button class="btn btn-secondary" id="prevBtn" onclick="changePage(-1)" disabled data-astro-cid-cdx5punh>
← Anterior
</button> <span class="page-info" id="pageInfo" data-astro-cid-cdx5punh>Página 1 de 1 (0 produtos)</span> <button class="btn btn-secondary" id="nextBtn" onclick="changePage(1)" disabled data-astro-cid-cdx5punh>
Próxima →
</button> </div> </div> <input type="file" id="csvFileInput" accept=".csv" style="display: none;" data-astro-cid-cdx5punh> `;
}, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/components/ProductTable.astro", void 0);

const $$Notification = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${maybeRenderHead()}<div id="notification" class="notification" data-astro-cid-g4q2bvs4></div> `;
}, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/components/Notification.astro", void 0);

const $$Index = createComponent(async ($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "data-astro-cid-j7pv25f6": true }, { "default": async ($$result2) => renderTemplate` ${renderComponent($$result2, "Header", $$Header, { "title": "Kanban de Insumos", "subtitle": "Sistema Otimizado de Controle de Insumos - Bluwe Cosm\xE9ticos", "data-astro-cid-j7pv25f6": true })}  ${maybeRenderHead()}<div class="container py-6" data-astro-cid-j7pv25f6> <div class="navigation-cards" data-astro-cid-j7pv25f6> <div class="nav-card active" data-astro-cid-j7pv25f6> <div class="nav-icon" data-astro-cid-j7pv25f6>📦</div> <h3 data-astro-cid-j7pv25f6>Produtos</h3> <p data-astro-cid-j7pv25f6>Gerencie seu inventário de produtos</p> <span class="current-page" data-astro-cid-j7pv25f6>Página Atual</span> </div> <a href="/hourly-control" class="nav-card" data-astro-cid-j7pv25f6> <div class="nav-icon" data-astro-cid-j7pv25f6>⏰</div> <h3 data-astro-cid-j7pv25f6>Controle Hora a Hora</h3> <p data-astro-cid-j7pv25f6>Acompanhe metas e produtividade</p> <span class="nav-arrow" data-astro-cid-j7pv25f6>→</span> </a> </div> </div>  <div class="container py-8" data-astro-cid-j7pv25f6> <div class="stats-dashboard grid grid-cols-4 gap-6" data-astro-cid-j7pv25f6> ${renderComponent($$result2, "StatsCard", $$StatsCard, { "id": "totalProducts", "value": "0", "label": "Total de Produtos", "data-astro-cid-j7pv25f6": true })} ${renderComponent($$result2, "StatsCard", $$StatsCard, { "id": "activeProducts", "value": "0", "label": "Produtos Ativos", "data-astro-cid-j7pv25f6": true })} ${renderComponent($$result2, "StatsCard", $$StatsCard, { "id": "expiringProducts", "value": "0", "label": "Pr\xF3ximos ao Vencimento", "data-astro-cid-j7pv25f6": true })} ${renderComponent($$result2, "StatsCard", $$StatsCard, { "id": "expiredProducts", "value": "0", "label": "Produtos Vencidos", "data-astro-cid-j7pv25f6": true })} </div> </div>  <div class="container pb-8" data-astro-cid-j7pv25f6> ${renderComponent($$result2, "ProductForm", $$ProductForm, { "data-astro-cid-j7pv25f6": true })} </div>  <div class="container pb-8" data-astro-cid-j7pv25f6> ${renderComponent($$result2, "ProductTable", $$ProductTable, { "data-astro-cid-j7pv25f6": true })} </div> ${renderComponent($$result2, "Notification", $$Notification, { "data-astro-cid-j7pv25f6": true })} <button class="btn-icon btn-icon-primary install-btn" id="installBtn" title="Instalar App" data-astro-cid-j7pv25f6></button> ${renderScript($$result2, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/pages/index.astro?astro&type=script&index=0&lang.ts")} ${renderScript($$result2, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/pages/index.astro?astro&type=script&index=1&lang.ts")}` })}`;
}, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/pages/index.astro", void 0);

const $$file = "C:/Users/charl/OneDrive/Área de Trabalho/Kanban/src/pages/index.astro";
const $$url = "";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
