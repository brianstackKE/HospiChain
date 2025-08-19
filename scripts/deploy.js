const hre = require("hardhat");

async function main() {
  console.log("Deploying PatientRecordContract to Sepolia...");

  const PatientRecordContract = await hre.ethers.getContractFactory("PatientRecordContract");
  const patientRecordContract = await PatientRecordContract.deploy();

  // Wait for deployment to finish
  await patientRecordContract.waitForDeployment();

  const deployedAddress = await patientRecordContract.getAddress();
  console.log("PatientRecordContract deployed to:", deployedAddress);

  // Get the deployment transaction
  const deployTx = patientRecordContract.deploymentTransaction();
  console.log("Transaction hash:", deployTx.hash);

  // Wait for a few block confirmations
  console.log("Waiting for block confirmations...");
  await deployTx.wait(5);

  // Verify the contract on Etherscan
  console.log("Verifying contract on Etherscan...");
  try {
    await hre.run("verify:verify", {
      address: deployedAddress,
      constructorArguments: [],
    });
    console.log("Contract verified successfully on Etherscan");
    console.log("View your contract at: https://sepolia.etherscan.io/address/" + deployedAddress);
  } catch (error) {
    console.error("Error verifying contract on Etherscan:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 