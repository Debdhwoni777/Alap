import jwt from "jsonwebtoken";
import { Env } from "../config/env.config.js";

export const setJwtAuthCookie = ({ res, userId }) => {
  const payload = { userId };

  const token = jwt.sign(payload, Env.JWT_SECRET, {
    audience: ["user"],
    expiresIn: Env.JWT_EXPIRES_IN || "7d",
  });

  return res.cookie("accessToken", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: Env.NODE_ENV === "production",
    sameSite: Env.NODE_ENV === "production" ? "strict" : "lax",
  });
};

export const clearJwtAuthCookie = (res) =>
  res.clearCookie("accessToken", { path: "/" });