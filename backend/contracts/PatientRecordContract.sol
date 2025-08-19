// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract PatientRecordContract {
    struct MedicalRecord {
        string patientId;
        string diagnosis;
        string prescription;
        string notes;
        uint256 timestamp;
        address createdBy;
    }

    mapping(string => MedicalRecord[]) private patientRecords;
    mapping(address => bool) private recordOwners;

    event RecordCreated(
        string patientId,
        string diagnosis,
        string prescription,
        string notes,
        uint256 timestamp,
        address createdBy
    );

    constructor() {
        recordOwners[msg.sender] = true;
    }

    function createRecord(
        string memory _patientId,
        string memory _diagnosis,
        string memory _prescription,
        string memory _notes
    ) public {
        require(bytes(_patientId).length > 0, "Patient ID cannot be empty");
        require(bytes(_diagnosis).length > 0, "Diagnosis cannot be empty");

        MedicalRecord memory newRecord = MedicalRecord({
            patientId: _patientId,
            diagnosis: _diagnosis,
            prescription: _prescription,
            notes: _notes,
            timestamp: block.timestamp,
            createdBy: msg.sender
        });

        patientRecords[_patientId].push(newRecord);
        recordOwners[msg.sender] = true;

        emit RecordCreated(
            _patientId,
            _diagnosis,
            _prescription,
            _notes,
            block.timestamp,
            msg.sender
        );
    }

    function getRecords(string memory _patientId) public view returns (MedicalRecord[] memory) {
        return patientRecords[_patientId];
    }

    function isRecordOwner(address _address) public view returns (bool) {
        return recordOwners[_address];
    }
} 