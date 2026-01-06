import jwt from 'jsonwebtoken';

export const isLoggedIn = (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.log("Error in authMiddleware: ",error);
        return res.status(401).json({ message: 'Unauthorized' });
    }
};

