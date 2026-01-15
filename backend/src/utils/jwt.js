import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import RefreshToken from '../models/RefreshToken.js';

export const generateAccessToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRE }
  );
};

export const generateRefreshToken = async (userId, ipAddress) => {
  const token = jwt.sign(
    { userId },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRE }
  );

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  const refreshToken = await RefreshToken.create({
    user: userId,
    token,
    expiresAt,
    createdByIp: ipAddress
  });

  return refreshToken.token;
};

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired access token');
  }
};

export const verifyRefreshToken = async (token) => {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    
    const refreshToken = await RefreshToken.findOne({ 
      token,
      user: decoded.userId 
    });

    if (!refreshToken || !refreshToken.isActive) {
      throw new Error('Invalid refresh token');
    }

    return refreshToken;
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
};

export const revokeRefreshToken = async (token, ipAddress) => {
  const refreshToken = await RefreshToken.findOne({ token });
  
  if (!refreshToken) {
    throw new Error('Refresh token not found');
  }

  refreshToken.revokedAt = new Date();
  refreshToken.revokedByIp = ipAddress;
  await refreshToken.save();

  return refreshToken;
};

export const revokeAllUserTokens = async (userId) => {
  await RefreshToken.updateMany(
    { user: userId, revokedAt: null },
    { revokedAt: new Date() }
  );
};