import prisma from '../config/database';
import { comparePassword } from '../utils/bcrypt';
import { generateToken } from '../utils/jwt';

interface LoginData {
    email: string;
    password: string;
}

export const loginUser = async (data: LoginData) => {
    const { email, password } = data;

    // Find user by email
    const user = await prisma.user.findUnique({
        where: { email },
        include: { teacher: true }, // Include teacher profile
    });

    if (!user) {
        throw new Error('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
        throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
    });

    return {
        token,
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            teacher: user.teacher, // Return teacher profile
        },
    };
};

export const getMe = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { teacher: true },
    });

    if (!user) {
        throw new Error('User not found');
    }

    return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        teacher: user.teacher,
    };
};
