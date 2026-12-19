import { database } from './firebase';
import { ref, push, set, get, update } from 'firebase/database';
import { testFirebaseConnection } from './initFirebase';
import { 
  initializeLocalStorage, 
  getLocalDepartments, 
  createLocalComplaint,
  updateLocalComplaintStatus,
  createLocalProfile
} from './localStorageService';

// Initialize local storage as fallback
initializeLocalStorage();

export interface Department {
  id: string;
  name: string;
  created_at: string;
}

export interface Complaint {
  id: string;
  user_id: string;
  department_id?: string;
  title: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  created_at: string;
  updated_at: string;
  department?: { name: string };
  year:number;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  department_id?: string;
  created_at: string;
  year:number
}



// Department operations
export const getDepartments = async (): Promise<Department[]> => {
  try {
    const departmentsRef = ref(database, 'departments');
    const snapshot = await get(departmentsRef);
    
    if (snapshot.exists()) {
      const departmentsData = snapshot.val();
      return Object.values(departmentsData).filter((dept: any) => dept && dept.id);
    } else {
      // Initialize departments in Firebase if they don't exist
      const defaultDepartments = getLocalDepartments();
      const departmentsObj = defaultDepartments.reduce((acc, dept) => {
        acc[dept.id] = dept;
        return acc;
      }, {} as Record<string, Department>);
      
      await set(departmentsRef, departmentsObj);
      return defaultDepartments;
    }
  } catch (error) {
    console.error('Error fetching departments from Firebase, using local storage:', error);
    return getLocalDepartments().filter(dept => dept && dept.id);
  }
};

// Complaint operations
export const createComplaint = async (complaint: Omit<Complaint, 'id' | 'created_at' | 'updated_at'>): Promise<string> => {
  try {
    console.log('Attempting to create complaint in Firebase:', complaint);
    
    // Test Firebase connection first
    const isConnected = await testFirebaseConnection();
    if (!isConnected) {
      console.warn('Firebase not connected, using local storage');
      return createLocalComplaint(complaint);
    }
    
    const complaintsRef = ref(database, 'complaints');
    const newComplaintRef = push(complaintsRef);
    const complaintId = newComplaintRef.key!;
    
    const complaintData = {
      id: complaintId,
      year: complaint.year,
      user_id: complaint.user_id,
      title: complaint.title,
      description: complaint.description,
      status: complaint.status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...(complaint.department_id && { department_id: complaint.department_id })
    };
    
    await set(newComplaintRef, complaintData);
    console.log('Complaint created successfully in Firebase:', complaintId);
    return complaintId;
  } catch (error) {
    console.error('Error creating complaint in Firebase, using local storage:', error);
    return createLocalComplaint(complaint);
  }
};

export const getComplaints = async (): Promise<Complaint[]> => {
  try {
    const complaintsRef = ref(database, 'complaints');
    const snapshot = await get(complaintsRef);
    
    if (snapshot.exists()) {
      const complaintsData = snapshot.val();
      const departments = await getDepartments();
      const departmentMap = departments.reduce((acc, dept) => {
        acc[dept.id] = dept;
        return acc;
      }, {} as Record<string, Department>);
      
      return Object.values(complaintsData).map((complaint: any) => ({
        ...complaint,
        department: complaint.department_id ? departmentMap[complaint.department_id] : undefined
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching complaints from Firebase:', error);
    return [];
  }
};

export const getComplaintsByUserId = async (userId: string): Promise<Complaint[]> => {
  try {
    const complaintsRef = ref(database, 'complaints');
    const snapshot = await get(complaintsRef);
    
    if (snapshot.exists()) {
      const complaintsData = snapshot.val();
      const departments = await getDepartments();
      const departmentMap = departments.reduce((acc, dept) => {
        acc[dept.id] = dept;
        return acc;
      }, {} as Record<string, Department>);
      
      return Object.values(complaintsData)
        .filter((complaint: any) => complaint.user_id === userId)
        .map((complaint: any) => ({
          ...complaint,
          department: complaint.department_id ? departmentMap[complaint.department_id] : undefined
        }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching user complaints from Firebase:', error);
    return [];
  }
};

export const updateComplaintStatus = async (complaintId: string, status: 'Pending' | 'In Progress' | 'Resolved'): Promise<void> => {
  try {
    const complaintRef = ref(database, `complaints/${complaintId}`);
    await update(complaintRef, {
      status,
      updated_at: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error updating complaint status in Firebase, using local storage:', error);
    updateLocalComplaintStatus(complaintId, status);
  }
};

// Profile operations
export const createProfile = async (profile: Omit<Profile, 'created_at'>): Promise<void> => {
  try {
    const profileRef = ref(database, `profiles/${profile.id}`);
    const profileData = {
      ...profile,
      created_at: new Date().toISOString()
    };
    await set(profileRef, profileData);
  } catch (error) {
    console.error('Error creating profile in Firebase, using local storage:', error);
    createLocalProfile(profile);
  }
};

export const getProfile = async (userId: string): Promise<Profile | null> => {
  try {
    const profileRef = ref(database, `profiles/${userId}`);
    const snapshot = await get(profileRef);
    
    if (snapshot.exists()) {
      return {
        id: userId,
        ...snapshot.val()
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching profile from Firebase:', error);
    return null;
  }
};