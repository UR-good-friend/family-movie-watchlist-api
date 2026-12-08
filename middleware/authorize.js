

export function authorizeModification(req, res, next) {
  const { id, role } = req.user;

  const requestedUserId = Number(req.params.userId);
  const authenticatedUserId = Number(id);

  const isParent = role === "parent";

  const isChildAccessingOwnWatchlist =
    role === "child" &&
    Number.isSafeInteger(requestedUserId) &&
    requestedUserId === authenticatedUserId;

  if (!isParent && !isChildAccessingOwnWatchlist) {
    return res.status(403).json({
      error: "Access denied"
    });
  }

  return next();
}