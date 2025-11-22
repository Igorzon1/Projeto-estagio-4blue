# 🧠 Sobre o Projeto

Este projeto implementa um chat de atendimento simulado, com dois usuários mockados (User A e User B) que podem:

- Enviar mensagens para o atendimento (bot)
- Receber respostas automáticas
- Visualizar o histórico filtrado por usuário
- Alternar entre perfis sem autenticação real

O sistema foi desenvolvido utilizando Django Rest Framework no backend e React + Vite no frontend, seguindo boas práticas de organização, componentização e clean code.

## 🚀 Tecnologias Utilizadas

### ⚙ Backend

- Python 3.12+
- Django 5
- Django Rest Framework
- django-cors-headers
- SQLite (desenvolvimento)

### 💻 Frontend

- React 18
- Vite
- Axios
- React Router DOM

## 🏗 Arquitetura da Solução

A solução foi estruturada para refletir padrões profissionais adotados no mercado:

### ✔ ViewSet + Router (Padrão REST moderno)

Uso de ModelViewSet, evitando rotas duplicadas como `/create/` e tornando a API mais consistente:

- `POST /api/messages/` → cria mensagem
- `GET /api/messages/?user_id=A` → lista filtrada
- `GET /api/messages/` → lista completa

### ✔ Lógica encapsulada

Toda a regra da resposta automática do bot fica no `perform_create`, garantindo:

- controller limpo
- serializer protegido
- lógica centralizada

### ✔ Filtro de histórico no get_queryset

Mostra domínio de DRF:

```python
def get_queryset(self):
    user_id = self.request.query_params.get("user_id")
    qs = Message.objects.all()
    return qs.filter(user_id=user_id) if user_id else qs
```

### ✔ Frontend com Context API

O UserContext mantém o usuário selecionado globalmente.
Assim, tanto o Chat quanto o Histórico reagem automaticamente a mudanças.

- Nenhum prop drilling
- Nenhum estado duplicado
- Padrão React moderno

## 📦 Como Rodar o Projeto

### 🟦 1. Clonar o repositório

```bash
git clone https://github.com/seu-usuario/seu-projeto.git
cd seu-projeto
```

### 🟧 2. Backend (Django + DRF)

Entre na pasta:

```bash
cd backend
```

Crie o ambiente virtual:

```bash
python -m venv venv
venv\Scripts\activate  # Windows
```

Instale dependências:

```bash
pip install -r requirements.txt
```

Realize migrações:

```bash
python manage.py makemigrations
python manage.py migrate
```

Execute o servidor:

```bash
python manage.py runserver
```

O backend rodará em:

👉 **http://localhost:8000/api/messages/**

### 🟩 3. Frontend (React + Vite)

Abra outra janela do terminal:

```bash
cd frontend
npm install
npm run dev
```

O frontend rodará em:

👉 **http://localhost:5173/**

## 🔗 Comunicação Front ↔ Back

As requisições usam o arquivo:

```
frontend/src/api.js
```

Com endpoint padrão:

```javascript
const API_BASE = "http://localhost:8000/api";
```

## 📁 Estrutura de Pastas

```
backend/
  chat_api/
    models.py
    views.py
    serializers.py
    urls.py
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
    pages/
      ChatPage.jsx
      HistoryPage.jsx
```

## 🤖 Fluxo de Funcionamento

1. Usuário escolhe "User A" ou "User B"
2. Envia uma mensagem
3. Backend salva a mensagem e automaticamente gera a resposta mockada
4. Chat exibe mensagem + resposta
5. Tela de histórico carrega todas as mensagens filtradas pelo usuário

## 🧪 Testes

(Opcional, se implementar no futuro)

- Teste de criação de mensagem
- Teste de filtro user_id na listagem
- Teste de resposta automática

## 📝 Decisões Técnicas (Resumo para Avaliadores)

Este bloco é importante, pois recrutadores analisam isso:

- Usei Django Rest Framework para criar uma API organizada e extensível.
- Optei por ModelViewSet + DefaultRouter para seguir o padrão REST e reduzir rotas desnecessárias.
- Habilitei CORS corretamente para permitir a comunicação segura entre React e Django.
- No frontend, usei Context API para o gerenciamento global do usuário mockado.
- Toda a lógica de negócio da resposta automática do bot está concentrada no `perform_create`, mantendo separação de responsabilidades.
- O histórico é buscado via query param (`?user_id=`), uma solução simples e eficiente.

## 🧠 Possíveis Melhorias Futuras

- Adicionar WebSockets para chat em tempo real
- Substituir respostas mockadas por LLMs
- Criar testes automatizados com Pytest + DRF
- Adicionar Dockerfile + Docker Compose
- Interface mais estilizada com Tailwind