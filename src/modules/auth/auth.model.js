export const insertUser = async (conn, user) => {
  const [result] = await conn.query(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    [user.name, user.email, user.password, user.role || "user"]
  );
  return result.insertId;
};

export const findUserByEmail = async (conn, email) => {
  const [rows] = await conn.query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );
  return rows[0];
};



export const getUserByEmail = async (conn, email) => {
  const [rows] = await conn.query(
    "SELECT * FROM users WHERE email = ? AND is_deleted = 0",
    [email]
  );
  return rows[0];
};

export const getUserByUsername = async (conn, username) => {
  const [rows] = await conn.query(
    "SELECT id FROM users WHERE username = ? AND is_deleted = 0",
    [username]
  );
  return rows[0];
};

export const createUser = async (conn, user) => {
  const [result] = await conn.query(
    `INSERT INTO users
     (first_name, last_name, full_name, username, email, password, email_otp, is_verified, role)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.first_name,
      user.last_name,
      user.full_name,
      user.username,
      user.email,
      user.password,
      user.email_otp,
      user.is_verified,
      user.role,
    ]
  );

  return result.insertId;
};


export const getUserForEmailVerification = async (conn, email) => {
  const [rows] = await conn.query(
    `SELECT id, email_otp, is_verified
     FROM users
     WHERE email = ? AND is_deleted = 0`,
    [email]
  );

  return rows[0];
};

export const markEmailVerified = async (conn, userId) => {
  await conn.query(
    `UPDATE users
     SET is_verified = 1,
         email_otp = NULL,
         updated_at = NOW()
     WHERE id = ?`,
    [userId]
  );
};


export const updateEmailOtp = async (conn, userId, otp) => {
  await conn.query(
    `UPDATE users
     SET email_otp = ?, updated_at = NOW()
     WHERE id = ?`,
    [otp, userId]
  );
};


export const getUserForLogin = async (conn, email) => {
  const [rows] = await conn.query(
    `SELECT 
        id,
        first_name,
        last_name,
        username,
        email,
        password,
        role,
        is_verified,
        is_disabled,
        is_deleted
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email]
  );

  return rows[0];
};

export const updateForgotCode = async (conn, userId, code) => {
  await conn.query(
    `UPDATE users
     SET forgot_code = ?, updated_at = NOW()
     WHERE id = ?`,
    [code, userId]
  );
};

export const saveForgotToken = async (conn, userId, token, expiresAt) => {
  await conn.query(
    `UPDATE users
     SET forgot_code = ?, forgot_code_expires_at = ?
     WHERE id = ?`,
    [token, expiresAt, userId]
  );
};

export const findUserByResetToken = async (conn, token) => {
  const [rows] = await conn.query(
    `SELECT id, forgot_code_expires_at
     FROM users
     WHERE forgot_code = ?`,
    [token]
  );
  return rows[0];
};

export const updatePasswordAfterReset = async (conn, userId, password) => {
  await conn.query(
    `UPDATE users
     SET password = ?, forgot_code = NULL, forgot_code_expires_at = NULL
     WHERE id = ?`,
    [password, userId]
  );
};
