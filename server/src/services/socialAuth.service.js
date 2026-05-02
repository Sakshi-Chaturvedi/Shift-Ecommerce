import User from '../models/user.model.js';
import { ErrorHandler } from '../middlewares/error.middleware.js';
import axios from 'axios';

export const verifyAndLinkGoogleUser = async (accessToken) => {
    try {
        if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
            const missing = !process.env.GOOGLE_CLIENT_ID ? 'GOOGLE_CLIENT_ID' : 'GOOGLE_CLIENT_SECRET';
            throw new ErrorHandler(`Google Authentication is not fully configured. Missing: ${missing}`, 500);
        }

        // Fetch user profile using the Access Token
        const response = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        
        const payload = response.data;
        const { email, name, sub: googleId } = payload;

        // Check if user exists
        let user = await User.findOne({ email });

        if (user) {
            // Link account if it's currently a local account
            if (!user.providerId && user.authProvider === 'local') {
                user.authProvider = 'google';
                user.providerId = googleId;
                await user.save({ validateBeforeSave: false });
            }
            return user;
        }

        // Create new user
        user = await User.create({
            name,
            email,
            authProvider: 'google',
            providerId: googleId,
        });

        return user;
    } catch (error) {
        if (error instanceof ErrorHandler) throw error;
        throw new ErrorHandler("Invalid Google Token", 401);
    }
};
