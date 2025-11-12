class WorkTimeTracker {
    constructor() {
        this.apiBase = window.location.origin + '/api';
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.bindEvents();
        this.setDefaultDates();
    }

    setDefaultDates() {
        const today = new Date().toISOString().split('T')[0];
        const firstDay = new Date();
        firstDay.setDate(1);
        const firstDayStr = firstDay.toISOString().split('T')[0];
        
        document.getElementById('start-date').value = firstDayStr;
        document.getElementById('end-date').value = today;
    }

    async checkAuthentication() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showScreen(this.currentUser.role === 'admin' ? 'admin-screen' : 'employee-screen');
            this.updateUserInfo();
            
            if (this.currentUser.role === 'admin') {
                this.loadAdminDashboard();
                this.loadEmployeesForReports();
                this.loadEmployeesList();
            } else {
                this.loadEmployeeStatus();
                this.loadTodayEvents();
            }
        }
    }

    bindEvents() {
        // Login
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());
        document.getElementById('admin-logout-btn').addEventListener('click', () => this.logout());

        // Employee actions
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.recordEvent(e.currentTarget.dataset.event);
            });
        });

        // Admin actions
        document.getElementById('generate-pdf-btn').addEventListener('click', () => this.generateReport('pdf'));
        document.getElementById('generate-excel-btn').addEventListener('click', () => this.generateReport('excel'));
        document.getElementById('add-employee-btn').addEventListener('click', () => this.showEmployeeModal());
        document.getElementById('cancel-employee-btn').addEventListener('click', () => this.hideEmployeeModal());
        document.getElementById('close-modal-btn').addEventListener('click', () => this.hideEmployeeModal());
        document.getElementById('employee-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addEmployee();
        });

        // Notification
        document.getElementById('close-notification').addEventListener('click', () => {
            this.hideNotification();
        });

        // Close modal on background click
        document.getElementById('employee-modal').addEventListener('click', (e) => {
            if (e.target.id === 'employee-modal') {
                this.hideEmployeeModal();
            }
        });
    }

    async login() {
        const formData = new FormData(document.getElementById('login-form'));
        const credentials = {
            username: formData.get('username'),
            password: formData.get('password')
        };

        // Simulación de login para demo
        if (this.isDemoLogin(credentials)) {
            this.handleDemoLogin(credentials);
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(credentials)
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.currentUser = data;
                    localStorage.setItem('currentUser', JSON.stringify(data));
                    
                    if (data.role === 'admin') {
                        this.showScreen('admin-screen');
                        this.loadAdminDashboard();
                        this.loadEmployeesForReports();
                        this.loadEmployeesList();
                    } else {
                        this.showScreen('employee-screen');
                        this.loadEmployeeStatus();
                        this.loadTodayEvents();
                    }
                    
                    this.updateUserInfo();
                    this.hideError();
                    this.showNotification('Login exitoso', 'success');
                } else {
                    this.showError(data.error || 'Error en el login');
                }
            } else {
                this.showError('Error del servidor');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.handleDemoLogin(credentials); // Fallback a demo
        }
    }

    isDemoLogin(credentials) {
        const demoUsers = {
            '12345678': '5678', // Admin
            '87654321': '4321', // Cocina
            '11223344': '3344', // Sala
            '44332211': '2211'  // Office
        };
        return demoUsers[credentials.username] === credentials.password;
    }

    handleDemoLogin(credentials) {
        const demoUsers = {
            '12345678': { name: 'Admin Principal', role: 'admin', id: 1 },
            '87654321': { name: 'Carlos Rodríguez - Cocina', role: 'employee', id: 2 },
            '11223344': { name: 'María García - Sala', role: 'employee', id: 3 },
            '44332211': { name: 'Juan López - Office', role: 'employee', id: 4 }
        };

        const user = demoUsers[credentials.username];
        if (user) {
            this.currentUser = {
                employee_id: user.id,
                name: user.name,
                role: user.role,
                success: true
            };
            
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            
            if (user.role === 'admin') {
                this.showScreen('admin-screen');
                this.loadAdminDashboard();
                this.loadEmployeesForReports();
                this.loadEmployeesList();
            } else {
                this.showScreen('employee-screen');
                this.loadEmployeeStatus();
                this.loadTodayEvents();
            }
            
            this.updateUserInfo();
            this.hideError();
            this.showNotification('Login demo exitoso', 'success');
        } else {
            this.showError('Credenciales inválidas');
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showScreen('login-screen');
        document.getElementById('login-form').reset();
        this.showNotification('Sesión cerrada', 'success');
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    updateUserInfo() {
        if (this.currentUser) {
            document.getElementById('employee-name').textContent = this.currentUser.name;
            document.getElementById('admin-name').textContent = this.currentUser.name;
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('login-error');
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
    }

    hideError() {
        document.getElementById('login-error').classList.add('hidden');
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const messageEl = document.getElementById('notification-message');
        
        messageEl.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.remove('hidden');
        
        setTimeout(() => {
            this.hideNotification();
        }, 5000);
    }

    hideNotification() {
        document.getElementById('notification').classList.add('hidden');
    }

    async makeRequest(endpoint, options = {}) {
        try {
            const response = await fetch(`${this.apiBase}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Métodos auxiliares para demo
    getDemoEmployees() {
        return [
            { id: 1, full_name: 'Admin Principal', sector: 'Office', role: 'admin' },
            { id: 2, full_name: 'Carlos Rodríguez - Cocina', sector: 'Cocina', role: 'employee' },
            { id: 3, full_name: 'María García - Sala', sector: 'Sala', role: 'employee' },
            { id: 4, full_name: 'Juan López - Office', sector: 'Office', role: 'employee' }
        ];
    }

    getDemoRecords() {
        // Simular algunos registros para demo
        return [];
    }
}

// Inicializar la aplicación
const app = new WorkTimeTracker();