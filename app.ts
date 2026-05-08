import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import mongoose from 'mongoose'
import { pageNotFound } from './src/middleware/pageNotFound'
import errorHandler from './src/middleware/errorHandler'
import shopRoutes from './src/routes/shop.routes'
import auditorRoutes from './src/routes/auditor.routes'
import routeRoutes from './src/routes/route.routes'
import auditRoutes from './src/routes/audit.routes'
import settingRoutes from './src/routes/setting.routes'
import dashboardRoutes from './src/routes/dashboard.routes'
import authRoutes from './src/routes/auth.routes'
import attendanceRoutes from './src/routes/attendance.routes'
import leaveRequestRoutes from './src/routes/leaveRequest.routes'
import deviceRoutes from './src/routes/device.routes'
import cookieParser from 'cookie-parser'

dotenv.config()
const app = express()

app.use(helmet());

const allowedOrigins = (process.env.ALLOWED_ORIGINS!).split(",");

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true, 
  })
);
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

app.get('/',(req,res)=>{
    res.send("hello guys")
})

app.get('/api/health', (req, res) => {
  const state = mongoose.connection.readyState;
  const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({ status: states[state as keyof typeof states], mongoState: state });
})

app.use('/api/v1',authRoutes,auditorRoutes,shopRoutes,routeRoutes,auditRoutes,settingRoutes,dashboardRoutes,authRoutes,attendanceRoutes,leaveRequestRoutes,deviceRoutes)

mongoose
  .connect(process.env.MONGO_DB!, {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    minPoolSize: 2,
  })
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.log("MongoDB connection failed:", err.message));

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});


app.use(pageNotFound)
app.use(errorHandler)
const PORT = process.env.PORT || 8080
app.listen(PORT,()=>console.log(`server run successfully http://localhost:${PORT}`))