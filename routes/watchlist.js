import express from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeModification } from "../middleware/authorize.js";
import {
  getWatchlist,
  addMovie,
  updateMovie,
  deleteMovie
} from "../utils/db.js";

const router = express.Router();

router.get("/:userId", authenticate, (req, res) => {
  const userId = Number(req.params.userId);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({
      error: "Invalid user ID."
    });
  }

  const watchlist = getWatchlist(userId);

  if (watchlist === null) {
    return res.status(404).json({
      error: "User not found."
    });
  }

  return res.status(200).json(watchlist);
});


router.post(
  "/:userId/movies",
  authenticate,
  authorizeModification,
  (req, res) => {
    const userId = Number(req.params.userId);

    const { title, genre } = req.body ?? {};

    if (
      typeof title !== "string" ||
      title.trim() === "" ||
      typeof genre !== "string" ||
      genre.trim() === ""
    ) {
      return res.status(400).json({
        error: "Title and genre are required."
      });
    }

    const movie = addMovie(userId, {
      title: title.trim(),
      genre: genre.trim()
    });

    if (movie === null) {
      return res.status(404).json({
        error: "User not found."
      });
    }

    return res.status(201).json(movie);
  }
);


router.put(
  "/:userId/movies/:movieId",
  authenticate,
  authorizeModification,
  (req, res) => {
    const userId = Number(req.params.userId);
    const movieId = Number(req.params.movieId);

    if (
      !Number.isSafeInteger(userId) ||
      userId <= 0 ||
      !Number.isSafeInteger(movieId) ||
      movieId <= 0
    ) {
      return res.status(400).json({
        error: "Invalid user or movie ID."
      });
    }

    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        error: "Invalid update data."
      });
    }

    const updates = {};

    if (typeof body.title === "string" && body.title.trim()) {
      updates.title = body.title.trim();
    }

    if (typeof body.genre === "string" && body.genre.trim()) {
      updates.genre = body.genre.trim();
    }

    if (typeof body.watched === "boolean") {
      updates.watched = body.watched;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: "No valid movie updates provided."
      });
    }

    const updatedMovie = updateMovie(userId, movieId, updates);

    if (updatedMovie === null) {
      return res.status(404).json({
        error: "Movie or user not found."
      });
    }

    return res.status(200).json(updatedMovie);
  }
);


router.delete(
  "/:userId/movies/:movieId",
  authenticate,
  authorizeModification,
  (req, res) => {
    const userId = Number(req.params.userId);
    const movieId = Number(req.params.movieId);

    if (
      !Number.isSafeInteger(userId) ||
      userId <= 0 ||
      !Number.isSafeInteger(movieId) ||
      movieId <= 0
    ) {
      return res.status(400).json({
        error: "Invalid user or movie ID."
      });
    }

    const deleted = deleteMovie(userId, movieId);

    if (!deleted) {
      return res.status(404).json({
        error: "Movie or user not found."
      });
    }

    return res.status(200).json({
      message: "Movie deleted successfully."
    });
  }
);

export default router;