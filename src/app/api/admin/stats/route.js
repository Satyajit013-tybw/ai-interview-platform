import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Session from '@/models/Session';
import JobPost from '@/models/JobPost';
import { verifyTokenEdge } from '@/lib/auth';

export async function GET(req) {
    try {
        const token = req.cookies.get('token')?.value;
        const userPayload = await verifyTokenEdge(token);

        if (!userPayload || userPayload.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        // --- Organization Filtering Logic ---
        let userFilter = { role: 'student' };
        let sessionFilter = {};
        let organizationDetails = null;

        if (userPayload.organizationId) {
            userFilter.organizationId = userPayload.organizationId;

            // Fetch Organization Details
            // Use import here or require if top-level import is tricky with circular deps (though usually fine)
            // But let's assume we can fetch it.
            const Organization = require('@/models/Organization').default;
            const org = await Organization.findById(userPayload.organizationId);
            if (org) {
                organizationDetails = {
                    name: org.name,
                    code: org.code,
                    adminCode: org.adminCode
                };
            }

            // For sessions, we need to find all users in this org first
            // This might be heavy for huge orgs, but standard approach for MongoDB without lookup/join in every query
            const orgUsers = await User.find({ organizationId: userPayload.organizationId }).select('_id');
            const orgUserIds = orgUsers.map(u => u._id);
            sessionFilter.userId = { $in: orgUserIds };
        }
        // -------------------------------------

        const totalUsers = await User.countDocuments(userFilter);
        const totalSessions = await Session.countDocuments(sessionFilter);
        const activeJobs = await JobPost.countDocuments({ status: 'Open' }); // Jobs remain global for now

        // Calculate total cheat attempts
        const cheatStats = await Session.aggregate([
            { $match: sessionFilter }, // Apply filter
            { $group: { _id: null, totalCheats: { $sum: '$cheatAttempts' } } }
        ]);
        const totalCheatAttempts = cheatStats[0]?.totalCheats || 0;

        // Recent Activity (Last 5 sessions)
        const recentActivity = await Session.find(sessionFilter)
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('userId', 'name email')
            .lean();

        // Security Alerts (Sessions with cheats > 0)
        const securityAlerts = await Session.find({ ...sessionFilter, cheatAttempts: { $gt: 0 } })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('userId', 'name email')
            .lean()
            .then(sessions => sessions.map(s => ({
                id: s._id,
                user: s.userId?.name || 'Unknown',
                email: s.userId?.email,
                cheats: s.cheatAttempts,
                date: s.createdAt,
                type: s.type
            })));

        // Transform recent activity for frontend
        const activityLog = recentActivity.map(session => ({
            id: session._id,
            user: session.userId?.name || 'Unknown User',
            action: `Completed ${session.type} Interview`,
            date: session.createdAt,
            score: session.score,
            cheats: session.cheatAttempts
        }));

        // 1. User Growth (Last 30 Days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const userGrowth = await User.aggregate([
            { $match: { ...userFilter, createdAt: { $gte: thirtyDaysAgo } } }, // Apply user filter
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // 2. Session Activity (Last 30 Days)
        const sessionActivity = await Session.aggregate([
            { $match: { ...sessionFilter, createdAt: { $gte: thirtyDaysAgo } } }, // Apply session filter
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    sessions: { $sum: 1 },
                    avgScore: { $avg: "$score" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // 3. Score Distribution
        const scoreDistribution = await Session.aggregate([
            { $match: sessionFilter }, // Apply filter
            {
                $bucket: {
                    groupBy: "$score",
                    boundaries: [0, 20, 40, 60, 80, 101],
                    default: "Other",
                    output: {
                        count: { $sum: 1 }
                    }
                }
            }
        ]);

        // Transform Score Distribution labels
        const scoreRanges = {
            "0": "0-20%",
            "20": "21-40%",
            "40": "41-60%",
            "60": "61-80%",
            "80": "81-100%"
        };

        const formattedScoreDist = scoreDistribution.map(item => ({
            range: scoreRanges[item._id] || "Unknown",
            count: item.count
        }));

        return NextResponse.json({
            stats: {
                totalUsers,
                totalSessions,
                activeJobs,
                totalCheatAttempts
            },
            organization: organizationDetails,
            charts: {
                userGrowth,
                sessionActivity,
                scoreDistribution: formattedScoreDist
            },
            recentActivity: activityLog,
            securityAlerts
        });

    } catch (error) {
        console.error('Admin Stats Error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
