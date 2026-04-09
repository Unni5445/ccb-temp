import express from 'express'
import AuthController from '../controller/auth.controller'
import { protect } from '../middleware/authProtect'

const router = express.Router()

router.route('/login').post(AuthController.signinUser)
router.route('/reset-password').post(protect,AuthController.resetPassword)
router.route('/auditor-token').get(protect,AuthController.getauditorByToken)
router.route('/logout').post(AuthController.signOut)

export default router