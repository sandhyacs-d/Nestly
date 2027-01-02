
import User from "../models/user.js";
import mongoose from "mongoose";
import { getIO } from "../socket/io.js";
import { disconnectUserSockets } from "../socket/disconnectUserSocket.js";
import Property from "../models/property.js";
import RoommateProfile from "../models/roommateProfile.js";


export const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20))

    const { role, status } = req.query

    const allowedRoles = ['renter', 'owner', 'admin']
    const allowedStatuses = ['active', 'inactive', 'suspended']

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role filter.'
      })
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account status filter.'
      })
    }

    const filter = {}

    if (role) {
      filter.role = role
    }

    if (status === 'active') {
      filter.isActive = true
      filter.isSuspended = { $ne: true }
    } else if (status === 'inactive') {
      filter.isActive = false
    } else if (status === 'suspended') {
      filter.isSuspended = true
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password -passwordChangedAt')
        .sort({ _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      User.countDocuments(filter)
    ])

    return res.status(200).json({
      success: true,
      results: users.length,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      data: {
        users
      }
    })
  } catch (error) {
    console.error('Get all users error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve users.'
    })
  }
}

export async function getUserById(req, res) {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID"
        });
    }

    const user = await User.findById(id)
        .select("-password -passwordChangedAt")
        .lean();

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    return res.status(200).json({
        success: true,
        data: { user }
    });
}


export async function updateUserRole(req, res) {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID"
        });
    }

    const allowedRoles = ["renter", "owner"];

    if (!allowedRoles.includes(role)) {
        return res.status(400).json({
            success: false,
            message: "Role must be either renter or owner"
        });
    }


    if (req.user._id.toString() === id) {
        return res.status(403).json({
            success: false,
            message: "You cannot change your own role"
        });
    }

    const user = await User.findById(id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }


    if (user.role === "admin") {
        const adminCount = await User.countDocuments({
            role: "admin"
        });

        if (adminCount <= 1) {
            return res.status(400).json({
                success: false,
                message: "Cannot demote the last administrator"
            });
        }
    }

    const roleChanged = user.role !== role;

    user.role = role;
    await user.save();


    if (roleChanged) {
        const io = getIO();
        await disconnectUserSockets(io, user._id);
    }

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.passwordChangedAt;

    return res.status(200).json({
        success: true,
        message: "User role updated successfully",
        data: { user: safeUser }
    });
}



export async function setUserSuspensionStatus(req, res) {
    const { id } = req.params;
    const { isSuspended } = req.body;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID"
        });
    }

    if (typeof isSuspended !== "boolean") {
        return res.status(400).json({
            success: false,
            message: "isSuspended must be a boolean"
        });
    }

    const user = await User.findById(id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    if (user.role === "admin") {
        return res.status(400).json({
            success: false,
            message: "Admin accounts cannot be suspended through this endpoint"
        });
    }

    user.isSuspended = isSuspended;
    await user.save();

    if (isSuspended) {
        const io = getIO();
        await disconnectUserSockets(io, user._id);
    }

    return res.status(200).json({
        success: true,
        message: isSuspended
            ? "User account suspended successfully"
            : "User account suspension lifted successfully",
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
                isSuspended: user.isSuspended
            }
        }
    });
}

export const getAdminDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            renters,
            owners,
            admins,
            activeUsers,
            inactiveUsers,
            suspendedUsers,
            totalProperties,
            activeProperties,
            rentedProperties,
            inactiveProperties,
            totalRoommateProfiles,
            activeRoommateProfiles,
            inactiveRoommateProfiles
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "renter" }),
            User.countDocuments({ role: "owner" }),
            User.countDocuments({ role: "admin" }),
            User.countDocuments({ isActive: true, isSuspended: { $ne: true } }),
            User.countDocuments({ isActive: false }),
            User.countDocuments({ isSuspended: true }),

            Property.countDocuments(),
            Property.countDocuments({ status: "active" }),
            Property.countDocuments({ status: "rented" }),
            Property.countDocuments({ status: "inactive" }),

            RoommateProfile.countDocuments(),
            RoommateProfile.countDocuments({ isActive: true }),
            RoommateProfile.countDocuments({ isActive: false })
        ]);

        return res.status(200).json({
            success: true,
            data: {
                users: {
                    total: totalUsers,
                    byRole: {
                        renters,
                        owners,
                        admins
                    },
                    accounts: {
                        active: activeUsers,
                        inactive: inactiveUsers,
                        suspended: suspendedUsers
                    }
                },
                properties: {
                    total: totalProperties,
                    byStatus: {
                        active: activeProperties,
                        rented: rentedProperties,
                        inactive: inactiveProperties
                    }
                },
                roommateProfiles: {
                    total: totalRoommateProfiles,
                    active: activeRoommateProfiles,
                    inactive: inactiveRoommateProfiles
                }
            }
        });
    } catch (error) {
        console.error("Get admin dashboard stats error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve dashboard statistics"
        });
    }
};