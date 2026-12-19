// Local storage service as fallback when Firebase is not available
import { Department, Complaint, Profile } from './firebaseService';

const STORAGE_KEYS = {
  DEPARTMENTS: 'complaints_departments',
  COMPLAINTS: 'complaints_data',
  PROFILES: 'complaints_profiles'
};

// Initialize default departments
const defaultDepartments: Department[] = [
  { id: 'dept1', name: 'AI & DS', created_at: new Date().toISOString() },
  { id: 'dept2', name: 'Electrical', created_at: new Date().toISOString() },
  { id: 'dept3', name: 'Mechatronics', created_at: new Date().toISOString() },
  { id: 'dept4', name: 'Civil & Infrastructure', created_at: new Date().toISOString() },
  { id: 'dept5', name: 'Food Technology', created_at: new Date().toISOString() }
];

export const initializeLocalStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.DEPARTMENTS)) {
    localStorage.setItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(defaultDepartments));
  }
  if (!localStorage.getItem(STORAGE_KEYS.COMPLAINTS)) {
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROFILES)) {
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify([]));
  }
};

export const getLocalDepartments = (): Department[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.DEPARTMENTS);
    return data ? JSON.parse(data) : defaultDepartments;
  } catch {
    return defaultDepartments;
  }
};

export const getLocalComplaints = (): Complaint[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
    const complaints = data ? JSON.parse(data) : [];
    const departments = getLocalDepartments();
    const departmentMap = departments.reduce((acc, dept) => {
      acc[dept.id] = dept;
      return acc;
    }, {} as Record<string, Department>);
    
    return complaints.map((complaint: any) => ({
      ...complaint,
      department: complaint.department_id ? departmentMap[complaint.department_id] : undefined
    }));
  } catch {
    return [];
  }
};

export const getLocalComplaintsByUserId = (userId: string): Complaint[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
    const complaints = data ? JSON.parse(data) : [];
    const departments = getLocalDepartments();
    const departmentMap = departments.reduce((acc, dept) => {
      acc[dept.id] = dept;
      return acc;
    }, {} as Record<string, Department>);

    return complaints
      .filter((complaint: any) => complaint.user_id === userId)
      .map((complaint: any) => ({
        ...complaint,
        department: complaint.department_id ? departmentMap[complaint.department_id] : undefined
      }));
  } catch {
    return [];
  }
};

export const createLocalComplaint = (complaint: Omit<Complaint, 'id' | 'created_at' | 'updated_at'>): string => {
  const data = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
  const complaints = data ? JSON.parse(data) : [];
  const id = 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  
  const newComplaint = {
    id,
    user_id: complaint.user_id,
    department_id: complaint.department_id,
    title: complaint.title,
    description: complaint.description,
    status: complaint.status,
    year: complaint.year,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  complaints.push(newComplaint);
  localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
  return id;
};

export const updateLocalComplaintStatus = (complaintId: string, status: 'Pending' | 'In Progress' | 'Resolved'): void => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
    const complaints = data ? JSON.parse(data) : [];
    const complaint = complaints.find((c: any) => c.id === complaintId);
    
    if (complaint) {
      complaint.status = status;
      complaint.updated_at = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
    }
  } catch (error) {
    console.error('Error updating complaint status:', error);
  }
};

export const createLocalProfile = (profile: Omit<Profile, 'created_at'>): void => {
  const profiles = getLocalProfiles();
  const newProfile: Profile = {
    ...profile,
    created_at: new Date().toISOString()
  };
  
  profiles.push(newProfile);
  localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
};

export const saveUserCredentials = (email: string, password: string, name: string, departmentId?: string): void => {
  const users = getUserCredentials();
  users.push({ email, password, name, departmentId, role: 'student' });
  localStorage.setItem('user_credentials', JSON.stringify(users));
};

export const getUserCredentials = (): Array<{email: string, password: string, name: string, departmentId?: string, role: string}> => {
  try {
    const data = localStorage.getItem('user_credentials');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const validateLogin = (email: string, password: string): {valid: boolean, user?: any} => {
  const users = getUserCredentials();
  console.log('Stored users:', users);
  console.log('Login attempt:', { email, password });
  const user = users.find(u => u.email === email && u.password === password);
  console.log('Found user:', user);
  return { valid: !!user, user };
};

export const getLocalProfiles = (): Profile[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};