// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title PatientRecordContract
 * @dev Smart contract for managing patient medical records on the blockchain
 * @author MedChain Solutions Ltd.
 */
contract PatientRecordContract is Pausable {
    using Counters for Counters.Counter;

    // State variables
    Counters.Counter private _recordIds;
    uint256 public totalRecords;

    // Struct to store patient record data
    struct PatientRecord {
        uint256 recordId;
        string patientId;
        string name;
        string diagnosis;
        string treatment;
        string medications;
        uint256 timestamp;
        address createdBy;
        address lastModifiedBy;
        bool isActive;
    }

    // Mapping from record ID to PatientRecord
    mapping(uint256 => PatientRecord) private records;
    
    // Mapping to track patient's records
    mapping(string => uint256[]) private patientRecords;

    // Events
    event RecordCreated(uint256 indexed recordId, string indexed patientId, address indexed createdBy);
    event RecordUpdated(uint256 indexed recordId, string indexed patientId, address indexed modifiedBy);
    event RecordDeleted(uint256 indexed recordId, string indexed patientId, address indexed deletedBy);

    constructor() {
        // No role setup needed
    }

    /**
     * @dev Create a new patient record
     * @param patientId The unique identifier of the patient
     * @param name Patient's name
     * @param diagnosis Medical diagnosis
     * @param treatment Treatment details
     * @param medications Prescribed medications
     */
    function createRecord(
        string memory patientId,
        string memory name,
        string memory diagnosis,
        string memory treatment,
        string memory medications
    ) external whenNotPaused {
        require(bytes(patientId).length > 0, "PatientRecordContract: patient ID cannot be empty");
        require(bytes(name).length > 0, "PatientRecordContract: name cannot be empty");

        _recordIds.increment();
        uint256 newRecordId = _recordIds.current();
        totalRecords++;

        records[newRecordId] = PatientRecord({
            recordId: newRecordId,
            patientId: patientId,
            name: name,
            diagnosis: diagnosis,
            treatment: treatment,
            medications: medications,
            timestamp: block.timestamp,
            createdBy: msg.sender,
            lastModifiedBy: msg.sender,
            isActive: true
        });

        patientRecords[patientId].push(newRecordId);

        emit RecordCreated(newRecordId, patientId, msg.sender);
    }

    /**
     * @dev Update an existing patient record
     * @param recordId The ID of the record to update
     * @param diagnosis Updated diagnosis
     * @param treatment Updated treatment details
     * @param medications Updated medications
     */
    function updateRecord(
        uint256 recordId,
        string memory diagnosis,
        string memory treatment,
        string memory medications
    ) external whenNotPaused {
        require(records[recordId].isActive, "PatientRecordContract: record is not active");
        require(records[recordId].createdBy == msg.sender, "PatientRecordContract: only record creator can update");
        
        records[recordId].diagnosis = diagnosis;
        records[recordId].treatment = treatment;
        records[recordId].medications = medications;
        records[recordId].lastModifiedBy = msg.sender;

        emit RecordUpdated(recordId, records[recordId].patientId, msg.sender);
    }

    /**
     * @dev Delete a patient record (soft delete)
     * @param recordId The ID of the record to delete
     */
    function deleteRecord(uint256 recordId) external whenNotPaused {
        require(records[recordId].isActive, "PatientRecordContract: record is already deleted");
        require(records[recordId].createdBy == msg.sender, "PatientRecordContract: only record creator can delete");
        
        records[recordId].isActive = false;
        totalRecords--;

        emit RecordDeleted(recordId, records[recordId].patientId, msg.sender);
    }

    /**
     * @dev Get a patient record by ID
     * @param recordId The ID of the record to retrieve
     * @return PatientRecord The patient record
     */
    function getRecord(uint256 recordId) external view returns (PatientRecord memory) {
        require(records[recordId].isActive, "PatientRecordContract: record is not active");
        return records[recordId];
    }

    /**
     * @dev Get all records for a specific patient
     * @param patientId The patient's ID
     * @return uint256[] Array of record IDs
     */
    function getPatientRecords(string memory patientId) external view returns (uint256[] memory) {
        return patientRecords[patientId];
    }

    /**
     * @dev Pause the contract
     */
    function pause() external {
        _pause();
    }

    /**
     * @dev Unpause the contract
     */
    function unpause() external {
        _unpause();
    }
} 