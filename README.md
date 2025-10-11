# Kanban Insumos - Controle de Produtos e Controle Hora a Hora

Projeto Web App para controle de insumos no setor de Mistura e Manipulação da Bluwe Cosméticos.

## 🚀 Funcionalidades

- **Controle de Produtos**: Adicione, liste e gerencie produtos com métricas de vencimento
- **Controle Hora a Hora**: Acompanhe metas e produtividade diárias
- **Métricas**: Taxa de Rejeição e Produtividade calculadas automaticamente
- **Banco SQLite**: Persistente para dados locais
- **Responsivo**: Funciona em notebook, tablet e celular
- **Idioma pt-BR**: Interface em português brasileiro

## 🛠️ Tecnologias

- **Framework**: Astro
- **Banco**: SQLite com Drizzle ORM
- **Estilos**: CSS moderno com variáveis
- **Deploy**: Netlify com funções serverless

## 📦 Instalação

```bash
npm install
npm run dev  # Desenvolvimento local
npm run build  # Build para produção
```

## 📋 Recursos

- Setor: Mistura e Manipulação
- Métricas: Taxa de Rejeição = (Rejeição/Realizado)*100, Produtividade = Realizado/Qtde MOD
- Totalizadores diários via soma
- Sem autenticação inicialmente
- Uso em dispositivos móveis

## 🌐 Deploy

- **GitHub**: https://github.com/CharlesTPAquino/kanban_MM
- **Netlify**: Deploy automático via GitHub

## 👥 Autor

Charles Aquino - Bluwe Cosméticos
