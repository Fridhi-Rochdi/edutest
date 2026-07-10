-- Initial database setup if not using Prisma
CREATE EXTENSION IF NOT EXISTS vector;

-- Initial Seed Data
INSERT INTO "User" ("id", "email", "password", "role", "createdAt", "updatedAt")
VALUES ('admin_123', 'admin@eduai.com', '$2b$10$xyz', 'ADMIN', NOW(), NOW());
