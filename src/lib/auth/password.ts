export async function hashPassword(plainText: string): Promise<string> {
  // Password hashing stub - to be implemented with bcryptjs in auth step
  return `hashed_${plainText}`;
}

export async function comparePassword(plainText: string, hashed: string): Promise<boolean> {
  // Password verification stub
  return `hashed_${plainText}` === hashed;
}
