import { database } from './firebase';
import { ref, get, set } from 'firebase/database';

// Initialize Firebase with default data
export const initializeFirebaseData = async () => {
  try {
    console.log('🚀 Initializing Firebase data...');
    
    // Check if departments exist, if not create them
    const departmentsRef = ref(database, 'departments');
    const departmentsSnapshot = await get(departmentsRef);
    
    if (!departmentsSnapshot.exists()) {
      console.log('📦 No departments found. Creating default departments...');
      const defaultDepartments = {
        'dept1': { id: 'dept1', name: 'AI & DS', created_at: new Date().toISOString() },
        'dept2': { id: 'dept2', name: 'Electrical', created_at: new Date().toISOString() },
        'dept3': { id: 'dept3', name: 'Mechatronics', created_at: new Date().toISOString() },
        'dept4': { id: 'dept4', name: 'Civil & Infrastructure', created_at: new Date().toISOString() },
        'dept5': { id: 'dept5', name: 'Food Technology', created_at: new Date().toISOString() }
      };
      
      await set(departmentsRef, defaultDepartments);
      console.log('✅ Default departments created in Firebase');
    } else {
      console.log('✅ Departments already exist in Firebase');
    }
    
    // Initialize admins node if it doesn't exist
    const adminsRef = ref(database, 'admins');
    const adminsSnapshot = await get(adminsRef);

    if (!adminsSnapshot.exists()) {
      console.log('🔑 No admins found. Creating default admin...');
      const defaultAdmin = {
        'admin1': {
          id: 'admin1',
          name: 'Main Admin',
          email: 'admin@example.com',
          password: 'admin@123',
          role: 'admin',
          createdAt: new Date().toISOString()
        }
      };
      await set(adminsRef, defaultAdmin);
      console.log('✅ Default admin created in Firebase (admin@example.com / admin@123)');
    } else {
      console.log('✅ Admins already exist in Firebase');
    }

    // Initialize complaints node if it doesn't exist
    const complaintsRef = ref(database, 'complaints');
    const complaintsSnapshot = await get(complaintsRef);
    
    if (!complaintsSnapshot.exists()) {
      await set(complaintsRef, {});
      console.log('✅ Complaints node initialized in Firebase');
    }
    
    // Initialize profiles node if it doesn't exist
    const profilesRef = ref(database, 'profiles');
    const profilesSnapshot = await get(profilesRef);
    
    if (!profilesSnapshot.exists()) {
      await set(profilesRef, {});
      console.log('✅ Profiles node initialized in Firebase');
    }
    
    console.log('✨ Firebase initialization completed successfully');
    return true;
  } catch (error) {
    console.error('❌ Firebase initialization failed:', error);
    return false;
  }
};

// Test Firebase connection
export const testFirebaseConnection = async (): Promise<boolean> => {
  try {
    const testRef = ref(database, 'departments');
    await get(testRef);
    return true;
  } catch (error) {
    console.error('Firebase connection test failed:', error);
    return false;
  }
};