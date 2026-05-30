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
const mongoose_1 = __importDefault(require("mongoose"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const dotenv_1 = __importDefault(require("dotenv"));
const User_1 = __importStar(require("../models/User"));
dotenv_1.default.config();
const seedDatabase = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/creditsea';
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('Connected to MongoDB for seeding');
        // Clear existing users to prevent duplicates (optional, or just use upsert)
        await User_1.default.deleteMany({});
        console.log('Cleared existing users');
        const salt = await bcrypt_1.default.genSalt(10);
        const defaultPassword = await bcrypt_1.default.hash('password123', salt);
        const users = [
            {
                name: 'Admin User',
                email: 'admin@creditsea.com',
                password: defaultPassword,
                role: User_1.Role.ADMIN,
            },
            {
                name: 'Sales Exec',
                email: 'sales@creditsea.com',
                password: defaultPassword,
                role: User_1.Role.SALES,
            },
            {
                name: 'Sanction Exec',
                email: 'sanction@creditsea.com',
                password: defaultPassword,
                role: User_1.Role.SANCTION,
            },
            {
                name: 'Disbursement Exec',
                email: 'disbursement@creditsea.com',
                password: defaultPassword,
                role: User_1.Role.DISBURSEMENT,
            },
            {
                name: 'Collection Exec',
                email: 'collection@creditsea.com',
                password: defaultPassword,
                role: User_1.Role.COLLECTION,
            },
            {
                name: 'Test Borrower',
                email: 'borrower@example.com',
                password: defaultPassword,
                role: User_1.Role.BORROWER,
            },
        ];
        await User_1.default.insertMany(users);
        console.log('Successfully seeded users');
        process.exit(0);
    }
    catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};
seedDatabase();
