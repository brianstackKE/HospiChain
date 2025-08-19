const hre = require("hardhat");

async function main() {
  console.log("Deploying PatientRecordContract...");

  // Get the contract factory
  const PatientRecordContract = await hre.ethers.getContractFactory("PatientRecordContract");
  
  // Deploy the contract
  const patientRecord = await PatientRecordContract.deploy();
  
  // Wait for deployment to finish
  await patientRecord.waitForDeployment();

  const address = await patientRecord.getAddress();
  console.log("PatientRecordContract deployed to:", address);
}

// Handle errors
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}); 