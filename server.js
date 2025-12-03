const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

// O Vercel usa a variável de ambiente PORT. Se rodar localmente, usa 3000.
const PORT = process.env.PORT || 3000; 
const AGENDAMENTOS_FILE = path.join(__dirname, 'agendamentos.json');

// --- Funções de Leitura e Escrita de Dados ---

// Lê os agendamentos do arquivo JSON
const loadAgendamentos = () => {
    try {
        const data = fs.readFileSync(AGENDAMENTOS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Erro ao ler agendamentos:', error.message);
        return [];
    }
};

// Salva os agendamentos no arquivo JSON
const saveAgendamentos = (agendamentos) => {
    try {
        fs.writeFileSync(AGENDAMENTOS_FILE, JSON.stringify(agendamentos, null, 2), 'utf8');
    } catch (error) {
        console.error('Erro ao salvar agendamentos:', error.message);
    }
};

// --- Configurações do Middleware ---

// Middleware para processar JSON e dados de formulário
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuração de diretórios estáticos: serve arquivos da pasta 'public'
app.use(express.static(path.join(__dirname, 'public'))); 

// --- Rotas da API ---

// Rota POST para receber novos agendamentos
app.post('/api/agendamentos', (req, res) => {
    const agendamentos = loadAgendamentos();
    const novoAgendamento = {
        id: Date.now().toString(), // ID único baseado no tempo
        ...req.body,
        status: 'PENDENTE'
    };
    agendamentos.push(novoAgendamento);
    saveAgendamentos(agendamentos);
    res.status(201).json({ message: 'Agendamento criado com sucesso!', agendamento: novoAgendamento });
});

// Rota GET para listar todos os agendamentos (para o dashboard)
app.get('/api/agendamentos', (req, res) => {
    const agendamentos = loadAgendamentos();
    res.json(agendamentos);
});

// Rota PUT para atualizar o status do agendamento
app.put('/api/agendamentos/:id', (req, res) => {
    const agendamentos = loadAgendamentos();
    const id = req.params.id;
    const { status } = req.body;

    const index = agendamentos.findIndex(a => a.id === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }

    agendamentos[index].status = status;
    saveAgendamentos(agendamentos);

    res.json({ message: `Status do agendamento ${id} atualizado para ${status}.` });
});


// --- Rota Coringa para Servir Páginas Estáticas (Correção para o Vercel) ---
// Qualquer requisição que não for '/api/' tenta servir um arquivo da pasta 'public'.
// Isso é crucial para que URLs como /dashboard.html sejam encontradas.

app.get('/:page', (req, res, next) => {
    const filename = req.params.page;
    const filePath = path.join(__dirname, 'public', filename);

    if (filename.endsWith('.html') || filename.endsWith('.css') || filename.endsWith('.js') || filename.endsWith('.jpg')) {
        return res.sendFile(filePath, (err) => {
            if (err) {
                // Se o arquivo não existir, passa para o próximo middleware (ou retorna 404)
                if (err.code === 'ENOENT') {
                    return res.status(404).send('Página ou arquivo não encontrado.');
                }
                next(err);
            }
        });
    }

    // Se não for um dos tipos de arquivo acima, segue para o próximo (o Vercel)
    next();
});


// --- Exportação do Express para o Vercel ---

// REMOVA O app.listen(...)
// O Vercel inicializa o servidor por conta própria; basta exportar o app.
module.exports = app;