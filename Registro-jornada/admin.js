// Extender la clase principal para funcionalidad de administrador
Object.assign(WorkTimeTracker.prototype, {
    async loadAdminDashboard() {
        try {
            // En demo, usar datos de ejemplo
            const demoData = this.getDemoDashboardData();
            this.displayDashboard(demoData);
        } catch (error) {
            console.error('Error loading admin dashboard:', error);
        }
    },

    getDemoDashboardData() {
        const employees = this.getDemoEmployees();
        const now = new Date();
        
        return employees.map(emp => {
            let status = 'no_registro';
            let lastEvent = null;
            
            // Simular estados diferentes para cada empleado
            if (emp.id === 1) { // Admin
                status = 'trabajando';
            } else if (emp.id === 2) { // Cocina
                status = now.getHours() >= 12 ? 'pausa_comida' : 'trabajando';
            } else if (emp.id === 3) { // Sala
                status = 'pausa_fumar';
            } else if (emp.id === 4) { // Office
                status = now.getHours() >= 14 ? 'finalizado' : 'trabajando';
            }
            
            lastEvent = `${(now.getHours() - Math.random() * 2).toFixed(0).padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
            
            return {
                id: emp.id,
                name: emp.full_name,
                sector: emp.sector,
                status: status,
                last_event: lastEvent
            };
        });
    },

    displayDashboard(employees) {
        const dashboard = document.getElementById('employees-dashboard');
        
        if (employees.length === 0) {
            dashboard.innerHTML = '<div class="no-data">No hay empleados registrados</div>';
            return;
        }
        
        dashboard.innerHTML = employees.map(employee => `
            <div class="employee-card">
                <h3>${employee.name}</h3>
                <div class="employee-sector">
                    <i class="fas fa-building"></i>
                    ${employee.sector}
                </div>
                <div class="employee-status" data-status="${employee.status}">
                    ${this.getStatusText(employee.status)}
                </div>
                ${employee.last_event ? `
                    <div class="employee-last-event">
                        Último evento: ${employee.last_event}
                    </div>
                ` : ''}
            </div>
        `).join('');
    },

    async loadEmployeesForReports() {
        try {
            const employees = this.getDemoEmployees();
            const select = document.getElementById('employee-select');
            select.innerHTML = '<option value="">Todos los empleados</option>' +
                employees.map(emp => 
                    `<option value="${emp.id}">${emp.full_name} - ${emp.sector}</option>`
                ).join('');
        } catch (error) {
            console.error('Error loading employees:', error);
        }
    },

    async loadEmployeesList() {
        try {
            const employees = this.getDemoEmployees();
            this.displayEmployeesList(employees);
        } catch (error) {
            console.error('Error loading employees list:', error);
        }
    },

    displayEmployeesList(employees) {
        const container = document.getElementById('employees-list');
        
        if (employees.length === 0) {
            container.innerHTML = '<div class="no-data">No hay empleados registrados</div>';
            return;
        }
        
        container.innerHTML = employees.map(employee => `
            <div class="employee-list-item">
                <div class="employee-info">
                    <h4>${employee.full_name}</h4>
                    <div class="employee-details">
                        <span>Sector: ${employee.sector}</span>
                        <span>Rol: ${employee.role}</span>
                    </div>
                </div>
                <div class="employee-actions">
                    <span class="badge ${employee.role === 'admin' ? 'badge-primary' : 'badge-secondary'}">
                        ${employee.role}
                    </span>
                </div>
            </div>
        `).join('');
    },

    async generateReport(type) {
        const form = document.getElementById('report-form');
        const formData = new FormData(form);
        
        const reportData = {
            start_date: formData.get('start_date'),
            end_date: formData.get('end_date'),
            employee_id: formData.get('employee_id') || null,
            report_type: type
        };

        // Validar fechas
        if (!reportData.start_date || !reportData.end_date) {
            this.showNotification('Por favor, seleccione ambas fechas', 'error');
            return;
        }

        // En demo, simular generación de reporte
        const employeeName = reportData.employee_id ? 
            document.getElementById('employee-select').selectedOptions[0].text : 'Todos los empleados';
            
        this.showNotification(
            `Reporte ${type.toUpperCase()} generado para ${employeeName} (${reportData.start_date} a ${reportData.end_date})`, 
            'success'
        );

        // En una implementación real, aquí se haría la llamada al API
        console.log('Generating report:', reportData);
    },

    showEmployeeModal() {
        document.getElementById('employee-modal').classList.remove('hidden');
    },

    hideEmployeeModal() {
        document.getElementById('employee-modal').classList.add('hidden');
        document.getElementById('employee-form').reset();
    },

    async addEmployee() {
        const formData = new FormData(document.getElementById('employee-form'));
        
        const employeeData = {
            full_name: formData.get('full_name'),
            document_number: formData.get('document_number'),
            social_security: formData.get('social_security'),
            sector: formData.get('sector'),
            role: formData.get('role')
        };

        // Validaciones básicas
        if (!employeeData.full_name || !employeeData.document_number || !employeeData.social_security) {
            this.showNotification('Por favor, complete todos los campos', 'error');
            return;
        }

        try {
            // En demo, simular éxito
            this.showNotification(`Empleado ${employeeData.full_name} agregado correctamente`, 'success');
            this.hideEmployeeModal();
            
            // Recargar listas
            this.loadEmployeesForReports();
            this.loadEmployeesList();
            
        } catch (error) {
            console.error('Error adding employee:', error);
            this.showNotification('Error al agregar empleado', 'error');
        }
    }
});