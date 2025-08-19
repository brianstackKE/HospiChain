# MedChain - Blockchain Medical Records System

A decentralized application for managing medical records using blockchain technology.

## Prerequisites

1. **Node.js and npm**
   - Download and install from [nodejs.org](https://nodejs.org/)
   - Verify installation:
     ```bash
     node --version
     npm --version
     ```

2. **MetaMask Browser Extension**
   - Install from [metamask.io](https://metamask.io/)
   - Create a new wallet or import existing one
   - Get some test ETH from the [Sepolia Faucet](https://sepoliafaucet.com/)

3. **Sepolia Testnet Access**
   - You'll need an API key from a provider like Infura or Alchemy
   - Sign up at [Infura](https://infura.io/) or [Alchemy](https://www.alchemy.com/)
   - Create a new project and get your API key

4. **Hardhat Development Environment**
   - Install Hardhat globally (optional):
     ```bash
     npm install -g hardhat
     ```
   - Install project dependencies:
     ```bash
     npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox @nomiclabs/hardhat-ethers ethers
     ```
   - Initialize Hardhat (if not already initialized):
     ```bash
     npx hardhat
     ```
   - Configure `hardhat.config.js` with your network settings:
     ```javascript
     require("@nomicfoundation/hardhat-toolbox");
     require("dotenv").config();

     module.exports = {
       solidity: "0.8.19",
       networks: {
         sepolia: {
           url: process.env.WEB3_PROVIDER,
           accounts: [process.env.PRIVATE_KEY]
         }
       }
     };
     ```
   - Add your private key to `.env`:
     ```
     PRIVATE_KEY=your_wallet_private_key_here
     ```

## Smart Contract Development

1. **Compile Contracts**
   ```bash
   npx hardhat compile
   ```

2. **Run Tests**
   ```bash
   npx hardhat test
   ```

3. **Deploy Contracts**
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

4. **Verify Contracts on Etherscan**
   ```bash
   npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
   ```

5. **Run Local Network**
   ```bash
   npx hardhat node
   ```

6. **Deploy to Local Network**
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd medchain
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   - Copy `.env.example` to `.env`
   - Add your Sepolia provider URL:
     ```
     WEB3_PROVIDER=https://sepolia.infura.io/v3/YOUR-PROJECT-ID
     PORT=3000
     ```
   - Replace YOUR-PROJECT-ID with your actual Infura/Alchemy project ID

4. **Configure MetaMask**
   - Open MetaMask
   - Add Sepolia network if not already added:
     - Network Name: Sepolia Test Network
     - RPC URL: https://sepolia.infura.io/v3/YOUR-PROJECT-ID
     - Chain ID: 11155111
     - Currency Symbol: SepoliaETH
   - Get some test ETH from the [Sepolia Faucet](https://sepoliafaucet.com/)

## Running the Application

1. **Start the backend server**
   ```bash
   npm run dev
   ```
   This will start the server at http://localhost:3000

2. **Access the application**
   - Open your browser and go to http://localhost:3000
   - Make sure MetaMask is connected to the correct network
   - Click "Connect Wallet" in the application

## Using the Application

1. **Connect Wallet**
   - Click the "Connect Wallet" button
   - Approve the MetaMask connection request

2. **Add Records**
   - Click "Add New Record"
   - Fill in the patient details
   - Submit the transaction
   - Approve the transaction in MetaMask

3. **View Records**
   - All records are displayed in the main grid
   - Use the search bar to filter records
   - Click on a record to view details

4. **Export Records**
   - Click the "Export Records" button
   - Choose where to save the CSV file

## Development

- Frontend code is in the `frontend/` directory
- Backend code is in the `backend/` directory
- Smart contracts are in the `contracts/` directory

## Troubleshooting

1. **MetaMask Connection Issues**
   - Ensure MetaMask is installed and unlocked
   - Verify you're connected to Sepolia network
   - Check if you have enough SepoliaETH for gas
   - Try refreshing the page

2. **Transaction Failures**
   - Ensure you have enough SepoliaETH for gas
   - Verify you're connected to Sepolia network
   - Check the console for error messages
   - Verify your Infura/Alchemy API key is correct

3. **Server Connection Issues**
   - Ensure the backend server is running
   - Check if the port 3000 is available
   - Verify your .env configuration

## Support

For any issues or questions, please open an issue in the repository. 