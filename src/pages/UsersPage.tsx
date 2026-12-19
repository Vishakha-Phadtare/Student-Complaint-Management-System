import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import {
  createUser,
  createAdmin,
  getAdmins,
  getStudents,
  updateAdmin,
  updateStudent,
  deleteAdmin,
  deleteStudent,
} from "@/lib/firebaseAuth";
import { getDepartments } from "@/lib/firebaseService";

type UserItem = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "teacher" | "student";
  source: "admins" | "users";
  year: string;
  department_id: string;
};

const defaultForm: UserItem = {
  id: "",
  name: "",
  email: "",
  password: "",
  role: "admin",
  source: "admins",
  year: "",
  department_id: "",
};

export default function UsersPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [form, setForm] = useState<UserItem>(defaultForm);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const currentUserRole = localStorage.getItem("userRole");
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'department' | 'year'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'teacher' | 'student'>('all');

  useEffect(() => {
    const userRole = localStorage.getItem("userRole");
    const userEmail = localStorage.getItem("userEmail");
    
    if (!userEmail) {
      navigate("/admin-login", { replace: true });
      return;
    }
    
    if (userRole !== "admin" && userRole !== "teacher") {
      navigate("/admin", { replace: true });
      return;
    }
    
    if (userRole === "teacher") {
      setForm({ ...defaultForm, role: "student", source: "users" });
    }
    
    fetchDepartments();
    fetchUsers();
  }, [navigate]);

  const fetchDepartments = async () => {
    try {
      const deptList = await getDepartments();
      setDepartments(deptList);
    } catch (error) {
      console.error("Error loading departments:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      if (currentUserRole === "teacher") {
        const students = await getStudents();
        const studentUsers = students.map((student) => ({
          ...student,
          role: "student" as const,
          source: "users" as const,
          year: student.year?.toString() ?? "",
          department_id: student.department_id ?? "",
        }));
        setUsers(studentUsers);
      } else {
        const [admins, students] = await Promise.all([getAdmins(), getStudents()]);
        const adminUsers = admins.map((admin) => ({
          ...admin,
          source: "admins" as const,
          year: "",
          department_id: "",
        }));
        const studentUsers = students.map((student) => ({
          ...student,
          role: "student" as const,
          source: "users" as const,
          year: student.year?.toString() ?? "",
          department_id: student.department_id ?? "",
        }));
        setUsers([...adminUsers, ...studentUsers]);
      }
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(defaultForm);
    setIsEditing(false);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) {
      alert("All fields required");
      return;
    }

    if (form.role === "student" && (!form.year || !form.department_id)) {
      alert("Student must have a department and year.");
      return;
    }

    try {
      if (isEditing) {
        if (form.source === "admins") {
          if (form.role === "student") {
            await createUser({
              name: form.name,
              email: form.email,
              password: form.password,
              year: Number(form.year),
              department_id: form.department_id,
            });
            await deleteAdmin(form.id);
          } else {
            await updateAdmin(form.id, {
              name: form.name,
              email: form.email,
              password: form.password,
              role: form.role,
            });
          }
        } else {
          if (form.role === "student") {
            await updateStudent(form.id, {
              name: form.name,
              email: form.email,
              password: form.password,
              year: Number(form.year),
              department_id: form.department_id,
            });
          } else {
            await createAdmin({
              name: form.name,
              email: form.email,
              password: form.password,
              role: form.role,
            });
            await deleteStudent(form.id);
          }
        }
      } else {
        if (form.role === "student") {
          await createUser({
            name: form.name,
            email: form.email,
            password: form.password,
            year: Number(form.year),
            department_id: form.department_id,
          });
        } else {
          await createAdmin({
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role,
          });
        }
      }

      resetForm();
      await fetchUsers();
    } catch (error) {
      console.error("Error saving user:", error);
      alert("Unable to save user. Check console for details.");
    }
  };

  const handleEdit = (user: UserItem) => {
    setForm(user);
    setIsEditing(true);
  };

  const handleDelete = async (user: UserItem) => {
    try {
      if (user.source === "admins") {
        await deleteAdmin(user.id);
      } else {
        await deleteStudent(user.id);
      }
      await fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Unable to delete user.");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">{currentUserRole === "teacher" ? "Add Students" : "Manage Users"}</h2>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="border p-2 rounded"
        />

        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="border p-2 rounded"
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="border p-2 rounded w-full pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <select
          value={form.role}
          onChange={(e) =>
            setForm({
              ...form,
              role: e.target.value as "admin" | "teacher" | "student",
              source: e.target.value === "student" ? "users" : "admins",
            })
          }
          className="border p-2 rounded"
          disabled={currentUserRole === "teacher"}
        >
          <option value="admin">Admin</option>
          <option value="teacher">Teacher</option>
          <option value="student">Student</option>
        </select>

        {form.role === "student" && (
          <>
            <select
              value={form.department_id}
              onChange={(e) => setForm({ ...form, department_id: e.target.value })}
              className="border p-2 rounded"
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Year"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="border p-2 rounded"
              min={1}
            />
          </>
        )}

        <button
          onClick={handleSubmit}
          className="bg-blue-500 text-white rounded px-4 py-2"
        >
          {isEditing ? "Update" : "Add"}
        </button>
      </div>

      {loading ? (
        <div>Loading users...</div>
      ) : (
        <>
          <div className="flex gap-4 mb-4 flex-wrap items-center">
            {currentUserRole === 'admin' && (
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value as 'all' | 'admin' | 'teacher' | 'student')}
                className="border p-2 rounded"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="teacher">Teacher</option>
                <option value="student">Student</option>
              </select>
            )}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'email' | 'department' | 'year')}
              className="border p-2 rounded"
            >
              <option value="name">Sort by Name</option>
              <option value="email">Sort by Email</option>
              <option value="department">Sort by Department</option>
              <option value="year">Sort by Year</option>
            </select>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="border p-2 rounded"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
            <button
              onClick={() => {
                setSortBy('name');
                setSortOrder('asc');
                setFilterRole('all');
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded"
            >
              Clear Filter
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2">Name</th>
                  <th className="p-2">Email</th>
                  <th className="p-2">Password</th>
                  {currentUserRole === "admin" && <th className="p-2">Role</th>}
                  {currentUserRole === "admin" && <th className="p-2">Source</th>}
                  <th className="p-2">Department</th>
                  <th className="p-2">Year</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>

              <tbody>
                {(() => {
                  const filteredUsers = users.filter((user) => {
                    if (currentUserRole !== 'admin') {
                      return true;
                    }
                    return filterRole === 'all' ? true : user.role === filterRole;
                  });

                  const sortedUsers = [...filteredUsers].sort((a, b) => {
                    let aVal: string | number = '';
                    let bVal: string | number = '';

                    switch (sortBy) {
                      case 'name':
                        aVal = a.name.toLowerCase();
                        bVal = b.name.toLowerCase();
                        break;
                      case 'email':
                        aVal = a.email.toLowerCase();
                        bVal = b.email.toLowerCase();
                        break;
                      case 'department':
                        aVal = departments.find(d => d.id === a.department_id)?.name || '';
                        bVal = departments.find(d => d.id === b.department_id)?.name || '';
                        break;
                      case 'year':
                        aVal = parseInt(a.year) || 0;
                        bVal = parseInt(b.year) || 0;
                        break;
                    }

                    if (typeof aVal === 'number' && typeof bVal === 'number') {
                      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
                    } else {
                      aVal = aVal.toString();
                      bVal = bVal.toString();
                      return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                    }
                  });

                  return sortedUsers.map((u) => (
                    <tr key={u.id} className="border-t text-center">
                      <td className="p-2">{u.name}</td>
                      <td className="p-2">{u.email}</td>
                      <td className="p-2">{u.password}</td>
                      {currentUserRole === "admin" && <td className="p-2">{u.role}</td>}
                      {currentUserRole === "admin" && <td className="p-2">{u.source}</td>}
                      <td className="p-2">
                        {u.role === "student" && u.department_id
                          ? departments.find(d => d.id === u.department_id)?.name || u.department_id
                          : "-"}
                      </td>
                      <td className="p-2">{u.year || "-"}</td>
                      <td className="p-2 flex gap-2 justify-center">
                        <button
                          onClick={() => handleEdit(u)}
                          className="bg-yellow-400 px-2 rounded"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(u)}
                          className="bg-red-500 text-white px-2 rounded"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
