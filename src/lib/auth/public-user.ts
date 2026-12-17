// Explicit projections keep credentials out of staff API responses.
export const publicUserFields = {
  id: true, roleId: true, email: true, firstName: true, lastName: true,
  phoneNumber: true, country: true, avatarUrl: true, createdAt: true, updatedAt: true,
} as const;
