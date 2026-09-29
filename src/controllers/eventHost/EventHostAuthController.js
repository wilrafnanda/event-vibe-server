import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import EventHost from '../../models/eventHostModel.js';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Signs a JWT for an event host.
 * The payload uses `hostId` to distinguish it from regular-user tokens.
 */
const generateHostToken = (id) =>
  jwt.sign(
    { hostId: id },
    process.env.JWT_HOST_SECRET || process.env.JWT_SECRET || 'default_host_jwt_secret',
    { expiresIn: '1d' }
  );

/**
 * Cookie options for the `hostToken` cookie.
 * Uses a separate cookie name so it never conflicts with the user `token` cookie.
 */
const getHostCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 24 * 60 * 60 * 1000, // 1 day
});

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * @route   POST /api/host/auth/register
 * @access  Public
 * @desc    Register a new event host account
 */
export const registerEventHost = async (req, res) => {
  try {
    const { name, email, password, organizationName, phoneNumber, bio } = req.body;

    // --- Validation ---
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }

    // --- Check for duplicate email ---
    const existing = await EventHost.findOne({ email });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An event host account with this email already exists',
      });
    }

    // --- Hash password ---
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // --- Create event host ---
    const host = await EventHost.create({
      name,
      email,
      password: hashedPassword,
      organizationName: organizationName || undefined,
      phoneNumber: phoneNumber || undefined,
      bio: bio || undefined,
    });

    // --- Issue token ---
    const token = generateHostToken(host._id);
    res.cookie('hostToken', token, getHostCookieOptions());

    res.status(201).json({
      success: true,
      message: 'Event host account created successfully',
      data: {
        host: {
          _id: host._id,
          name: host.name,
          email: host.email,
          organizationName: host.organizationName,
          phoneNumber: host.phoneNumber,
          accountStatus: host.accountStatus,
        },
      },
    });
  } catch (error) {
    console.error('Event host registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.',
    });
  }
};

/**
 * @route   POST /api/host/auth/login
 * @access  Public
 * @desc    Login an event host
 */
export const loginEventHost = async (req, res) => {
  try {
    const { email, password } = req.body;

    // --- Validation ---
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    // --- Find host ---
    const host = await EventHost.findOne({ email });
    if (!host) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // --- Compare password ---
    const isMatch = await bcrypt.compare(password, host.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // --- Issue token ---
    const token = generateHostToken(host._id);
    res.cookie('hostToken', token, getHostCookieOptions());

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        host: {
          _id: host._id,
          name: host.name,
          email: host.email,
          organizationName: host.organizationName,
          accountStatus: host.accountStatus,
        },
      },
    });
  } catch (error) {
    console.error('Event host login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.',
    });
  }
};

/**
 * @route   POST /api/host/auth/logout
 * @access  Protected (protectHost)
 * @desc    Logout — clears the hostToken cookie
 */
export const logoutEventHost = async (req, res) => {
  try {
    res.clearCookie('hostToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Event host logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed. Please try again.',
    });
  }
};

/**
 * @route   GET /api/host/auth/me
 * @access  Protected (protectHost)
 * @desc    Get the currently logged-in event host's profile
 */
export const getEventHostProfile = async (req, res) => {
  try {
    // req.hostId is set by the protectHost middleware
    const host = await EventHost.findById(req.hostId).select('-password');
    if (!host) {
      return res.status(404).json({
        success: false,
        message: 'Event host not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { host },
    });
  } catch (error) {
    console.error('Get host profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile. Please try again.',
    });
  }
};
