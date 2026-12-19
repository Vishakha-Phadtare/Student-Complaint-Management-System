import { database } from './firebase';
import { ref, push, set, get, update, remove } from 'firebase/database';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  year: number;
  department_id: string;
  role: 'student';
  createdAt: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'teacher';
  createdAt: string;
}

export type NewUser = Omit<User, 'id' | 'createdAt'>;

// Hardcoded fallback admin credentials (used if Firebase is unavailable or not seeded)
const FALLBACK_ADMIN: Admin = {
  id: 'admin1',
  name: 'Main Admin',
  email: 'admin@example.com',
  password: 'admin@123',
  role: 'admin',
  createdAt: new Date().toISOString(),
};

// ─── Create student user in Firebase ─────────────────────────────────────────
export const createUser = async (
  userData: Partial<NewUser> & {
    name: string;
    email: string;
    password: string;
    year: number | string;
    department_id?: string;
    role?: 'student';
  }
): Promise<string> => {
  try {
    console.log('📝 Creating user:', userData.email);

    if (!userData.email || !userData.password || !userData.name) {
      throw new Error('Missing required fields: name, email, or password');
    }

    // Check if user already exists
    const usersRef = ref(database, 'users');
    const snapshot = await get(usersRef);

    if (snapshot.exists()) {
      const users = Object.values(snapshot.val()) as User[];
      const existingUser = users.find(u => u.email === userData.email);
      if (existingUser) {
        console.warn('⚠️ User already exists with email:', userData.email);
        throw new Error('User with this email already exists');
      }
    }

    // Create new user
    const newUserRef = push(usersRef);
    const userId = newUserRef.key!;

    const user: User = {
      id: userId,
      name: userData.name,
      email: userData.email,
      password: userData.password,
      // Ensure year is always stored as a number
      year: typeof userData.year === 'string' ? parseInt(userData.year, 10) : (userData.year ?? 1),
      department_id: userData.department_id ?? '',
      role: userData.role ?? 'student',
      createdAt: new Date().toISOString(),
    };

    await set(newUserRef, user);
    console.log('✅ User created successfully in Firebase:', userId);
    return userId;
  } catch (error: any) {
    console.error('❌ Error creating user in Firebase:', error?.message ?? error);
    throw error;
  }
};

// ─── Create admin/teacher in Firebase ────────────────────────────────────────
export const createAdmin = async (adminData: {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'teacher';
}): Promise<string> => {
  try {
    console.log('📝 Creating admin/teacher:', adminData.email);

    const adminsRef = ref(database, 'admins');
    const snapshot = await get(adminsRef);

    if (snapshot.exists()) {
      const admins = Object.values(snapshot.val()) as Admin[];
      const existingAdmin = admins.find(a => a.email === adminData.email);
      if (existingAdmin) {
        console.warn('⚠️ Admin/Teacher already exists with email:', adminData.email);
        throw new Error('Admin/Teacher with this email already exists');
      }
    }

    const newAdminRef = push(adminsRef);
    const adminId = newAdminRef.key!;
    const admin: Admin = {
      id: adminId,
      name: adminData.name,
      email: adminData.email,
      password: adminData.password,
      role: adminData.role,
      createdAt: new Date().toISOString(),
    };

    await set(newAdminRef, admin);
    console.log('✅ Admin/Teacher created successfully in Firebase:', adminId);
    return adminId;
  } catch (error: any) {
    console.error('❌ Error creating admin in Firebase:', error?.message ?? error);
    throw error;
  }
};

// ─── Get all admins ───────────────────────────────────────────────────────────
export const getAdmins = async (): Promise<Admin[]> => {
  try {
    const adminsRef = ref(database, 'admins');
    const snapshot = await get(adminsRef);
    return snapshot.exists() ? (Object.values(snapshot.val()) as Admin[]) : [];
  } catch (error: any) {
    console.error('❌ Error fetching admins from Firebase:', error?.message ?? error);
    return [];
  }
};

// ─── Get all students ─────────────────────────────────────────────────────────
export const getStudents = async (): Promise<User[]> => {
  try {
    const usersRef = ref(database, 'users');
    const snapshot = await get(usersRef);
    return snapshot.exists() ? (Object.values(snapshot.val()) as User[]) : [];
  } catch (error: any) {
    console.error('❌ Error fetching students from Firebase:', error?.message ?? error);
    return [];
  }
};

// ─── Update admin ─────────────────────────────────────────────────────────────
export const updateAdmin = async (
  adminId: string,
  adminData: Partial<Omit<Admin, 'id' | 'createdAt'>>
): Promise<void> => {
  try {
    const adminRef = ref(database, `admins/${adminId}`);
    await update(adminRef, adminData);
    console.log('✅ Admin updated:', adminId);
  } catch (error: any) {
    console.error('❌ Error updating admin in Firebase:', error?.message ?? error);
    throw error;
  }
};

