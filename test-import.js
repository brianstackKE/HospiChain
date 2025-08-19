const fs = require('fs');
const path = require('path');

const openzeppelinPath = path.join(__dirname, 'node_modules', '@openzeppelin', 'contracts');
console.log('Checking OpenZeppelin path:', openzeppelinPath);

if (fs.existsSync(openzeppelinPath)) {
    console.log('OpenZeppelin directory exists');
    const securityPath = path.join(openzeppelinPath, 'security');
    if (fs.existsSync(securityPath)) {
        console.log('Security directory exists');
        const pausablePath = path.join(securityPath, 'Pausable.sol');
        if (fs.existsSync(pausablePath)) {
            console.log('Pausable.sol exists');
        } else {
            console.log('Pausable.sol NOT found');
        }
    } else {
        console.log('Security directory NOT found');
    }
} else {
    console.log('OpenZeppelin directory NOT found');
} 