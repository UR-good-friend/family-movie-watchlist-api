import jwt from "jsonwebtoken";
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: "No token provided."
    });
  }

  const match = authHeader.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      error: "Invalid or expired token."
    });
  }

  const token = match[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (typeof decoded !== "object" || decoded === null) {
      return res.status(401).json({
        error: "Invalid or expired token."
      });
    }

    req.user = decoded;

    return next();
  } catch (error) {
    return res.status(401).json({
      error: "Invalid or expired token."
    });
  }
}