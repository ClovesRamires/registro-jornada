// Extender la clase principal para funcionalidad de empleado
Object.assign(WorkTimeTracker.prototype, {
    async loadEmployeeStatus() {
        try {
            // En demo, simular estado
            const demoStatus = this.getDemoEmployeeStatus();
            this.updateEmployeeUI(demoStatus);
        } catch (error) {
            console.error('Error loading employee status:', error);
            // En caso de error, usar estado por defecto
            this.updateEmployeeUI({ status: 'no_registro', last_event: null });
        }
    },

    getDemoEmployeeStatus() {
        // Simular estado basado en la hora actual para demo
        const now = new Date();
        const hour = now.getHours();
        const records = this.getDemoRecords();
        
        let status = 'no_registro';
        let lastEvent = null;

        if (hour >= 8 && hour < 9) status = 'trabajando';
        else if (hour >= 9 && hour < 10) status = 'pausa_fumar';
        else if (hour >= 10 && hour < 11) status = 'trabajando';
        else if (hour >= 11 && hour < 12) status = 'pausa_comida';
        else if (hour >= 12 && hour < 13) status = 'trabajando';
        else if (hour >= 13 && hour < 14) status = 'pausa_cena';
        else if (hour >= 14 && hour < 15) status = 'trabajando';
        else if (hour >= 15) status = 'finalizado';

        lastEvent = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        return { status, last_event: lastEvent };
    },

    updateEmployeeUI(data) {
        const statusElement = document.getElementById('current-status');
        const lastEventElement = document.getElementById('last-event-time');
        
        statusElement.textContent = this.getStatusText(data.status);
        statusElement.setAttribute('data-status', data.status);
        
        if (data.last_event) {
            lastEventElement.textContent = `Último evento: ${data.last_event}`;
        } else {
            lastEventElement.textContent = '';
        }

        this.updateActionButtons(data.status);
    },

    getStatusText(status) {
        const statusMap = {
            'no_registro': 'No iniciado',
            'no_iniciado': 'No iniciado',
            'trabajando': 'Trabajando',
            'pausa_fumar': 'En pausa para fumar',
            'pausa_comida': 'En pausa para comer',
            'pausa_cena': 'En pausa para cenar',
            'finalizado': 'Jornada finalizada'
        };
        return statusMap[status] || status;
    },

    updateActionButtons(status) {
        const buttons = {
            'start-btn': ['no_registro', 'no_iniciado'],
            'smoke-start-btn': ['trabajando'],
            'smoke-end-btn': ['pausa_fumar'],
            'lunch-start-btn': ['trabajando'],
            'lunch-end-btn': ['pausa_comida'],
            'dinner-start-btn': ['trabajando'],
            'dinner-end-btn': ['pausa_cena'],
            'end-btn': ['trabajando']
        };

        Object.keys(buttons).forEach(btnId => {
            const button = document.getElementById(btnId);
            if (button) {
                button.disabled = !buttons[btnId].includes(status);
            }
        });
    },

    async recordEvent(eventType) {
        try {
            // En demo, simular registro exitoso
            const eventTime = new Date().toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            
            this.showNotification(`Evento registrado: ${this.getEventText(eventType)} a las ${eventTime}`, 'success');
            
            // Actualizar estado localmente para demo
            const newStatus = this.getNewStatusAfterEvent(eventType);
            this.updateEmployeeUI({ 
                status: newStatus, 
                last_event: eventTime 
            });
            
            this.loadTodayEvents();
            
        } catch (error) {
            console.error('Error recording event:', error);
            this.showNotification('Error al registrar el evento', 'error');
        }
    },

    getEventText(eventType) {
        const eventMap = {
            'start': 'Inicio de jornada',
            'smoke_break_start': 'Inicio pausa para fumar',
            'smoke_break_end': 'Fin pausa para fumar',
            'lunch_break_start': 'Inicio pausa para comer',
            'lunch_break_end': 'Fin pausa para comer',
            'dinner_break_start': 'Inicio pausa para cenar',
            'dinner_break_end': 'Fin pausa para cenar',
            'end': 'Fin de jornada'
        };
        return eventMap[eventType] || eventType;
    },

    getNewStatusAfterEvent(eventType) {
        const statusMap = {
            'start': 'trabajando',
            'smoke_break_start': 'pausa_fumar',
            'smoke_break_end': 'trabajando',
            'lunch_break_start': 'pausa_comida',
            'lunch_break_end': 'trabajando',
            'dinner_break_start': 'pausa_cena',
            'dinner_break_end': 'trabajando',
            'end': 'finalizado'
        };
        return statusMap[eventType] || 'no_registro';
    },

    async loadTodayEvents() {
        try {
            // En demo, simular eventos del día
            const demoEvents = this.getDemoTodayEvents();
            this.displayTodayEvents(demoEvents);
        } catch (error) {
            console.error('Error loading today events:', error);
        }
    },

    getDemoTodayEvents() {
        const now = new Date();
        const events = [];
        
        // Agregar eventos basados en la hora actual para demo
        if (now.getHours() >= 8) {
            events.push({ time: '08:00', event: 'Inicio de jornada' });
        }
        if (now.getHours() >= 10) {
            events.push({ time: '10:00', event: 'Inicio pausa para fumar' });
            events.push({ time: '10:15', event: 'Fin pausa fumar' });
        }
        if (now.getHours() >= 12) {
            events.push({ time: '12:00', event: 'Inicio pausa para comer' });
        }
        if (now.getHours() >= 13) {
            events.push({ time: '13:00', event: 'Fin pausa comida' });
        }
        
        return events;
    },

    displayTodayEvents(events) {
        const eventsContainer = document.getElementById('today-events');
        
        if (events.length === 0) {
            eventsContainer.innerHTML = '<div class="no-events">No hay eventos registrados hoy</div>';
            return;
        }

        eventsContainer.innerHTML = events.map(event => `
            <div class="event-item">
                <span class="event-time">${event.time}</span>
                <span class="event-type">${event.event}</span>
            </div>
        `).join('');
    }
});