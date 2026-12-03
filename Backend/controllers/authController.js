import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import Blog from '../models/Blog.js';
import Event from '../models/Event.js';
import Meeting from '../models/Meeting.js';

const buildUserStats = async (user) => {
  const [blogsPublished, pendingBlogs, eventsRegistered, totalMeetings] = await Promise.all([
    Blog.countDocuments({ author: user._id, published: true }),
    Blog.countDocuments({ author: user._id, published: false }),
    Event.countDocuments({ participants: user._id }),
    Meeting.countDocuments({ admittedUsers: user._id }),
  ]);

  const debatesAttended = Math.max(user.stats?.debatesAttended || 0, totalMeetings);
  const points = (blogsPublished * 50) + (eventsRegistered * 30) + (debatesAttended * 40) + (user.stats?.points || 0);

  return {
    debatesAttended,
    blogsPublished,
    pendingBlogs,
    eventsRegistered,
    winRate: user.stats?.winRate || 0,
    points,
  };
};

const formatUserResponse = (user, stats = null) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  avatar: user.avatar || '',
  bio: user.bio || '',
  authProvider: user.authProvider || 'local',
  ...(stats ? { stats } : {}),
});

const issueAuthPayload = async (user) => {
  const token = jwt.sign(
    {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  const stats = await buildUserStats(user);
  return { token, user: formatUserResponse(user, stats) };
};

export const getAuthConfig = (req, res) => {
  const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  res.status(200).json({
    success: true,
    googleEnabled: Boolean(googleClientId),
    googleClientId,
  });
};

export const signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const role = normalizedEmail === 'vasusinghal2906@gmail.com' ? 'admin' : 'user';

    const user = new User({
      username: username.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      authProvider: 'local',
      role,
    });

    await user.save();
    const authPayload = await issueAuthPayload(user);

    res.status(201).json({
      success: true,
      message: `Account created successfully as ${role}`,
      ...authPayload,
    });
  } catch (err) {
    console.error('Signup Error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    if (!user.password) {
      return res.status(401).json({
        message: 'This account uses Google Sign-In. Click Google above to sign in.',
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const authPayload = await issueAuthPayload(user);

    res.status(200).json({
      success: true,
      message: 'Welcome back to AGORA',
      ...authPayload,
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    if (!googleClientId) {
      return res.status(503).json({
        message: 'Google Sign-In is not configured on backend yet. Set GOOGLE_CLIENT_ID in Backend environment variables.',
      });
    }

    const { credential, accessToken } = req.body || {};
    if (!credential && !accessToken) {
      return res.status(400).json({ message: 'Google credential or access token is required.' });
    }

    const oauthClient = new OAuth2Client(googleClientId);
    let profile = null;

    if (credential) {
      const ticket = await oauthClient.verifyIdToken({
        idToken: credential,
        audience: googleClientId,
      });
      const payload = ticket.getPayload();
      profile = {
        sub: payload?.sub,
        email: payload?.email,
        emailVerified: Boolean(payload?.email_verified),
        name: payload?.name,
        picture: payload?.picture,
      };
    } else {
      const tokenInfo = await oauthClient.getTokenInfo(accessToken);
      if (tokenInfo.aud !== googleClientId) {
        return res.status(401).json({ message: 'Google token audience mismatch.' });
      }
      const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(10000),
      });
      if (!userInfoRes.ok) {
        return res.status(401).json({ message: 'Failed to verify Google user profile.' });
      }
      const info = await userInfoRes.json();
      profile = {
        sub: info.sub,
        email: info.email || tokenInfo.email,
        emailVerified: Boolean(info.email_verified ?? tokenInfo.email_verified),
        name: info.name,
        picture: info.picture,
      };
    }

    if (!profile?.email || !profile.emailVerified || !profile.sub) {
      return res.status(401).json({ message: 'Verified Google email account is required.' });
    }

    const normalizedEmail = profile.email.trim().toLowerCase();
    let user = await User.findOne({
      $or: [{ googleId: profile.sub }, { email: normalizedEmail }],
    });

    if (user) {
      if (!user.googleId) user.googleId = profile.sub;
      if (!user.avatar && profile.picture) user.avatar = profile.picture;
      user.authProvider = user.password ? 'both' : 'google';
      await user.save();
    } else {
      const role = normalizedEmail === 'vasusinghal2906@gmail.com' ? 'admin' : 'user';
      user = new User({
        username: (profile.name || normalizedEmail.split('@')[0]).trim(),
        email: normalizedEmail,
        googleId: profile.sub,
        authProvider: 'google',
        avatar: profile.picture || '',
        role,
      });
      await user.save();
    }

    const authPayload = await issueAuthPayload(user);

    res.status(200).json({
      success: true,
      message: 'Signed in with Google',
      ...authPayload,
    });
  } catch (err) {
    console.error('Google Auth Error:', err);
    res.status(401).json({ message: 'Google verification failed. Please try again.' });
  }
};

export const getMe = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const stats = await buildUserStats(user);
    res.status(200).json({
      success: true,
      user: formatUserResponse(user, stats),
    });
  } catch (err) {
    console.error('Get Profile Error:', err);
    res.status(500).json({ message: 'Failed to load profile' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { username, bio, avatar } = req.body;

    const updates = {};
    if (typeof username === 'string' && username.trim()) {
      updates.username = username.trim();
    }
    if (typeof bio === 'string') {
      updates.bio = bio.trim();
    }
    if (typeof avatar === 'string') {
      updates.avatar = avatar;
    }

    const user = await User.findByIdAndUpdate(userId, updates, {
      returnDocument: 'after',
      runValidators: true,
    }).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const stats = await buildUserStats(user);
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: formatUserResponse(user, stats),
    });
  } catch (err) {
    console.error('Update Profile Error:', err);
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

export const getStats = async (req, res) => {
  try {
    const [userCount, blogCount, eventCount, pendingBlogCount] = await Promise.all([
      User.countDocuments(),
      Blog.countDocuments(),
      Event.countDocuments(),
      Blog.countDocuments({ published: false }),
    ]);

    res.status(200).json({
      success: true,
      totalUsers: userCount,
      totalBlogs: blogCount,
      totalPendingBlogs: pendingBlogCount,
      totalEvents: eventCount,
    });
  } catch (err) {
    console.error('Stats Error:', err);
    res.status(500).json({ message: 'Database Error' });
  }
};
