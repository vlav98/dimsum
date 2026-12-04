import { database } from "./database";

export async function assignBlindConstraint(
  briefId: string,
  userId: string,
  candidate: number,
): Promise<number> {
  const result = await database().query<{ constraint_index: number }>(
    `INSERT INTO blind_brief_constraints (brief_id, user_id, constraint_index)
     VALUES ($1, $2, $3)
     ON CONFLICT (brief_id, user_id) DO UPDATE
     SET constraint_index = blind_brief_constraints.constraint_index
     RETURNING constraint_index`,
    [briefId, userId, candidate],
  );
  return result.rows[0].constraint_index;
}
