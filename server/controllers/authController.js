import { v4 as uuidv4 } from 'uuid';
import { getCollection, addToCollection, findOneInCollection, updateInCollection, saveStore } from '../config/db.js';
import { hashPassword, comparePassword, generateResetToken } from '../utils/password.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, cookieOptions } from '../utils/jwt.js';
import nodemailer from 'nodemailer';

// POST /api/auth/register
export async function register(req, res) {
  try {
    const { email, password, firstName, lastName, role } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = findOneInCollection('users', (u) => u.email === email.toLowerCase());
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPw = await hashPassword(password);
    const user = {
      id: uuidv4(),
      email: email.toLowerCase().trim(),
      password: hashedPw,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role: role || 'caregiver',
      profileImage: '',
      assignedResidents: [],
      isActive: true,
      lastLogin: new Date().toISOString(),
      refreshToken: '',
      passwordResetToken: null,
      passwordResetExpires: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addToCollection('users', user);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    updateInCollection('users', user.id, { refreshToken });

    res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
    res.cookie('refreshToken', refreshToken, cookieOptions);

    const { password: _, refreshToken: __, passwordResetToken: ___, passwordResetExpires: ____, ...safeUser } = user;
    res.status(201).json({ message: 'Registration successful', user: safeUser, accessToken });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
}

// POST /api/auth/login
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = findOneInCollection('users', (u) => u.email === email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const valid = await comparePassword(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    updateInCollection('users', user.id, { refreshToken, lastLogin: new Date().toISOString() });

    res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
    res.cookie('refreshToken', refreshToken, cookieOptions);

    const { password: _, refreshToken: __, passwordResetToken: ___, passwordResetExpires: ____, ...safeUser } = user;
    res.json({ message: 'Login successful', user: safeUser, accessToken });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
}

// POST /api/auth/logout
export async function logout(req, res) {
  try {
    if (req.user) {
      updateInCollection('users', req.user.id, { refreshToken: '' });
    }
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Logout failed' });
  }
}

// POST /api/auth/refresh
export async function refreshTokenHandler(req, res) {
  try {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    if (!token) {
      return res.status(401).json({ message: 'Refresh token required' });
    }

    const decoded = verifyRefreshToken(token);
    const user = findOneInCollection('users', (u) => u.id === decoded.id);

    if (!user || user.refreshToken !== token) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    updateInCollection('users', user.id, { refreshToken: newRefreshToken });

    res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
    res.cookie('refreshToken', newRefreshToken, cookieOptions);

    res.json({ accessToken });
  } catch (err) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
}

// POST /api/auth/forgot-password
export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = findOneInCollection('users', (u) => u.email === email.toLowerCase().trim());
    if (!user) {
      // Don't reveal whether email exists
      return res.json({ message: 'If that email is registered, a reset link has been sent.' });
    }

    const resetToken = generateResetToken();
    const resetExpires = new Date(Date.now() + 3600000).toISOString(); // 1 hour
    updateInCollection('users', user.id, { passwordResetToken: resetToken, passwordResetExpires: resetExpires });

    // Create Ethereal test account for demo
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });

    const resetUrl = `http://localhost:5173/reset-password?token=${resetToken}`;
    const info = await transporter.sendMail({
      from: '"Resident Care House" <noreply@carehouse.nhs.uk>',
      to: email,
      subject: 'Password Reset Request',
      html: `<h2>Password Reset</h2><p>Click <a href="${resetUrl}">here</a> to reset your password. Link expires in 1 hour.</p><p>If you didn't request this, ignore this email.</p>`,
    });

    console.log('📧 Password reset email preview:', nodemailer.getTestMessageUrl(info));
    res.json({ message: 'If that email is registered, a reset link has been sent.', previewUrl: nodemailer.getTestMessageUrl(info) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send reset email', error: err.message });
  }
}

// POST /api/auth/reset-password
export async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = findOneInCollection('users', (u) => u.passwordResetToken === token);
    if (!user || new Date(user.passwordResetExpires) < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    const hashedPw = await hashPassword(newPassword);
    updateInCollection('users', user.id, {
      password: hashedPw,
      passwordResetToken: null,
      passwordResetExpires: null,
      refreshToken: '',
    });

    res.json({ message: 'Password reset successful. Please log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Password reset failed', error: err.message });
  }
}

// GET /api/auth/me
export function getMe(req, res) {
  const user = findOneInCollection('users', (u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const { password, refreshToken, passwordResetToken, passwordResetExpires, ...safeUser } = user;
  res.json({ user: safeUser });
}
