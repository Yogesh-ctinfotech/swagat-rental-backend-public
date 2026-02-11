import { pool } from "../../config/db.js";

export const getUserById = async (userId) => {
  const [rows] = await pool.query(
    `SELECT 
        id,
        role,
        is_deleted,
        is_disabled,
        status
     FROM users
     WHERE id = ?`,
    [userId],
  );

  return rows[0]; // single user
};

/**
 * ✅ Used in services (WITH transaction)
 */
export const getUserByIdTx = async (conn, userId) => {
  const [rows] = await conn.query(
    `SELECT *
     FROM users
     WHERE id = ? AND is_deleted = 0
     LIMIT 1`,
    [userId],
  );

  return rows[0];
};

export const getPublicUserByIdTx = async (conn, userId) => {
  const [rows] = await conn.query(
    `SELECT
        id,
        first_name,
        last_name,
        full_name,
        username,
        email,
        country_code,
        phone_number,
        profile_image,
        status
     FROM users
     WHERE id = ? AND is_deleted = 0
     LIMIT 1`,
    [userId],
  );

  return rows[0];
};

export const updateUserDynamic = async (conn, userId, data) => {
  const fields = [];
  const values = [];

  for (const key in data) {
    fields.push(`${key} = ?`);
    values.push(data[key]);
  }

  values.push(userId);

  const sql = `
    UPDATE users
    SET ${fields.join(", ")}, updated_at = NOW()
    WHERE id = ?
  `;

  await conn.query(sql, values);
};


export const getChatUsers = async (conn, userId) => {
  const [rows] = await conn.query(
    `
    SELECT
      u.id,
      u.first_name,
      u.last_name,
      u.username,
      u.profile_image
    FROM users u
    WHERE u.id != ?
      AND u.is_deleted = 0
      AND u.is_disabled = 0
      AND u.is_verified = 1
      AND u.status = 'active'
      AND NOT EXISTS (
        SELECT 1 FROM user_blocks b
        WHERE
          (b.blocker_id = ? AND b.blocked_id = u.id)
          OR
          (b.blocker_id = u.id AND b.blocked_id = ?)
      )
    ORDER BY u.first_name ASC
    `,
    [userId, userId, userId]
  );

  return rows;
};
