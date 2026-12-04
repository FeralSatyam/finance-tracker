import User from '../models/User.js'
import jwt from 'jsonwebtoken'

export const registerUser = async (req, res) => {
    try{
        const username = req.body.username?.trim();
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!username || !email || !password){
            return res.status(400).json({message: 'Name, email, and password are required'});
        }
        if (password.length < 8) {
            return res.status(400).json({message: 'Password must be at least 8 characters'});
        }
        
        const userExists = await User.findOne({email});
        if (userExists){
            return res.status(409).json({message: 'An account with this email already exists'});
        }
        
        const newUser = new User({
            username,
            email,
            password,
        })
        await newUser.save()

        const token = jwt.sign(
            { userId: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );
        return res.status(201).json({
            message: 'Account created',
            token,
            user: { id: newUser._id, username: newUser.username, email: newUser.email }
        });
    }
    catch(error){
        if (error.code === 11000) {
            return res.status(409).json({message: 'An account with this email or name already exists'});
        }
        console.error('Error creating user', error);
        return res.status(500).json({message: 'Unable to create account'});
    }
}
