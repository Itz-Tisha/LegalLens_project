const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);

// Generate JWT
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
};

// Google Login
const googleLogin = async (req, res) => {

    try {

        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required"
            });
        }

        // Verify Google ID token
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        const {
            sub,
            name,
            email,
            picture,
            email_verified
        } = payload;

        if (!email_verified) {
            return res.status(401).json({
                success: false,
                message: "Google email is not verified"
            });
        }

        // Find existing user
        let user = await User.findOne({
            googleId: sub
        });

        // Register new user
        if (!user) {

            user = await User.create({
                googleId: sub,
                name,
                email,
                profilePicture: picture
            });

        }

        // Generate our application JWT
        const token = generateToken(user._id);

        // Send JWT in HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: Number(process.env.COOKIE_EXPIRES_IN) || 86400000
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                profilePicture: user.profilePicture
            }
        });

    } catch (error) {

        console.error("Google Login Error:", error.message);

        res.status(401).json({
            success: false,
            message: "Google authentication failed"
        });

    }
};


// Get logged-in user
const getMe = async (req, res) => {

    try {

        const user = await User.findById(req.user.id)
            .select("-__v");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Unable to fetch user"
        });

    }
};


// Logout
const logout = (req, res) => {

    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    });

    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });

};


module.exports = {
    googleLogin,
    getMe,
    logout
};