// ─── Update student ───────────────────────────────────────────────────────────
export const updateStudent = async (
  studentId: string,
  studentData: Partial<Omit<User, 'id' | 'createdAt' | 'role'>>
): Promise<void> => {
  try {
    const studentRef = ref(database, `users/${studentId}`);
    await update(studentRef, studentData);
    console.log('✅ Student updated:', studentId);
  } catch (error: any) {
    console.error('❌ Error updating student in Firebase:', error?.message ?? error);
    throw error;
  }
};

// ─── Delete admin ─────────────────────────────────────────────────────────────
export const deleteAdmin = async (adminId: string): Promise<void> => {
  try {
    const adminRef = ref(database, `admins/${adminId}`);
    await remove(adminRef);
    console.log('✅ Admin deleted:', adminId);
  } catch (error: any) {
    console.error('❌ Error deleting admin from Firebase:', error?.message ?? error);
    throw error;
  }
};

// ─── Delete student ───────────────────────────────────────────────────────────
export const deleteStudent = async (studentId: string): Promise<void> => {
  try {
    const studentRef = ref(database, `users/${studentId}`);
    await remove(studentRef);
    console.log('✅ Student deleted:', studentId);
  } catch (error: any) {
    console.error('❌ Error deleting student from Firebase:', error?.message ?? error);
    throw error;
  }
};

// ─── Validate student login ───────────────────────────────────────────────────
export const validateUser = async (email: string, password: string): Promise<User | null> => {
  try {
    if (!email || !password) {
      console.warn('⚠️ validateUser called with empty email or password');
      return null;
    }

    console.log(`🔍 Validating student login for: ${email}`);
    const usersRef = ref(database, 'users');
    const snapshot = await get(usersRef);

    if (snapshot.exists()) {
      const users = Object.values(snapshot.val()) as User[];
      const user = users.find(u => u.email?.trim().toLowerCase() === email.trim().toLowerCase() && u.password === password);

      if (user) {
        console.log('✅ Student login successful:', user.id);
        return user;
      } else {
        console.warn('❌ Invalid student credentials for:', email);
      }
    } else {
      console.warn('❌ No users found in database');
    }

    return null;
  } catch (error: any) {
    console.error('❌ Error validating student in Firebase:', error?.message ?? error);
    throw error;
  }
};

// ─── Validate admin login ─────────────────────────────────────────────────────
export const validateAdmin = async (email: string, password: string): Promise<Admin | null> => {
  if (!email || !password) {
    console.warn('⚠️ validateAdmin called with empty email or password');
    return null;
  }

  console.log(`🔍 Validating admin login for: ${email}`);

  // ── Step 1: Always check hardcoded fallback first ──────────────────────────
  // This ensures login works even if Firebase hasn't seeded data yet.
  if (email === FALLBACK_ADMIN.email && password === FALLBACK_ADMIN.password) {
    console.log('✅ Admin matched hardcoded fallback credentials');

    // Seed the admin into Firebase in the background (best-effort)
    try {
      const adminsRef = ref(database, 'admins');
      const snap = await get(adminsRef);
      if (!snap.exists()) {
        await set(adminsRef, { admin1: FALLBACK_ADMIN });
        console.log('✅ Default admin seeded into Firebase');
      }
    } catch (seedError: any) {
      console.warn('⚠️ Could not seed admin into Firebase (non-fatal):', seedError?.message ?? seedError);
    }

    return FALLBACK_ADMIN;
  }

  // ── Step 2: Check Firebase for other admins/teachers ──────────────────────
  try {
    const adminsRef = ref(database, 'admins');
    const snapshot = await get(adminsRef);

    if (snapshot.exists()) {
      const admins = Object.values(snapshot.val()) as Admin[];
      console.log(`ℹ️ Found ${admins.length} admin(s) in Firebase`);

      const admin = admins.find(a => a.email === email && a.password === password);

      if (admin) {
        console.log('✅ Admin login successful (Firebase):', admin.id, '| role:', admin.role);
        return admin;
      } else {
        console.warn('❌ No matching admin found in Firebase for:', email);
        console.warn('   Available emails:', admins.map(a => a.email).join(', '));
      }
    } else {
      console.warn('❌ Admins node is empty in Firebase. Credentials did not match fallback either.');
    }

    return null;
  } catch (error: any) {
    const msg = error?.message ?? String(error);
    console.error('❌ Firebase error during admin validation:', msg);

    // If it's a permission error, give a clear message
    if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
      console.error('🔒 Firebase Database Rules are blocking reads on /admins. Check your Firebase console rules.');
    }

    // Don't crash the UI — return null so the UI shows "Invalid credentials"
    return null;
  }
};

// ─── Get user by ID ───────────────────────────────────────────────────────────
export const getUserById = async (userId: string): Promise<User | null> => {
  try {
    if (!userId) {
      console.warn('⚠️ getUserById called with empty userId');
      return null;
    }

    const userRef = ref(database, `users/${userId}`);
    const snapshot = await get(userRef);

    if (snapshot.exists()) {
      return snapshot.val() as User;
    }

    console.warn('⚠️ No user found with ID:', userId);
    return null;
  } catch (error: any) {
    console.error('❌ Error fetching user from Firebase:', error?.message ?? error);
    return null;
  }
};