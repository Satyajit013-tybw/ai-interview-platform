import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Post from '@/models/Post';

async function connectDB() {
    if (mongoose.connections[0].readyState) return;
    await mongoose.connect(process.env.MONGODB_URI);
}


export async function GET(request) {
    try {
        await connectDB();
        // Fetch posts, sort by newest
        const posts = await Post.find({}).sort({ createdAt: -1 }).limit(50);
        return NextResponse.json(posts);
    } catch (error) {
        console.error('Failed to fetch posts:', error);
        return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await connectDB();
        const body = await request.json();

        // Basic validation
        if (!body.content || !body.author) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const newPost = await Post.create({
            author: body.author,
            userId: body.userId || 'anonymous',
            avatar: body.avatar || 'U',
            role: body.role || 'Member',
            content: body.content,
            tags: body.tags || ['community'],
            likes: 0,
            comments: 0,
            shares: 0,
            createdAt: new Date(),
        });

        return NextResponse.json(newPost, { status: 201 });
    } catch (error) {
        console.error('Failed to create post:', error);
        return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
    }
}
