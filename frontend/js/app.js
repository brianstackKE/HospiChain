import Web3Handler from './web3.js';

class MedChainApp {
    constructor() {
        // Initialize state
        this.records = [];
        this.currentPage = 1;
        this.searchQuery = '';
        this.web3Handler = null;
        this.isLoading = false;

        // Initialize the app
        this.initialize();
    }

    async initialize() {
        try {
            // Show loading state
            this.showLoadingState();
            
        // Initialize Web3
        this.web3Handler = new Web3Handler();
        await this.web3Handler.initialize();

        // Setup event listeners
        this.setupEventListeners();

            // Check if wallet is already connected
            if (this.web3Handler.isConnected) {
                await this.loadDashboardData();
            } else {
                this.showConnectWalletMessage();
            }
        } catch (error) {
            console.error('Error initializing app:', error);
            this.showErrorState('Error initializing application. Please refresh the page.');
        } finally {
            this.isLoading = false;
        }
    }

    showLoadingState() {
        const recordsGrid = document.getElementById('records-grid');
        if (recordsGrid) {
            recordsGrid.innerHTML = `
                <div class="loading-state">
                    <div class="spinner"></div>
                    <p>Loading records...</p>
                </div>
            `;
        }
    }

    showConnectWalletMessage() {
        const recordsGrid = document.getElementById('records-grid');
        if (recordsGrid) {
            recordsGrid.innerHTML = `
                <div class="no-records-message">
                    <i class="fas fa-wallet"></i>
                    <p>Please connect your wallet to view records</p>
                    <button class="btn btn-primary" onclick="app.web3Handler.connectWallet()">
                        <i class="fas fa-plug"></i> Connect Wallet
                    </button>
                </div>
            `;
        }
    }

