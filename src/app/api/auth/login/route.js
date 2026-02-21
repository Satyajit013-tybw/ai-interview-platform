import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    console.log('Login: Request received');
    await dbConnect();
    console.log('Login: DB Connected');

    const body = await request.json();
    console.log('Login: Body parsed');
    const { email, password, isAdminLogin } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user and explicitly select password field
    console.log(`Login: Finding user ${email}`);
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    console.log('Login: User query done', user ? 'Found' : 'Not Found');
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check for Admin Login
    if (isAdminLogin && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Access denied. You do not have admin privileges.' },
        { status: 403 }
      );
    }

    // Update streak and lastLogin
    user.updateStreak();
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT
    const token = signToken({
      userId: user._id.toString(),
      role: user.role || 'student',
      organizationId: user.organizationId
    });
    console.log('Login: Token generated');

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        targetRole: user.targetRole,
        experienceLevel: user.experienceLevel,
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        totalSessions: user.totalSessions,
        avgScore: user.avgScore,
        lastLogin: user.lastLogin,
        joinedDate: user.joinedDate,
        bookmarkedQuestions: user.bookmarkedQuestions,
        unlockedAchievements: user.unlockedAchievements,
        categoryScores: Object.fromEntries(user.categoryScores || new Map()),
        weeklyScores: user.weeklyScores,
        scheduledSessions: user.scheduledSessions,
      },
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error.message,
        stack: error.stack
      },
      { status: 500 }
    );
  }
}
