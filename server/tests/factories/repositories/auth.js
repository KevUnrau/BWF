import { userRoles, mockUser } from "../../fixtures/repositories/auth.js";

export const createUser = ({
  id = mockUser.id,
  username = mockUser.username,
  passwordHash = mockUser.passwordHash,
  mail = mockUser.mail,
  role = userRoles.user,
} = {}) => ({
  id,
  username,
  password_hash: passwordHash,
  mail,
  role_id: role.id,
});

export const createUserWithRole = ({
  role = userRoles.user,
  ...userProps
} = {}) => ({
  ...createUser({ ...userProps, role }),
  user_roles: { name: role.name },
});
