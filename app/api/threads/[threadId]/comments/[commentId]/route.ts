import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { threadId: string; commentId: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { isActive: true, isAdmin: true },
    });

    if (!dbUser || !dbUser.isActive) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!dbUser.isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const existingComment = await prisma.comment.findUnique({
      where: { id: params.commentId },
      select: { id: true, threadId: true },
    });

    if (!existingComment || existingComment.threadId !== params.threadId) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      );
    }

    // Delete the comment and all descendant replies in one transaction
    // so replies are not silently promoted to top-level comments via ON DELETE SET NULL.
    const deletedCount = await prisma.$transaction(async (tx) => {
      const threadComments = await tx.comment.findMany({
        where: { threadId: params.threadId },
        select: { id: true, parentId: true },
      });

      const childrenByParent = new Map<string, string[]>();
      for (const c of threadComments) {
        if (c.parentId) {
          const children = childrenByParent.get(c.parentId);
          if (children) {
            children.push(c.id);
          } else {
            childrenByParent.set(c.parentId, [c.id]);
          }
        }
      }

      const idsToDelete: string[] = [];
      const queue = [params.commentId];
      while (queue.length > 0) {
        const currentId = queue.pop()!;
        idsToDelete.push(currentId);
        const children = childrenByParent.get(currentId);
        if (children) {
          queue.push(...children);
        }
      }

      const result = await tx.comment.deleteMany({
        where: {
          id: { in: idsToDelete },
          threadId: params.threadId,
        },
      });

      return result.count;
    });

    return NextResponse.json({ success: true, deletedCount });
  } catch (error) {
    console.error('Delete comment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
