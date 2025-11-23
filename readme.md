# 🧠 Desafio Chatbot de Atendimento Simulado

Este projeto implementa um protótipo fullstack de um sistema de chat,
atendendo aos requisitos de simulação de atendimento (mockado). O foco
principal do desenvolvimento foi a **arquitetura escalável**,
**performance de banco de dados** e **clean code**.

## 📅 Diário de Desenvolvimento (DevLog)

O projeto foi executado simulando um ambiente ágil de sprints curtos,
demonstrando organização e evolução técnica:

-   **Dia 1: MVP e Funcionalidade (Core)**
    -   Implementação do Backend Django e Banco de Dados.
    -   Configuração do React e rotas básicas.
    -   ✅ *Meta:* Garantir que a troca de usuários e o chat
        funcionassem (Requisitos Funcionais).
-   **Dia 2: Refatoração e Arquitetura (Quality Assurance)**
    -   **Refatoração (Fat Model):** Lógica do Bot movida da View para o
        Model (`save` method), garantindo consistência de dados e código
        limpo.
    -   **Performance:** Adição de índices compostos no Banco de Dados
        para otimizar a filtragem por usuário.
    -   **Features Extras:** Implementação de busca textual com
        `Q Objects`, filtro por data e exportação CSV.
    -   ✅ *Meta:* Garantir escalabilidade, segurança e qualidade de
        código.
-   **Dia 3: Interface e Experiência (UI/UX)**
    -   Refinamento visual da interface.
    -   Implementação de feedback visual de carregamento e tratamento de
        erros.
    -   ✅ *Meta:* Entregar uma interface intuitiva e agradável.

------------------------------------------------------------------------

## 🚀 Tecnologias Utilizadas

### ⚙ Backend

-   **Python 3.12+**
-   **Django 5**
-   **Django Rest Framework (DRF)**
-   **django-filter** (Para filtragem avançada)
-   **django-cors-headers**
-   **SQLite** (Banco de dados relacional para desenvolvimento)

### 💻 Frontend

-   **React 18**
-   **Vite**
-   **Axios**
-   **React Router DOM**

------------------------------------------------------------------------

## 🏗 Arquitetura da Solução

A solução foi estruturada para refletir padrões profissionais de
engenharia de software:

### ✔ 1. Fat Model, Skinny View (Encapsulamento)

Diferente de abordagens iniciantes que colocam lógica na View, a regra
de resposta do Bot foi encapsulada no método `save()` do Model. \*
**Vantagem:** O bot responde automaticamente mesmo se a mensagem for
criada via Django Shell ou Admin, garantindo integridade da regra de
negócio.

### ✔ 2. Performance e Indexação

O histórico de mensagens é o recurso mais acessado. Para garantir
performance conforme a tabela cresce, foi criado um **Índice Composto**:

``` python
indexes = [
    models.Index(fields=["sender", "created_at"]),
]
```

Isso evita "Full Table Scans" na busca de histórico por usuário.

### ✔ 3. Filtragem Avançada e Escalável

Substituímos querysets manuais por django-filters combinados com Q
Objects. \* A API suporta buscas complexas como:
`?keyword=preço&created_after=2023-01-01`. \* Busca textual
(case-insensitive) tanto na mensagem do usuário quanto na resposta do
bot.

### ✔ 4. Frontend com Context API

O UserContext mantém o estado global do usuário ("A" ou "B"), eliminando
prop drilling e garantindo que o Histórico e o Chat estejam sempre
sincronizados.

------------------------------------------------------------------------

## 📦 Como Rodar o Projeto

### 🟦 1. Clonar o repositório

``` bash
git clone https://github.com/seu-usuario/seu-projeto.git
cd seu-projeto
```

### 🟧 2. Backend (Django + DRF)

Entre na pasta do backend:

``` bash
cd backend
```

Crie e ative o ambiente virtual:

``` bash
python -m venv venv
# Windows:
venv\Scriptsctivate
# Linux/Mac:
source venv/bin/activate
```

Instale dependências:

``` bash
pip install -r requirements.txt
```

Realize as migrações e rode o servidor:

``` bash
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

📍 Backend rodando em: `http://localhost:8000/api/messages/`

### 🟩 3. Frontend (React + Vite)

Em outro terminal, entre na pasta do frontend:

``` bash
cd frontend
```

Instale as dependências e rode o projeto:

``` bash
npm install
npm run dev
```

📍 Frontend rodando em: `http://localhost:5173/`

------------------------------------------------------------------------

## 🔗 Funcionalidades da API

A comunicação entre Front e Back utiliza o arquivo
`frontend/src/api.js`. Além do CRUD padrão, a API possui endpoints
robustos:

  ----------------------------------------------------------------------------
  Método                  Endpoint                     Descrição
  ----------------------- ---------------------------- -----------------------
  GET                     /api/messages/?user_id=A     Lista histórico do
                                                       Usuário A

  GET                     /api/messages/?keyword=olá   Busca textual em
                                                       mensagens e respostas

  GET                     /api/messages/export_csv/    \[Extra\] Baixa
                                                       relatório CSV dos dados
                                                       filtrados
  ----------------------------------------------------------------------------

------------------------------------------------------------------------

## 📁 Estrutura de Pastas

    backend/
      chat_api/
        models.py
        views.py
        serializers.py
        urls.py
        filters.py   # Lógica de filtros avançados
      config/
        settings.py

    frontend/
      src/
        api.js
        App.jsx
        main.jsx
        contexts/
          UserContext.jsx
        components/
          UserSelector.jsx
          FiltersPanel.jsx
        pages/
          ChatPage.jsx
          HistoryPage.jsx

------------------------------------------------------------------------

## 🤖 Fluxo de Funcionamento

-   Usuário escolhe "User A" ou "User B".
-   Envia uma mensagem no Chat.
-   Backend salva a mensagem e automaticamente gera a resposta mockada
    (via Model.save).
-   Chat exibe mensagem + resposta instantaneamente.
-   Tela de histórico carrega todas as mensagens filtradas pelo usuário
    ativo, permitindo busca por data ou palavra-chave.

------------------------------------------------------------------------

## 📝 Decisões Técnicas (Resumo para Avaliadores)

-   **DRF & ViewSets:** Utilizado ModelViewSet para reduzir código
    boilerplate e manter o padrão RESTful.
-   **Defensive Programming:** No Frontend, utilizei referências de
    montagem (`mountedRef`) e tratamentos de erro centralizados para
    evitar falhas silenciosas ou memory leaks.
-   **Separação de Responsabilidades:**
    -   Model: Regras de Negócio (Bot response).
    -   Serializer: Validação de dados e proteção (read_only_fields).
    -   View: Interface HTTP e Filtros.
-   **Extensibilidade:** O backend está preparado para novas regras de
    bot sem alterar Views ou Serializers.

------------------------------------------------------------------------

## 🧠 Possíveis Melhorias Futuras

-   Adicionar WebSockets (Django Channels) para chat em tempo real.
-   Substituir lógica condicional do Bot por integração com OpenAI API.
-   Containerização com Docker Compose.
-   Testes automatizados (Pytest) para garantir integridade dos filtros
    complexos.
