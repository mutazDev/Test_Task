import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Role } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useData } from '../context/DataContext.tsx';

const roles: Role[] = ['viewer', 'marketer', 'admin', 'superadmin'];

const roleBadgeColor: Record<string, string> = {
  viewer: 'bg-gray-200 text-gray-700',
  marketer: 'bg-blue-100 text-blue-700',
  admin: 'bg-amber-100 text-amber-700',
  superadmin: 'bg-purple-100 text-purple-700',
};

export default function UsersPage() {
  const navigate = useNavigate();
  const { can, currentUser } = useAuth();
  const { users, updateUserRole } = useData();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  if (!can('manageRoles')) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">You don't have permission to manage users.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          Back to list
        </button>
      </div>
    );
  }

  const handleRoleChange = async (userId: string, role: Role) => {
    setUpdatingId(userId);
    await updateUserRole(userId, role);
    setUpdatingId(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Users</h2>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Current Role
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Change Role
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = user.id === currentUser.id;
                return (
                  <tr key={user.id} className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {user.name}
                      {isSelf && (
                        <span className="ml-2 text-xs text-gray-400">(you)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleBadgeColor[user.role]}`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isSelf ? (
                        <span className="text-xs text-gray-400 italic">Cannot change own role</span>
                      ) : (
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value as Role)}
                          disabled={updatingId === user.id}
                          className="border border-gray-300 rounded-lg px-2 py-1 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50"
                        >
                          {roles.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
