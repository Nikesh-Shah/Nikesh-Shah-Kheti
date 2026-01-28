import prisma from '../config/prismaClient.js';
import { LogActions } from '../services/loggingService.js';

/**
 * Get all activity logs with filtering and pagination
 * Query params:
 * - page: Page number (default 1)
 * - limit: Items per page (default 50)
 * - userId: Filter by user ID
 * - action: Filter by action type
 * - entityType: Filter by entity type
 * - startDate: Filter logs after this date
 * - endDate: Filter logs before this date
 * - search: Search in details field
 */
export const getLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      userId,
      action,
      entityType,
      startDate,
      endDate,
      search,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build filter conditions
    const where = {};

    if (userId) {
      where.user_id = parseInt(userId);
    }

    if (action) {
      where.action = action;
    }

    if (entityType) {
      where.entity_type = entityType;
    }

    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) {
        where.created_at.gte = new Date(startDate);
      }
      if (endDate) {
        where.created_at.lte = new Date(endDate);
      }
    }

    if (search) {
      where.details = {
        contains: search,
        mode: 'insensitive',
      };
    }

    // Get logs with user information
    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        skip,
        take,
        orderBy: {
          created_at: 'desc',
        },
        include: {
          user: {
            select: {
              user_id: true,
              email: true,
              role: true,
              farmer: {
                select: {
                  first_name: true,
                  last_name: true,
                },
              },
              buyer: {
                select: {
                  first_name: true,
                  last_name: true,
                },
              },
            },
          },
        },
      }),
      prisma.activityLog.count({ where }),
    ]);

    // Format logs with user details
    const formattedLogs = logs.map((log) => ({
      ...log,
      user_name: log.user
        ? log.user.farmer
          ? `${log.user.farmer.first_name} ${log.user.farmer.last_name}`
          : log.user.buyer
          ? `${log.user.buyer.first_name} ${log.user.buyer.last_name}`
          : log.user.email
        : 'System',
      user_email: log.user?.email || null,
      user_role: log.user?.role || null,
    }));

    return res.status(200).json({
      success: true,
      data: formattedLogs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Error fetching logs:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch activity logs',
      error: error.message,
    });
  }
};

/**
 * Get log statistics
 * Provides overview of log activities grouped by action, user, and time period
 */
export const getLogStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const where = {};
    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) {
        where.created_at.gte = new Date(startDate);
      }
      if (endDate) {
        where.created_at.lte = new Date(endDate);
      }
    }

    // Get total logs count
    const totalLogs = await prisma.activityLog.count({ where });

    // Get logs grouped by action
    const logsByAction = await prisma.activityLog.groupBy({
      by: ['action'],
      where,
      _count: {
        action: true,
      },
      orderBy: {
        _count: {
          action: 'desc',
        },
      },
    });

    // Get logs grouped by entity type
    const logsByEntity = await prisma.activityLog.groupBy({
      by: ['entity_type'],
      where: {
        ...where,
        entity_type: { not: null },
      },
      _count: {
        entity_type: true,
      },
      orderBy: {
        _count: {
          entity_type: 'desc',
        },
      },
    });

    // Get most active users
    const topUsers = await prisma.activityLog.groupBy({
      by: ['user_id'],
      where: {
        ...where,
        user_id: { not: null },
      },
      _count: {
        user_id: true,
      },
      orderBy: {
        _count: {
          user_id: 'desc',
        },
      },
      take: 10,
    });

    // Get user details for top users
    const userIds = topUsers.map((item) => item.user_id);
    const users = await prisma.user.findMany({
      where: {
        user_id: { in: userIds },
      },
      select: {
        user_id: true,
        email: true,
        role: true,
        farmer: {
          select: {
            first_name: true,
            last_name: true,
          },
        },
        buyer: {
          select: {
            first_name: true,
            last_name: true,
          },
        },
      },
    });

    const topUsersWithDetails = topUsers.map((item) => {
      const user = users.find((u) => u.user_id === item.user_id);
      return {
        user_id: item.user_id,
        count: item._count.user_id,
        email: user?.email,
        role: user?.role,
        name: user?.farmer
          ? `${user.farmer.first_name} ${user.farmer.last_name}`
          : user?.buyer
          ? `${user.buyer.first_name} ${user.buyer.last_name}`
          : user?.email,
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        totalLogs,
        logsByAction: logsByAction.map((item) => ({
          action: item.action,
          count: item._count.action,
        })),
        logsByEntity: logsByEntity.map((item) => ({
          entityType: item.entity_type,
          count: item._count.entity_type,
        })),
        topUsers: topUsersWithDetails,
      },
    });
  } catch (error) {
    console.error('Error fetching log stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch log statistics',
      error: error.message,
    });
  }
};

/**
 * Get available log action types
 */
export const getLogActions = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: Object.values(LogActions),
    });
  } catch (error) {
    console.error('Error fetching log actions:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch log actions',
      error: error.message,
    });
  }
};

/**
 * Export logs to JSON
 */
export const exportLogs = async (req, res) => {
  try {
    const { startDate, endDate, userId, action, entityType } = req.query;

    const where = {};

    if (userId) {
      where.user_id = parseInt(userId);
    }

    if (action) {
      where.action = action;
    }

    if (entityType) {
      where.entity_type = entityType;
    }

    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) {
        where.created_at.gte = new Date(startDate);
      }
      if (endDate) {
        where.created_at.lte = new Date(endDate);
      }
    }

    const logs = await prisma.activityLog.findMany({
      where,
      orderBy: {
        created_at: 'desc',
      },
      include: {
        user: {
          select: {
            user_id: true,
            email: true,
            role: true,
            farmer: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
            buyer: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
          },
        },
      },
    });

    const formattedLogs = logs.map((log) => ({
      log_id: log.log_id,
      timestamp: log.created_at,
      action: log.action,
      user: log.user
        ? {
            id: log.user.user_id,
            email: log.user.email,
            role: log.user.role,
            name: log.user.farmer
              ? `${log.user.farmer.first_name} ${log.user.farmer.last_name}`
              : log.user.buyer
              ? `${log.user.buyer.first_name} ${log.user.buyer.last_name}`
              : log.user.email,
          }
        : 'System',
      entity_type: log.entity_type,
      entity_id: log.entity_id,
      details: log.details,
      ip_address: log.ip_address,
      user_agent: log.user_agent,
    }));

    return res.status(200).json({
      success: true,
      data: formattedLogs,
      exportDate: new Date().toISOString(),
      filters: { startDate, endDate, userId, action, entityType },
    });
  } catch (error) {
    console.error('Error exporting logs:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to export logs',
      error: error.message,
    });
  }
};

/**
 * Delete old logs (cleanup)
 * Only accessible by admin
 * Query params:
 * - daysToKeep: Number of days of logs to keep (default 90)
 */
export const cleanupLogs = async (req, res) => {
  try {
    const { daysToKeep = 90 } = req.query;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(daysToKeep));

    const result = await prisma.activityLog.deleteMany({
      where: {
        created_at: {
          lt: cutoffDate,
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: `Successfully deleted ${result.count} old log entries`,
      deletedCount: result.count,
      cutoffDate,
    });
  } catch (error) {
    console.error('Error cleaning up logs:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to cleanup logs',
      error: error.message,
    });
  }
};
