
import bcrypt from "bcryptjs";
import { generateAccessToken } from "../utils/jwt";

export const hashPassword = async (password: string) => {
    return bcrypt.hash(password, 10);
};

export const comparePassword = async (
    password: string,
    hashedPassword: string
) => {
    return bcrypt.compare(password, hashedPassword);
};

export const generateToken = (userId: string) => {
    const id = Number(userId);

    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("Invalid user ID");
    }

    return generateAccessToken({
        id,
        email: "",
    });
};
