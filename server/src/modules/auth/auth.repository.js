
import { db } from "../../config/database.js";

const User = db.orm.public.User;
const EmailVerificationToken = db.orm.public.EmailVerificationToken;
const PasswordResetToken = db.orm.public.PasswordResetToken;

// Find user by email
export const findUserByEmail = (email) => {
  return User.whereUnique({ email }).first();
};

// Create user
export const createUser = (data) => {
  return User.create(data);
};

// Find latest verification token for a user
export const findVerificationToken = (userId) => {
  return EmailVerificationToken
    .where({ userId })
    .orderBy((token) => token.createdAt.desc())
    .first();
};

// Create verification token
export const createVerificationToken = (data) => {
  return EmailVerificationToken.create(data);
};

// Delete all verification tokens belonging to a user
export const deleteVerificationTokens = async (userId) => {
  const count = await EmailVerificationToken
    .where({ userId })
    .deleteAndCount();

  return { count };
};

// Verify user's email and delete verification tokens atomically
export const verifyUserEmail = (userId) => {
  return db.transaction(async (tx) => {
    const updatedUser = await tx.orm.public.User
      .where({ id: userId })
      .update({
        isEmailVerified: true,
      });

    const count = await tx.orm.public.EmailVerificationToken
      .where({ userId })
      .deleteAndCount();

    return [updatedUser, { count }];
  });
};

// Update verification token
export const updateVerificationToken = (id, data) => {
  return EmailVerificationToken
    .where({ id })
    .update(data);
};

// Update user
export const updateUser = (id, data) => {
  return User.where({ id }).update(data);
};

export const createPasswordResetToken = (data) => {
  return PasswordResetToken.create(data);
};

export const findPasswordResetToken = (tokenHash) => {
  return PasswordResetToken
    .where({ token: tokenHash })
    .first();
};

export const deletePasswordResetTokens = async (userId) => {
  const count = await PasswordResetToken
    .where({ userId })
    .deleteAndCount();

  return { count };
};

export const updatePasswordAndConsumeResetToken = (userId, passwordHash, tokenId) => {
  return db.transaction(async (tx) => {
    await tx.orm.public.User
      .where({ id: userId })
      .update({ password: passwordHash });

    await tx.orm.public.PasswordResetToken
      .where({ id: tokenId })
      .deleteAndCount();
  });
};
