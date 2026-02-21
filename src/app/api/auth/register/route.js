import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { name, email, password, targetRole, experienceLevel, role, adminCode } = body;

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    // Admin Code Verification
    if (role === 'admin') {
      const secret = process.env.ADMIN_REGISTRATION_SECRET || 'INTERVAI_ADMIN_2024'; // Fallback for dev
      if (adminCode !== secret) {
        return NextResponse.json(
          { error: 'Invalid Admin Authorization Code' },
          { status: 403 }
        );
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    let organizationId = null;

    // --- Organization Logic ---
    const Organization = require('@/models/Organization').default;

    if (role === 'admin') {
      // Case A: Create New Organization
      if (body.orgName) {
        // Check if org name exists
        const existingOrg = await Organization.findOne({ name: body.orgName });
        if (existingOrg) {
          return NextResponse.json({ error: 'Organization name already exists' }, { status: 409 });
        }

        // Generate codes
        const code = body.orgName.replace(/\s+/g, '-').toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000); // Standard Code
        const newAdminCode = 'ADMIN-' + Math.floor(100000 + Math.random() * 900000);

        // We need the user ID to create the org, but we need the org ID to create the user...
        // Mongoose allows creating the object ID first
        const userId = new mongoose.Types.ObjectId();

        const newOrg = await Organization.create({
          name: body.orgName,
          code,
          adminCode: newAdminCode,
          createdBy: userId
        });
        organizationId = newOrg._id;

        // Use the pre-generated ID for the user
        const user = await User.create({
          _id: userId,
          name,
          email: email.toLowerCase(),
          password: hashedPassword,
          targetRole: targetRole || '',
          experienceLevel: experienceLevel || 'Mid-Level',
          role: 'admin',
          organizationId
        });

        // Generate JWT
        const token = signToken({ userId: user._id.toString(), role: user.role, organizationId });

        // Return extra org info for the frontend to display
        const response = NextResponse.json({
          success: true,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            organizationId
          },
          organization: {
            name: newOrg.name,
            code: newOrg.code,
            adminCode: newOrg.adminCode
          }
        });

        response.cookies.set('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 7,
          path: '/',
        });
        return response;

      }
      // Case B: Join Existing Organization as Admin
      else if (body.joinCode) {
        const org = await Organization.findOne({ adminCode: body.joinCode });
        if (!org) {
          return NextResponse.json({ error: 'Invalid Organization Admin Code' }, { status: 404 });
        }
        organizationId = org._id;
      }
    }
    // Case C: Student Joining Organization
    else if (body.orgCode) {
      const org = await Organization.findOne({ code: body.orgCode });
      if (!org) {
        return NextResponse.json({ error: 'Invalid Organization Code' }, { status: 404 });
      }
      organizationId = org._id;
    }

    // Create user (Standard flow if not creating new org)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      targetRole: targetRole || '',
      experienceLevel: experienceLevel || 'Mid-Level',
      role: role === 'admin' ? 'admin' : 'student',
      organizationId
    });

    // Generate JWT
    const token = signToken({ userId: user._id.toString(), role: user.role || 'student' });

    // Set cookie and return user data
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
        joinedDate: user.joinedDate,
      },
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
