import { NextFunction, Request, Response } from "express";
import Auditor from "../models/auditor.model";
import asyncHandler from "../utils/asyncHandler";
import createJWTToken from "../utils/createJwtToken";
import ErrorResponse from "../utils/errorResponse";
import ApiResponse from "../utils/ApiResponse";

class AuthController {
  static signinUser = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { email, password } = req.body;

      if (!email || !password) {
        return next(new ErrorResponse("Please provide email and password", 400));
      }

      const auditor: any = await Auditor.findOne({ email });
      if (!auditor) {
        return next(new ErrorResponse("Invalid email", 400));
      }
      const comparePassword = await auditor.comparePassword(password);
      if (auditor && !comparePassword) {
        return next(new ErrorResponse("Invalid Password", 400));
      }
      const token = createJWTToken(auditor._id.toString(), auditor.role);
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000,
      });
      res
        .status(200)
        .json(
          new ApiResponse(
            200,
            {
              token,
              role: auditor.role,
              name: auditor.name,
              _id: auditor._id,
              isFirstLogin: auditor.isFirstLogin,
            },
            "Login successfully"
          )
        );
    }
  );

  static signOut = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      res.cookie("token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        expires: new Date(0),
      });
      res.status(200).json(new ApiResponse(200, {}, "Logout Successfully"));
    }
  );

  static resetPassword = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { _id, role, email, isFirstLogin } = req.auditor;
      const { newPassword, confirmPassword } = req.body;
      if (newPassword !== confirmPassword) {
        return next(new ErrorResponse("password mismatch", 400));
      }
      const auditor = await Auditor.findById(_id);
      if (!auditor) {
        return next(new ErrorResponse("auditor not found", 404));
      }
      auditor.password = newPassword;
      auditor.isFirstLogin = false;
      await auditor.save();
      res
        .status(200)
        .json(new ApiResponse(200, {}, "Password reset successfully"));
    }
  );

  static getauditorByToken = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { _id, role, email,name, isFirstLogin } = req.auditor;
      res.json(new ApiResponse(200, { _id, role,name, email, isFirstLogin }));
    }
  );
}

export default AuthController;
