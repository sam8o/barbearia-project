// Arquivo: dashboard.js
document.addEventListener('DOMContentLoaded', () => {
    const listContainer = document.getElementById('agendamentos-list');

    // Função para buscar agendamentos do backend
    const fetchAgendamentos = async () => {
        try {
            listContainer.innerHTML = `<p id="loading-message" class="loading-message">Carregando agendamentos...</p>`;
            
            const response = await fetch('/api/agendamentos');
            if (!response.ok) {
                throw new Error('Erro ao buscar dados do servidor.');
            }
            const agendamentos = await response.json();
            
            renderAgendamentos(agendamentos);

        } catch (error) {
            console.error('Erro ao buscar agendamentos:', error);
            listContainer.innerHTML = `<p class="loading-message" style="color: #dc3545;">Erro ao carregar agendamentos. Tente recarregar a página.</p>`;
        }
    };

    // Função para renderizar os agendamentos na página
    const renderAgendamentos = (agendamentos) => {
        listContainer.innerHTML = ''; // Limpa a lista
        
        if (agendamentos.length === 0) {
            listContainer.innerHTML = `<p class="loading-message">Nenhum agendamento pendente.</p>`;
            return;
        }

        agendamentos.forEach(agendamento => {
            const card = document.createElement('div');
            card.classList.add('agendamento-card-item');
            card.dataset.id = agendamento.id;

            // Formatação de data e hora
            const agendamentoDate = new Date(agendamento.date + 'T' + agendamento.time + ':00');
            const dataFormatada = agendamentoDate.toLocaleDateString('pt-BR');
            const horaFormatada = agendamento.time; 

            // Conteúdo do Card
            card.innerHTML = `
                <h3>${agendamento.name} <span class="status-badge status-${agendamento.status}">${agendamento.status}</span></h3>
                <div class="info-item">
                    <span class="label">Serviço:</span>
                    <span class="value">${agendamento.service.toUpperCase().replace('_', ' + ')}</span>
                </div>
                <div class="info-item">
                    <span class="label">Data/Hora:</span>
                    <span class="value">${dataFormatada} às ${horaFormatada}</span>
                </div>
                <div class="info-item">
                    <span class="label">Telefone:</span>
                    <span class="value">${agendamento.phone}</span>
                </div>
                <div class="info-item">
                    <span class="label">Observação:</span>
                    <span class="value">${agendamento.notes || 'Nenhuma'}</span>
                </div>

                ${agendamento.status === 'Pendente' ? `
                    <div class="card-actions">
                        <button class="action-btn confirm-btn" data-action="Confirmado" data-id="${agendamento.id}">Confirmar</button>
                        <button class="action-btn cancel-btn" data-action="Cancelado" data-id="${agendamento.id}">Cancelar</button>
                    </div>
                ` : ''}
            `;
            listContainer.appendChild(card);
        });

        // Adiciona listeners para os botões de ação
        document.querySelectorAll('.action-btn').forEach(button => {
            button.addEventListener('click', handleStatusUpdate);
        });
    };
    
    // Função para atualizar o status no servidor
    const handleStatusUpdate = async (e) => {
        const id = e.target.dataset.id;
        const status = e.target.dataset.action;

        if (!confirm(`Tem certeza que deseja mudar o status do agendamento ${id} para ${status}?`)) {
            return;
        }

        try {
            await fetch(`/api/agendamentos/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status })
            });
            
            // Recarrega a lista após a atualização
            fetchAgendamentos();

        } catch (error) {
            console.error('Erro ao atualizar status:', error);
            alert('Não foi possível atualizar o status. Verifique o servidor.');
        }
    };

    // Inicializa o carregamento dos agendamentos
    fetchAgendamentos();
});