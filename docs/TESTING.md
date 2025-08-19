# MedChain Testing Documentation

## 1. Unit Tests

### Smart Contract Tests
```javascript
// Example test for PatientRecordContract
describe("PatientRecordContract", function() {
  let patientRecord;
  let owner;
  let doctor;
  let patient;

  beforeEach(async function() {
    [owner, doctor, patient] = await ethers.getSigners();
    const PatientRecordContract = await ethers.getContractFactory("PatientRecordContract");
    patientRecord = await PatientRecordContract.deploy();
  });

  describe("Access Control", function() {
    it("should allow only authorized doctors to add records", async function() {
      await expect(
        patientRecord.connect(patient).addRecord("test", "test", "test")
      ).to.be.revertedWith("Not authorized");
    });

    it("should allow patients to view their own records", async function() {
      // Test implementation
    });
  });

  describe("Record Management", function() {
    it("should store and retrieve patient records correctly", async function() {
      // Test implementation
    });

    it("should maintain record history", async function() {
      // Test implementation
    });
  });
});
```

### Backend API Tests
```python
# Example test for Flask endpoints
import pytest
from app import app

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_patient_registration(client):
    response = client.post('/api/register', json={
        'name': 'Test Patient',
        'email': 'test@example.com'
    })
    assert response.status_code == 200
    assert 'patient_id' in response.json

def test_record_retrieval(client):
    # Test implementation
    pass
```

### Frontend Component Tests
```javascript
// Example test for PatientRecord component
import { render, screen, fireEvent } from '@testing-library/react';
import PatientRecord from '../components/PatientRecord';

describe('PatientRecord Component', () => {
  it('renders patient information correctly', () => {
    const patient = {
      name: 'John Doe',
      records: []
    };
    render(<PatientRecord patient={patient} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('handles record updates properly', () => {
    // Test implementation
  });
});
```

## 2. Security Testing

### Smart Contract Security
1. Access Control Testing
   - Test unauthorized access attempts
   - Verify role-based permissions
   - Check emergency pause functionality

2. Reentrancy Protection
   - Test for reentrancy vulnerabilities
   - Verify state changes before external calls

3. Input Validation
   - Test boundary conditions
   - Verify data sanitization
   - Check for overflow/underflow

### API Security
1. Authentication Testing
   - JWT token validation
   - Session management
   - Password policies

2. Authorization Testing
   - Role-based access control
   - API endpoint permissions
   - Data access restrictions

3. Input Validation
   - SQL injection prevention
   - XSS protection
   - CSRF protection

## 3. Performance Testing

### Load Testing Scenarios
```javascript
// Example using k6 for load testing
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '1m', target: 50 },  // Ramp up
    { duration: '3m', target: 50 },  // Stay at peak
    { duration: '1m', target: 0 },   // Ramp down
  ],
};

export default function() {
  let response = http.get('http://localhost:3000/api/records');
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
  sleep(1);
}
```

### Performance Metrics
1. Response Time
   - API endpoint response times
   - Smart contract transaction times
   - Frontend component render times

2. Throughput
   - Maximum concurrent users
   - Transaction processing rate
   - Database query performance

3. Resource Utilization
   - CPU usage
   - Memory consumption
   - Network bandwidth

## 4. Integration Testing

### End-to-End Testing
```javascript
// Example Cypress test
describe('Patient Record Flow', () => {
  beforeEach(() => {
    cy.login('doctor@example.com', 'password');
  });

  it('should complete full patient record workflow', () => {
    cy.visit('/dashboard');
    cy.get('[data-testid="add-record"]').click();
    cy.get('[data-testid="patient-select"]').type('John Doe');
    cy.get('[data-testid="record-input"]').type('Test record');
    cy.get('[data-testid="submit-record"]').click();
    cy.get('[data-testid="success-message"]').should('be.visible');
  });
});
```

### Integration Scenarios
1. Patient Registration Flow
   - Frontend form submission
   - Backend validation
   - Blockchain record creation

2. Record Management Flow
   - Doctor authentication
   - Record creation
   - Patient access verification

3. Emergency Access Flow
   - Emergency access request
   - Authorization verification
   - Temporary access grant

## 5. Test Environment Setup

### Prerequisites
1. Node.js v14+
2. Python 3.8+
3. Hardhat
4. MetaMask
5. Ganache (for local blockchain testing)

### Running Tests
```bash
# Smart Contract Tests
npx hardhat test

# Backend Tests
pytest backend/tests/

# Frontend Tests
npm run test
npm run cypress:open

# Performance Tests
k6 run performance/load-test.js
```

## 6. Continuous Integration

The project uses GitHub Actions for CI/CD. Test automation includes:
1. Unit test execution
2. Security scanning
3. Performance benchmark
4. Integration test suite
5. Code coverage reporting

## 7. Test Coverage Requirements

- Smart Contracts: 90% coverage
- Backend API: 85% coverage
- Frontend Components: 80% coverage
- Integration Tests: All critical paths
- Security Tests: All identified vulnerabilities
- Performance Tests: All defined benchmarks 