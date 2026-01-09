import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Gym, Role } from '../../models';
import { AppError } from '../../utils/AppError';

const signToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET as string, {
        expiresIn: '90d'
    });
};

export const registerOwner = async (data: any) => {
    const { name, phone, password, gymName, upiId, gymAddress } = data;

    // Check if user exists
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
        throw new AppError('Phone number already in use', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create User (Owner)
    const newUser = await User.create({
        phone,
        password: hashedPassword,
        role: Role.OWNER,
        profile: {
            name: name || 'Owner',
            admissionDate: new Date()
        }
    });

    // Create Gym
    const newGym = await Gym.create({
        name: gymName,
        upiId,
        address: gymAddress,
        ownerId: newUser._id
    });

    // Link Gym to User
    newUser.gymId = newGym._id as any;
    await newUser.save();

    const populatedUser = await User.findById(newUser._id).populate('gym');
    const token = signToken(newUser._id.toString());

    return { user: populatedUser, token };
};

export const login = async (data: any) => {
    const { phone, password } = data;

    if (!phone || !password) {
        throw new AppError('Please provide phone and password', 400);
    }

    const user = await User.findOne({ phone }).select('+password').populate('gym');
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
        throw new AppError('Incorrect phone or password', 401);
    }

    const token = signToken(user._id.toString());

    return { user, token };
};
