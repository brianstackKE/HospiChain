class Web3Handler {
    constructor() {
        this.web3 = null;
        this.contract = null;
        this.account = null;
        this.chainId = null;
        this.isConnected = false;
    }

    async initialize() {
        if (typeof window.ethereum !== 'undefined') {
            try {
                // Initialize Web3
                this.web3 = new Web3(window.ethereum);
                
                // Set up event listeners
                window.ethereum.on('accountsChanged', this.handleAccountsChanged.bind(this));
                window.ethereum.on('chainChanged', this.handleChainChanged.bind(this));
                window.ethereum.on('disconnect', this.handleDisconnect.bind(this));

                // Check if already connected
                const accounts = await this.web3.eth.getAccounts();
                if (accounts.length > 0) {
                    await this.handleAccountsChanged(accounts);
                }

                return true;
            } catch (error) {
                console.error('Error initializing Web3:', error);
                this.showError(CONFIG.ERROR_MESSAGES.NETWORK_ERROR);
                return false;
            }
        } else {
            this.showError('Please install MetaMask to use this application');
            return false;
        }
    }

    async connectWallet() {
        try {
            const accounts = await window.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });
            
            await this.handleAccountsChanged(accounts);
            return true;
        } catch (error) {
            console.error('Error connecting wallet:', error);
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return false;
        }
    }

    async handleAccountsChanged(accounts) {
        if (accounts.length === 0) {
            this.handleDisconnect();
            return;
        }

        this.account = accounts[0];
        this.chainId = await this.web3.eth.getChainId();
        
        // Update UI
        document.getElementById('wallet-address').textContent = this.shortenAddress(this.account);
        document.getElementById('connected-account').textContent = this.shortenAddress(this.account);
        
        // Check network
        if (this.chainId !== parseInt(CONFIG.NETWORKS.sepolia.chainId, 16)) {
            await this.switchNetwork();
        } else {
            await this.initializeContract();
            this.isConnected = true;
            this.showSuccess(CONFIG.SUCCESS_MESSAGES.WALLET_CONNECTED);
            this.updateUI();
        }
    }

    async handleChainChanged(chainId) {
        this.chainId = parseInt(chainId, 16);
        if (this.chainId === parseInt(CONFIG.NETWORKS.sepolia.chainId, 16)) {
            await this.initializeContract();
            this.updateUI();
        } else {
            this.showError(CONFIG.ERROR_MESSAGES.WRONG_NETWORK);
        }
    }

    handleDisconnect() {
        this.account = null;
        this.chainId = null;
        this.isConnected = false;
        this.contract = null;
        
        // Update UI
        document.getElementById('wallet-address').textContent = 'Not Connected';
        document.getElementById('connected-account').textContent = 'Not Connected';
        document.getElementById('contract-address').textContent = 'Not Connected';
        document.getElementById('account-role').textContent = 'Not Connected';
    }

    async switchNetwork() {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: CONFIG.NETWORKS.sepolia.chainId }],
            });
        } catch (error) {
            if (error.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [CONFIG.NETWORKS.sepolia],
                    });
                } catch (addError) {
                    this.showError('Failed to add Sepolia network');
                }
            } else {
                this.showError(CONFIG.ERROR_MESSAGES.WRONG_NETWORK);
            }
        }
    }

    async initializeContract() {
        if (!CONFIG.CONTRACT_ADDRESS || !CONFIG.CONTRACT_ABI.length) {
            console.error('Contract address or ABI not set');
            return;
        }

        try {
            this.contract = new this.web3.eth.Contract(
                CONFIG.CONTRACT_ABI,
                CONFIG.CONTRACT_ADDRESS
            );

            // Update UI with contract address
            document.getElementById('contract-address').textContent = 
                this.shortenAddress(CONFIG.CONTRACT_ADDRESS);

            // Update user role display (now just shows "User")
            await this.updateUserRole();
        } catch (error) {
            console.error('Error initializing contract:', error);
            this.showError('Failed to initialize contract');
        }
    }

    async updateUserRole() {
        // Set all users as admin to bypass permission checks
        const userRoleEl = document.getElementById('user-role');
        const accountRoleEl = document.getElementById('account-role');
        if (userRoleEl) userRoleEl.textContent = 'Admin';
        if (accountRoleEl) accountRoleEl.textContent = 'Admin';
    }

    async createRecord(recordData) {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return false;
        }

        try {
            const { patientId, name, diagnosis, treatment, medications } = recordData;

            // Validate required fields
            if (!patientId || !name) {
                this.showError('Patient ID and Name are required fields.');
                return false;
            }

            const tx = await this.contract.methods.createRecord(
                patientId,
                name,
                diagnosis || '',
                treatment || '',
                medications || ''
            ).send({ from: this.account });

            this.showSuccess(CONFIG.SUCCESS_MESSAGES.RECORD_CREATED);
            return tx;
        } catch (error) {
            console.error('Error creating record:', error);
            this.showError('Transaction failed. Please try again.');
            return false;
        }
    }

    async updateRecord(recordId, recordData) {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return false;
        }

        try {
            const { diagnosis, treatment, medications } = recordData;
            const tx = await this.contract.methods.updateRecord(
                recordId,
                diagnosis,
                treatment,
                medications
            ).send({ from: this.account });

            this.showSuccess(CONFIG.SUCCESS_MESSAGES.RECORD_UPDATED);
            return tx;
        } catch (error) {
            console.error('Error updating record:', error);
            this.showError('Transaction failed. Please try again.');
            return false;
        }
    }

    async deleteRecord(recordId) {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return false;
        }

        try {
            const tx = await this.contract.methods.deleteRecord(recordId)
                .send({ from: this.account });

            this.showSuccess(CONFIG.SUCCESS_MESSAGES.RECORD_DELETED);
            return tx;
        } catch (error) {
            console.error('Error deleting record:', error);
            this.showError('Transaction failed. Please try again.');
            return false;
        }
    }

    async grantAccess(recordId, providerAddress) {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return false;
        }

        try {
            const tx = await this.contract.methods.grantAccess(recordId, providerAddress)
                .send({ from: this.account });

            this.showSuccess(CONFIG.SUCCESS_MESSAGES.ACCESS_GRANTED);
            return tx;
        } catch (error) {
            console.error('Error granting access:', error);
            this.showError(CONFIG.ERROR_MESSAGES.TRANSACTION_FAILED);
            return false;
        }
    }

    async revokeAccess(recordId, providerAddress) {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return false;
        }

        try {
            const tx = await this.contract.methods.revokeAccess(recordId, providerAddress)
                .send({ from: this.account });

            this.showSuccess(CONFIG.SUCCESS_MESSAGES.ACCESS_REVOKED);
            return tx;
        } catch (error) {
            console.error('Error revoking access:', error);
            this.showError(CONFIG.ERROR_MESSAGES.TRANSACTION_FAILED);
            return false;
        }
    }

    async getRecord(recordId) {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return null;
        }

        try {
            const record = await this.contract.methods.getRecord(recordId).call();
            return record;
        } catch (error) {
            console.error('Error getting record:', error);
            return null;
        }
    }

    async getPatientRecords(patientId) {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return [];
        }

        try {
            const recordIds = await this.contract.methods.getPatientRecords(patientId).call();
            const records = await Promise.all(
                recordIds.map(id => this.getRecord(id))
            );
            return records.filter(record => record);
        } catch (error) {
            console.error('Error getting patient records:', error);
            return [];
        }
    }

    async getRecords() {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return [];
        }

        try {
            // Get total number of records
            const totalRecords = await this.contract.methods.totalRecords().call();
            const records = [];

            // Fetch records in batches to avoid gas limits
            const batchSize = 10;
            for (let i = 1; i <= totalRecords; i += batchSize) {
                const batchPromises = [];
                for (let j = 0; j < batchSize && i + j <= totalRecords; j++) {
                    batchPromises.push(this.getRecord(i + j));
                }
                const batchResults = await Promise.all(batchPromises);
                records.push(...batchResults.filter(record => record));
            }
            return records;
        } catch (error) {
            console.error('Error getting records:', error);
            return [];
        }
    }

    async getRecentActivity() {
        if (!this.isConnected) {
            this.showError(CONFIG.ERROR_MESSAGES.WALLET_NOT_CONNECTED);
            return [];
        }

        try {
            // Get events from the last 24 hours
            const fromBlock = await this.web3.eth.getBlockNumber() - 6500; // approximately 24 hours
            const events = await Promise.all([
                // Record creation events
                this.contract.getPastEvents('RecordCreated', {
                    fromBlock,
                    toBlock: 'latest'
                }),
                // Record update events
                this.contract.getPastEvents('RecordUpdated', {
                    fromBlock,
                    toBlock: 'latest'
                }),
                // Record deletion events
                this.contract.getPastEvents('RecordDeleted', {
                    fromBlock,
                    toBlock: 'latest'
                }),
                // Access grant events
                this.contract.getPastEvents('AccessGranted', {
                    fromBlock,
                    toBlock: 'latest'
                }),
                // Access revoke events
                this.contract.getPastEvents('AccessRevoked', {
                    fromBlock,
                    toBlock: 'latest'
                })
            ]);

            // Combine and sort all events by timestamp
            const allEvents = events.flat().map(event => {
                let type, description;
                switch (event.event) {
                    case 'RecordCreated':
                        type = 'create';
                        description = `New record created for patient ${event.returnValues.patientId}`;
                        break;
                    case 'RecordUpdated':
                        type = 'update';
                        description = `Record ${event.returnValues.recordId} updated for patient ${event.returnValues.patientId}`;
                        break;
                    case 'RecordDeleted':
                        type = 'delete';
                        description = `Record ${event.returnValues.recordId} deleted for patient ${event.returnValues.patientId}`;
                        break;
                    case 'AccessGranted':
                        type = 'access';
                        description = `Access granted to provider ${this.shortenAddress(event.returnValues.provider)} for record ${event.returnValues.recordId}`;
                        break;
                    case 'AccessRevoked':
                        type = 'access';
                        description = `Access revoked from provider ${this.shortenAddress(event.returnValues.provider)} for record ${event.returnValues.recordId}`;
                        break;
                }

                return {
                    type,
                    description,
                    timestamp: event.returnValues.timestamp || Math.floor(Date.now() / 1000),
                    transactionHash: event.transactionHash
                };
            });

            // Sort by timestamp in descending order (most recent first)
            return allEvents.sort((a, b) => b.timestamp - a.timestamp).slice(0, 10); // Return only the 10 most recent events
        } catch (error) {
            console.error('Error getting recent activity:', error);
            return [];
        }
    }

    // Utility Methods
    shortenAddress(address) {
        if (!address) return 'Not Connected';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }

    showError(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        toastMessage.textContent = message;
        toast.classList.add('active');
        setTimeout(() => toast.classList.remove('active'), CONFIG.TOAST_DURATION);
    }

    showSuccess(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        toastMessage.textContent = message;
        toast.classList.add('active', 'success');
        setTimeout(() => {
            toast.classList.remove('active', 'success');
        }, CONFIG.TOAST_DURATION);
    }

    updateUI() {
        // Update dashboard stats
        this.updateDashboardStats();
        // Update records table
        this.updateRecordsTable();
        // Update recent activity
        this.updateRecentActivity();
    }

    async updateDashboardStats() {
        if (!this.contract) return;

        try {
            const totalRecords = await this.contract.methods.totalRecords().call();
            document.getElementById('total-records').textContent = totalRecords;
            // Additional stats updates can be added here
        } catch (error) {
            console.error('Error updating dashboard stats:', error);
        }
    }

    async getStats() {
        if (!this.contract) {
            return {
                totalRecords: 0,
                activeRecords: 0,
                totalAccess: 0
            };
        }

        try {
            const totalRecords = await this.contract.methods.totalRecords().call();
            // For now, we'll use totalRecords as activeRecords since we don't have a separate counter
            // In a real implementation, you might want to track active records separately
            const activeRecords = totalRecords;
            // For totalAccess, we'll need to implement a way to count access grants
            // This is a placeholder implementation
            const totalAccess = 0;

            return {
                totalRecords: parseInt(totalRecords),
                activeRecords: parseInt(activeRecords),
                totalAccess: totalAccess
            };
        } catch (error) {
            console.error('Error getting stats:', error);
            return {
                totalRecords: 0,
                activeRecords: 0,
                totalAccess: 0
            };
        }
    }

    async updateRecordsTable() {
        // Implementation for updating the records table
        // This will be implemented in app.js
    }

    async updateRecentActivity() {
        // Implementation for updating recent activity
        // This will be implemented in app.js
    }
}

// Export the Web3Handler class
export default Web3Handler;