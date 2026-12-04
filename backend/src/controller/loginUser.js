import User from "../models/User.js";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const generateToken = (userId) => {
    return jwt.sign(
        {userId},
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )
}

export const loginUser = async (req, res) => {
    try{
        const email = req.body.email?.trim().toLowerCase();
        const { password } = req.body;
        
        if (!email || !password){
            return res.status(400).json({message: 'Email and password are required'});
        }

        const findUser = await User.findOne({email}).select('+password');
        if (!findUser || !(await bcrypt.compare(password, findUser.password))) {
            return res.status(401).json({message: 'Email or password is incorrect'});
        }

        const token = generateToken(findUser._id);
        return res.json({
            message: 'Login successful',
            token,
            user: {
                id: findUser._id,
                username: findUser.username,
                email: findUser.email
            }
        });
    } catch (error){
        console.error('Error logging in', error);
        return res.status(500).json({message: 'Unable to log in'});
    }
}