"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const mongoose_1 = __importDefault(require("mongoose"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const loanRoutes_1 = __importDefault(require("./routes/loanRoutes"));
// Serve static files from the uploads directory
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
// Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/loans', loanRoutes_1.default);
// Basic route
app.get('/', (req, res) => {
    res.send('Loan Management System API is running');
});
const mongodb_memory_server_1 = require("mongodb-memory-server");
const User_1 = __importStar(require("./models/User"));
const bcrypt_1 = __importDefault(require("bcrypt"));
// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/creditsea';
const connectDB = async () => {
    try {
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    }
    catch (error) {
        console.log('Failed to connect to local MongoDB. Starting in-memory database...');
        try {
            const mongoServer = await mongodb_memory_server_1.MongoMemoryServer.create();
            const uri = mongoServer.getUri();
            await mongoose_1.default.connect(uri);
            console.log('Connected to In-Memory MongoDB');
            // Auto-seed in-memory DB
            const salt = await bcrypt_1.default.genSalt(10);
            const defaultPassword = await bcrypt_1.default.hash('password123', salt);
            const users = [
                { name: 'Admin User', email: 'admin@creditsea.com', password: defaultPassword, role: User_1.Role.ADMIN },
                { name: 'Sales Exec', email: 'sales@creditsea.com', password: defaultPassword, role: User_1.Role.SALES },
                { name: 'Sanction Exec', email: 'sanction@creditsea.com', password: defaultPassword, role: User_1.Role.SANCTION },
                { name: 'Disbursement Exec', email: 'disbursement@creditsea.com', password: defaultPassword, role: User_1.Role.DISBURSEMENT },
                { name: 'Collection Exec', email: 'collection@creditsea.com', password: defaultPassword, role: User_1.Role.COLLECTION },
                { name: 'Test Borrower', email: 'borrower@example.com', password: defaultPassword, role: User_1.Role.BORROWER },
            ];
            await User_1.default.insertMany(users);
            console.log('Auto-seeded In-Memory DB with test users.');
            app.listen(PORT, () => {
                console.log(`Server is running on port ${PORT}`);
            });
        }
        catch (memoryDbError) {
            console.error('Failed to start In-Memory MongoDB:', memoryDbError);
        }
    }
};
connectDB();
