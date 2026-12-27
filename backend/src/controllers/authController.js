import mongoose from 'mongoose';
import User, { validatePasswordStrength } from '../models/User.js';
import { signAuthToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';

const sendAuthResponse = (res, statusCode, message, user, token) => {
  setAuthCookie(res, token);
  res.status(statusCode).json({
    message,
    token, // Included for API clients / Postman Bearer testing; browser uses HttpOnly cookie
    user: user.toJSON(),
  });
};

// @desc    Register a new user account
// @route   POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || !String(email).trim()) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: 'user', // Always force standard role on self-registration
      lastLoginAt: new Date(),
    });

    const token = signAuthToken(user);
    sendAuthResponse(res, 201, 'Account created successfully.', user, token);
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & issue JWT
// @route   POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    // Use a single generic message to prevent user enumeration
    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signAuthToken(user);
    sendAuthResponse(res, 200, 'Signed in successfully.', user, token);
  } catch (error) {
    next(error);
  }
};

// @desc    Sign out & clear HttpOnly auth cookie
// @route   POST /api/auth/logout
export const logout = (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Signed out successfully.' });
};

// @desc    Get current authenticated user & token metadata
// @route   GET /api/auth/me
export const getMe = (req, res) => {
  res.json({
    user: req.user.toJSON(),
    session: req.auth,
  });
};

// @desc    Update current user profile (name, bio)
// @route   PUT /api/auth/me
export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (trimmed.length < 2) {
        return res.status(400).json({ error: 'Name must be at least 2 characters.' });
      }
      updates.name = trimmed;
    }

    if (bio !== undefined) {
      updates.bio = String(bio).trim().slice(0, 240);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    res.json({
      message: 'Profile updated successfully.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password & rotate JWT cookie (invalidates old tokens)
// @route   PUT /api/auth/change-password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new passwords are required.' });
    }

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ error: strengthError });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.comparePassword(String(currentPassword)))) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'New password must be different from your current password.' });
    }

    user.password = newPassword;
    await user.save();

    const newToken = signAuthToken(user);
    sendAuthResponse(res, 200, 'Password updated. All other sessions have been invalidated.', user, newToken);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete current user account (requires password confirmation)
// @route   DELETE /api/auth/me
export const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body || {};
    if (!password) {
      return res.status(400).json({ error: 'Please confirm your password to delete your account.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    await User.findByIdAndDelete(req.user._id);
    clearAuthCookie(res);

    res.json({ message: 'Account deleted permanently.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: list all registered users
// @route   GET /api/auth/users
export const listUsers = async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({
      count: users.length,
      users: users.map((u) => u.toJSON()),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: update a user's role
// @route   PATCH /api/auth/users/:id/role
export const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be user or admin.' });
    }
    if (String(req.user._id) === id && role !== 'admin') {
      return res.status(400).json({ error: 'You cannot remove your own admin access.' });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { returnDocument: 'after', runValidators: true }
    );
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({
      message: `Role updated to ${role}.`,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: delete another user
// @route   DELETE /api/auth/users/:id
export const adminDeleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }
    if (String(req.user._id) === id) {
      return res.status(400).json({ error: 'Use Account Settings to delete your own account.' });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ message: 'User removed successfully.' });
  } catch (error) {
    next(error);
  }
};
