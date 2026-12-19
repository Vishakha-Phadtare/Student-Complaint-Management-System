import { createLocalComplaint, getLocalComplaints } from './localStorageService';

// Test function to create a complaint with department
export const createTestComplaint = () => {
  const testComplaint = {
    user_id: 'test_user',
    title: 'Test Complaint with Department',
    description: 'This is a test complaint to check department mapping',
    department_id: 'dept1', // AI & DS
    status: 'Pending' as const
  };
  
  const id = createLocalComplaint(testComplaint);
  console.log('Created test complaint with ID:', id);
  
  // Fetch and log all complaints to see if department is mapped
  const allComplaints = getLocalComplaints();
  console.log('All complaints after test:', allComplaints);
  
  return id;
};