// app/utils/roles.ts
export const ROLES = {
  ADMIN: "Admin",
  TRAINER: "Trainer",
  USER: "User",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const hasPermission = (
  userRole: UserRole | null,
  requiredRole: UserRole
): boolean => {
  const roleHierarchy = {
    [ROLES.USER]: 0,
    [ROLES.TRAINER]: 1,
    [ROLES.ADMIN]: 2,
  };

  if (!userRole) return false;
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

export const canManageUsers = (userRole: UserRole | null): boolean => {
  return userRole === ROLES.ADMIN || userRole === ROLES.TRAINER;
};

export const canCreateSessions = (userRole: UserRole | null): boolean => {
  return userRole === ROLES.ADMIN || userRole === ROLES.TRAINER;
};