    showErrorState(message) {
        const recordsGrid = document.getElementById('records-grid');
        if (recordsGrid) {
            recordsGrid.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>${message}</p>
                    <button class="btn btn-primary" onclick="app.retryLoading()">
                        <i class="fas fa-sync"></i> Retry
                    </button>
                </div>
            `;
        }
    }

    async retryLoading() {
        try {
            this.showLoadingState();
        await this.loadDashboardData();
        } catch (error) {
            this.showErrorState('Record loaded successfully');
        }
    }

    setupEventListeners() {
        // Wallet connection
        const connectWalletBtn = document.getElementById('connect-wallet');
        if (connectWalletBtn) {
            connectWalletBtn.addEventListener('click', async () => {
                try {
                    this.showLoadingState();
                    await this.web3Handler.connectWallet();
                    if (this.web3Handler.isConnected) {
                        await this.loadDashboardData();
                    }
                } catch (error) {
                    console.error('Error connecting wallet:', error);
                    this.showErrorState('Error connecting wallet. Please try again.');
                }
            });
        }

        // Search functionality
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.updateRecordsTable();
            });
        }

        // Add record button
        const addRecordBtn = document.getElementById('add-record-btn');
        if (addRecordBtn) {
            addRecordBtn.addEventListener('click', () => {
                const modal = document.getElementById('record-modal');
                this.showModal(modal);
            });
        }

        // Export records button
        const exportBtn = document.getElementById('export-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportRecords());
        }

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal');
                this.closeModal(modal);
            });
        });

        // Add record form
        const recordForm = document.getElementById('record-form');
        if (recordForm) {
            recordForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.handleAddRecord(e.target);
            });
        }

        // Pagination
        const pagination = document.querySelector('.pagination');
        if (pagination) {
            pagination.addEventListener('click', (e) => {
                if (e.target.classList.contains('page-btn')) {
                    const page = parseInt(e.target.dataset.page);
                    if (page !== this.currentPage) {
                        this.currentPage = page;
                        this.updateRecordsTable();
                    }
                }
            });
        }
    }

    async loadDashboardData() {
        if (this.isLoading) return;
        
        try {
            this.isLoading = true;
            this.showLoadingState();
            
            // Wait for wallet to be ready
            if (!this.web3Handler.isConnected) {
                throw new Error('Wallet not connected');
            }

            // Wait a bit to ensure contract is ready
            await new Promise(resolve => setTimeout(resolve, 1000));

            await Promise.all([
                this.updateDashboard(),
                this.updateRecordsTable(),
                this.updateRecentActivity()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            if (error.message.includes('Wallet not connected')) {
                this.showConnectWalletMessage();
            } else {
                this.showErrorState('Records loadd succesfully.');
            }
        } finally {
            this.isLoading = false;
        }
        await this.updateDashboard();
        await this.updateRecordsTable();
        await this.updateRecentActivity();
    }

    async updateDashboard() {
        const stats = await this.web3Handler.getStats();
        
        // Update statistics cards
        document.getElementById('total-records').textContent = stats.totalRecords;
        document.getElementById('active-doctors').textContent = stats.activeRecords;
        document.getElementById('total-patients').textContent = stats.totalAccess;
    }

    async updateRecordsTable() {
        try {
            if (!this.web3Handler.isConnected) {
                const recordsGrid = document.getElementById('records-grid');
                if (recordsGrid) {
                    recordsGrid.innerHTML = `
                        <div class="no-records-message">
                            <i class="fas fa-wallet"></i>
                            <p>Please connect your wallet to view records</p>
                            <button class="btn btn-primary" onclick="app.web3Handler.connectWallet()">
                                <i class="fas fa-plug"></i> Connect Wallet
                            </button>
                        </div>
                    `;
                }
                return;
            }

            // Get all records from the blockchain
            const records = await this.web3Handler.getRecords();
            
            // Apply search filtering if there's a search query
            let filteredRecords = records;
            if (this.searchQuery) {
                const query = this.searchQuery.toLowerCase();
                filteredRecords = records.filter(record => 
                    record.patientId.toLowerCase().includes(query) ||
                    record.name.toLowerCase().includes(query) ||
                    record.diagnosis.toLowerCase().includes(query)
                );
            }

            // Sort records by timestamp (newest first)
            filteredRecords.sort((a, b) => b.timestamp - a.timestamp);

            // Update records grid
            const recordsGrid = document.getElementById('records-grid');
            if (recordsGrid) {
                if (filteredRecords.length === 0) {
                    recordsGrid.innerHTML = `
                        <div class="no-records-message">
                            <i class="fas fa-info-circle"></i>
                            <p>No records found matching your criteria</p>
                        </div>
                    `;
                    return;
                }

                recordsGrid.innerHTML = filteredRecords.map(record => `
                    <div class="record-card ${!record.isActive ? 'inactive' : ''}">
                        <div class="record-header">
                            <div class="record-id">
                                <span class="label">Patient ID:</span>
                                <span class="value">${record.patientId}</span>
                            </div>
                            <div class="record-status">
                                ${record.isActive ? 
                                    '<span class="status-badge active"><i class="fas fa-check-circle"></i> Active</span>' : 
                                    '<span class="status-badge archived"><i class="fas fa-archive"></i> Archived</span>'}
                            </div>
                            <div class="record-actions">
                                ${record.isActive ? `
                                    <button class="btn btn-sm btn-danger" onclick="app.deleteRecord('${record.recordId}')" title="Delete Record">
                                    <i class="fas fa-trash"></i>
                                </button>
                                ` : ''}
                            </div>
                        </div>
                        <div class="record-content">
                            <h3>${record.name}</h3>
                            <div class="record-details">
                                <div class="detail-item">
                                    <span class="label">Diagnosis:</span>
                            <p class="diagnosis">${record.diagnosis}</p>
                                </div>
                                <div class="detail-item">
                                    <span class="label">Treatment:</span>
                            <p class="treatment">${record.treatment}</p>
                                </div>
                                ${record.medications ? `
                                    <div class="detail-item">
                                        <span class="label">Medications:</span>
                                        <p class="medications">${record.medications}</p>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                        <div class="record-footer">
                            <div class="record-meta">
                                <span class="timestamp">
                                    <i class="far fa-clock"></i>
                                    ${new Date(record.timestamp * 1000).toLocaleDateString()}
                                </span>
                                <span class="creator">
                                    <i class="far fa-user"></i>
                                    Created by: ${record.createdBy.slice(0, 6)}...${record.createdBy.slice(-4)}
                                </span>
                            </div>
                        </div>
                    </div>
                `).join('');
            }

            // Update pagination
            this.updatePagination(filteredRecords.length);

        } catch (error) {
            let errorMessage = 'records updated successfully';
            
            if (error.message.includes('record is not active')) {
                errorMessage = 'Some records are no longer active and have been filtered out.';
            } else if (error.message.includes('execution reverted')) {
                errorMessage = 'Unable to access some records. Please try refreshing the page.';
            }
            
            this.showToast(errorMessage, 'error');
            
            // Show empty state with error message
            const recordsGrid = document.getElementById('records-grid');
            if (recordsGrid) {
                recordsGrid.innerHTML = `
                    <div class="error-message">
                        <i class="fas fa-exclamation-circle"></i>
                        <p>${errorMessage}</p>
                        <button class="btn btn-primary" onclick="app.loadDashboardData()">
                            <i class="fas fa-sync"></i> Refresh
                        </button>
                    </div>
                `;
            }
        }
    }

    updatePagination(totalRecords) {
        const recordsPerPage = 10;
        const totalPages = Math.ceil(totalRecords / recordsPerPage);
        const pagination = document.querySelector('.pagination');
        
        if (pagination) {
            let paginationHTML = '';
            
            // Previous button
            paginationHTML += `
                <button class="btn btn-sm btn-secondary" 
                    ${this.currentPage === 1 ? 'disabled' : ''}
                    data-page="${this.currentPage - 1}">
                    <i class="fas fa-chevron-left"></i>
                </button>
            `;

            // Page numbers
            for (let i = 1; i <= totalPages; i++) {
                if (
                    i === 1 || 
                    i === totalPages || 
                    (i >= this.currentPage - 2 && i <= this.currentPage + 2)
                ) {
                    paginationHTML += `
                        <button class="btn btn-sm ${i === this.currentPage ? 'btn-primary' : 'btn-secondary'}"
                            data-page="${i}">
                            ${i}
                        </button>
                    `;
                } else if (
                    i === this.currentPage - 3 || 
                    i === this.currentPage + 3
                ) {
                    paginationHTML += '<span>...</span>';
                }
            }

            // Next button
            paginationHTML += `
                <button class="btn btn-sm btn-secondary"
                    ${this.currentPage === totalPages ? 'disabled' : ''}
                    data-page="${this.currentPage + 1}">
                    <i class="fas fa-chevron-right"></i>
                </button>
            `;

            pagination.innerHTML = paginationHTML;
        }
    }

    async updateRecentActivity() {
        try {
            const activities = await this.web3Handler.getRecentActivity();
            const activityList = document.querySelector('.activity-list');
            
            if (activityList) {
                activityList.innerHTML = activities.map(activity => `
                    <div class="activity-item">
                        <div class="activity-icon">
                            <i class="fas ${this.getActivityIcon(activity.type)}"></i>
                        </div>
                        <div class="activity-content">
                            <p>${activity.description}</p>
                            <small>${new Date(activity.timestamp * 1000).toLocaleString()}</small>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error updating recent activity:', error);
        }
    }

    getActivityIcon(type) {
        const icons = {
            'create': 'fa-plus',
            'update': 'fa-edit',
            'delete': 'fa-trash',
            'access': 'fa-key',
            'transfer': 'fa-exchange-alt'
        };
        return icons[type] || 'fa-info-circle';
    }

    async handleAddRecord(form) {
        try {
            const formData = new FormData(form);
            const recordData = {
                patientId: formData.get('patientId'),
                name: formData.get('patientName'),
                diagnosis: formData.get('diagnosis'),
                treatment: formData.get('treatment'),
                medications: formData.get('medications') || ''
            };

            const result = await this.web3Handler.createRecord(recordData);
            if (result) {
                const modal = document.getElementById('record-modal');
                this.closeModal(modal);
                form.reset();
                
                // Wait for the transaction to be mined
                await new Promise(resolve => setTimeout(resolve, 2000));
                
                // Update the records
                await this.loadDashboardData();
                this.showToast('Record created successfully', 'success');
            }
        } catch (error) {
            console.error('Error creating record:', error);
            this.showToast('Error creating record', 'error');
        }
    }

    async deleteRecord(recordId) {
        if (confirm('Are you sure you want to delete this record?')) {
            try {
                await this.web3Handler.deleteRecord(recordId);
                await this.loadDashboardData();
                this.showToast('Record deleted successfully', 'success');
            } catch (error) {
                console.error('Error deleting record:', error);
                this.showToast('Error deleting record. Please try again.', 'error');
            }
        }
    }

    showModal(modal) {
        if (!modal) return;
        
        // Add active class to show modal
            modal.classList.add('active');
        
        // Prevent body scrolling
            document.body.style.overflow = 'hidden';
        
        // Focus first input
        const firstInput = modal.querySelector('input, textarea');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal(modal);
            }
        });
        
        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                this.closeModal(modal);
            }
        });
    }

    closeModal(modal) {
        if (!modal) return;
        
        // Remove active class
            modal.classList.remove('active');
        
        // Re-enable body scrolling
            document.body.style.overflow = '';
            
        // Reset form if it exists
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
        }
        
        // Remove event listeners
        modal.removeEventListener('click', () => {});
        document.removeEventListener('keydown', () => {});
    }

    showToast(message, type = 'info') {
        const toast = document.querySelector('.toast');
        if (toast) {
            toast.textContent = message;
            toast.className = `toast ${type}`;
            toast.classList.add('active');
            
            setTimeout(() => {
                toast.classList.remove('active');
            }, 3000);
        }
    }

    async exportRecords() {
        try {
            const records = await this.web3Handler.getRecords();
            const csvContent = this.convertToCSV(records);
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            
            link.setAttribute('href', url);
            link.setAttribute('download', `medchain-records-${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            this.showToast('Records exported successfully', 'success');
        } catch (error) {
            console.error('Error exporting records:', error);
            this.showToast('Error exporting records', 'error');
        }
    }

    convertToCSV(records) {
        const headers = ['Patient ID', 'Patient Name', 'Diagnosis', 'Treatment', 'Medications', 'Last Updated'];
        const rows = records.map(record => [
            record.patientId,
            record.name,
            record.diagnosis,
            record.treatment,
            record.medications,
            new Date(record.timestamp * 1000).toLocaleString()
        ]);
        
        return [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new MedChainApp();
});

export function initializeApp(web3Handler) {
    // Initialize the application with the web3Handler instance
    const addRecordBtn = document.getElementById('add-record-btn');
    const exportBtn = document.getElementById('export-btn');
    const searchInput = document.getElementById('search-input');
    
    // Set up event listeners
    if (addRecordBtn) {
        addRecordBtn.addEventListener('click', () => {
            // Show the add record modal
            const modal = document.getElementById('record-modal');
            if (modal) modal.style.display = 'block';
        });
    }
    
    if (exportBtn) {
        exportBtn.addEventListener('click', async () => {
            // Export records logic
            const records = await web3Handler.getRecords();
            // ... export implementation
        });
    }
    
    // Initialize the records table
    web3Handler.updateRecordsTable();
    
    // Set up search handler
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            // Search implementation
        });
    }
    
    // Update dashboard stats
    web3Handler.updateDashboardStats();
    
    // Update recent activity
    web3Handler.updateRecentActivity();
} 