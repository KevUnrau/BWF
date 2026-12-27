import { mockUser } from "../../fixtures/repositories/auth.js";
import { groupRoles } from "../../fixtures/repositories/group.js";

export const createMember = ({
  id = 1,
  userId = mockUser.id,
  role = groupRoles.member.name,
  joinedAt = new Date("2026-11-09T18:00:00.000Z"),
} = {}) => ({
  id,
  user_id: userId,
  member_roles: { name: role },
  joined_at: joinedAt,
});
