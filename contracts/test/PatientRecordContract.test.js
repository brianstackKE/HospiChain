const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PatientRecordContract", function () {
  let patientRecord;
  let owner;
  let doctor;
  let patient;
  let otherDoctor;

  const TEST_PATIENT_ID = "P12345";
  const TEST_PATIENT_NAME = "John Doe";
  const TEST_DIAGNOSIS = "Common cold";
  const TEST_TREATMENT = "Rest and fluids";
  const TEST_MEDICATIONS = "Paracetamol";

  beforeEach(async function () {
    [owner, doctor, patient, otherDoctor] = await ethers.getSigners();
    const PatientRecordContract = await ethers.getContractFactory("PatientRecordContract");
    patientRecord = await PatientRecordContract.deploy();
    await patientRecord.deployed();
  });

  describe("Contract Deployment", function () {
    it("should deploy with correct initial state", async function () {
      expect(await patientRecord.totalRecords()).to.equal(0);
    });
  });

  describe("Record Creation", function () {
    it("should create a new patient record successfully", async function () {
      const tx = await patientRecord.connect(doctor).createRecord(
        TEST_PATIENT_ID,
        TEST_PATIENT_NAME,
        TEST_DIAGNOSIS,
        TEST_TREATMENT,
        TEST_MEDICATIONS
      );

      await expect(tx)
        .to.emit(patientRecord, "RecordCreated")
        .withArgs(1, TEST_PATIENT_ID, doctor.address);

      expect(await patientRecord.totalRecords()).to.equal(1);

      const record = await patientRecord.getRecord(1);
      expect(record.patientId).to.equal(TEST_PATIENT_ID);
      expect(record.name).to.equal(TEST_PATIENT_NAME);
      expect(record.diagnosis).to.equal(TEST_DIAGNOSIS);
      expect(record.treatment).to.equal(TEST_TREATMENT);
      expect(record.medications).to.equal(TEST_MEDICATIONS);
      expect(record.createdBy).to.equal(doctor.address);
      expect(record.isActive).to.be.true;
    });

    it("should revert when creating record with empty patient ID", async function () {
      await expect(
        patientRecord.connect(doctor).createRecord(
          "",
          TEST_PATIENT_NAME,
          TEST_DIAGNOSIS,
          TEST_TREATMENT,
          TEST_MEDICATIONS
        )
      ).to.be.revertedWith("PatientRecordContract: patient ID cannot be empty");
    });

    it("should revert when creating record with empty name", async function () {
      await expect(
        patientRecord.connect(doctor).createRecord(
          TEST_PATIENT_ID,
          "",
          TEST_DIAGNOSIS,
          TEST_TREATMENT,
          TEST_MEDICATIONS
        )
      ).to.be.revertedWith("PatientRecordContract: name cannot be empty");
    });
  });

  describe("Record Updates", function () {
    let recordId;

    beforeEach(async function () {
      const tx = await patientRecord.connect(doctor).createRecord(
        TEST_PATIENT_ID,
        TEST_PATIENT_NAME,
        TEST_DIAGNOSIS,
        TEST_TREATMENT,
        TEST_MEDICATIONS
      );
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === "RecordCreated");
      recordId = event.args.recordId;
    });

    it("should update record successfully by creator", async function () {
      const newDiagnosis = "Updated diagnosis";
      const newTreatment = "Updated treatment";
      const newMedications = "Updated medications";

      const tx = await patientRecord.connect(doctor).updateRecord(
        recordId,
        newDiagnosis,
        newTreatment,
        newMedications
      );

      await expect(tx)
        .to.emit(patientRecord, "RecordUpdated")
        .withArgs(recordId, TEST_PATIENT_ID, doctor.address);

      const updatedRecord = await patientRecord.getRecord(recordId);
      expect(updatedRecord.diagnosis).to.equal(newDiagnosis);
      expect(updatedRecord.treatment).to.equal(newTreatment);
      expect(updatedRecord.medications).to.equal(newMedications);
      expect(updatedRecord.lastModifiedBy).to.equal(doctor.address);
    });

    it("should revert when non-creator tries to update record", async function () {
      await expect(
        patientRecord.connect(otherDoctor).updateRecord(
          recordId,
          "New diagnosis",
          "New treatment",
          "New medications"
        )
      ).to.be.revertedWith("PatientRecordContract: only record creator can update");
    });

    it("should revert when updating non-existent record", async function () {
      await expect(
        patientRecord.connect(doctor).updateRecord(
          999,
          "New diagnosis",
          "New treatment",
          "New medications"
        )
      ).to.be.revertedWith("PatientRecordContract: record is not active");
    });
  });

  describe("Record Deletion", function () {
    let recordId;

    beforeEach(async function () {
      const tx = await patientRecord.connect(doctor).createRecord(
        TEST_PATIENT_ID,
        TEST_PATIENT_NAME,
        TEST_DIAGNOSIS,
        TEST_TREATMENT,
        TEST_MEDICATIONS
      );
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === "RecordCreated");
      recordId = event.args.recordId;
    });

    it("should delete record successfully by creator", async function () {
      const tx = await patientRecord.connect(doctor).deleteRecord(recordId);

      await expect(tx)
        .to.emit(patientRecord, "RecordDeleted")
        .withArgs(recordId, TEST_PATIENT_ID, doctor.address);

      expect(await patientRecord.totalRecords()).to.equal(0);
      await expect(patientRecord.getRecord(recordId))
        .to.be.revertedWith("PatientRecordContract: record is not active");
    });

    it("should revert when non-creator tries to delete record", async function () {
      await expect(
        patientRecord.connect(otherDoctor).deleteRecord(recordId)
      ).to.be.revertedWith("PatientRecordContract: only record creator can delete");
    });

    it("should revert when deleting already deleted record", async function () {
      await patientRecord.connect(doctor).deleteRecord(recordId);
      await expect(
        patientRecord.connect(doctor).deleteRecord(recordId)
      ).to.be.revertedWith("PatientRecordContract: record is already deleted");
    });
  });

  describe("Record Retrieval", function () {
    let recordId;

    beforeEach(async function () {
      const tx = await patientRecord.connect(doctor).createRecord(
        TEST_PATIENT_ID,
        TEST_PATIENT_NAME,
        TEST_DIAGNOSIS,
        TEST_TREATMENT,
        TEST_MEDICATIONS
      );
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === "RecordCreated");
      recordId = event.args.recordId;
    });

    it("should retrieve record by ID correctly", async function () {
      const record = await patientRecord.getRecord(recordId);
      expect(record.patientId).to.equal(TEST_PATIENT_ID);
      expect(record.name).to.equal(TEST_PATIENT_NAME);
      expect(record.diagnosis).to.equal(TEST_DIAGNOSIS);
    });

    it("should retrieve all records for a patient", async function () {
      // Create another record for the same patient
      await patientRecord.connect(doctor).createRecord(
        TEST_PATIENT_ID,
        TEST_PATIENT_NAME,
        "Second diagnosis",
        "Second treatment",
        "Second medications"
      );

      const patientRecords = await patientRecord.getPatientRecords(TEST_PATIENT_ID);
      expect(patientRecords.length).to.equal(2);
      expect(patientRecords[0]).to.equal(recordId);
    });

    it("should revert when retrieving non-existent record", async function () {
      await expect(
        patientRecord.getRecord(999)
      ).to.be.revertedWith("PatientRecordContract: record is not active");
    });
  });

  describe("Contract Pausing", function () {
    it("should pause and unpause the contract", async function () {
      await patientRecord.pause();
      await expect(
        patientRecord.connect(doctor).createRecord(
          TEST_PATIENT_ID,
          TEST_PATIENT_NAME,
          TEST_DIAGNOSIS,
          TEST_TREATMENT,
          TEST_MEDICATIONS
        )
      ).to.be.revertedWith("Pausable: paused");

      await patientRecord.unpause();
      await expect(
        patientRecord.connect(doctor).createRecord(
          TEST_PATIENT_ID,
          TEST_PATIENT_NAME,
          TEST_DIAGNOSIS,
          TEST_TREATMENT,
          TEST_MEDICATIONS
        )
      ).to.not.be.reverted;
    });
  });
}); 