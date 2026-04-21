#!/usr/bin/env pwsh
# Quick-start setup script for Project DNA Analyzer
# Usage: ./setup.ps1

Write-Host "🧬 Project DNA Analyzer — Setup Wizard" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

# Check prerequisites
Write-Host "✓ Checking prerequisites..." -ForegroundColor Yellow

# Node.js
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "✗ Node.js not found. Please install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ Node.js: $(node --version)" -ForegroundColor Green

# pnpm
if (!(Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "  Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
}
Write-Host "  ✓ pnpm: $(pnpm --version)" -ForegroundColor Green

Write-Host ""
Write-Host "Step 1: Environment Setup" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan

# Check if .env exists
if (!(Test-Path "backend/.env")) {
    Write-Host "  Creating backend/.env..." -ForegroundColor Yellow
    Copy-Item ".env.example" "backend/.env"
    Write-Host "  ✓ Created backend/.env" -ForegroundColor Green
    Write-Host ""
    Write-Host "  📝 MANUAL STEP: Edit backend/.env and add:" -ForegroundColor Yellow
    Write-Host "     - DATABASE_URL (PostgreSQL connection)" -ForegroundColor Gray
    Write-Host "     - REDIS_URL (Redis connection)" -ForegroundColor Gray
    Write-Host "     - GITHUB_CLIENT_ID & SECRET (from https://github.com/settings/developers)" -ForegroundColor Gray
    Write-Host "     - ENCRYPTION_KEY (32-char hex string)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "  Press Enter when done editing backend/.env..."
    Read-Host
} else {
    Write-Host "  ✓ backend/.env already exists" -ForegroundColor Green
}

if (!(Test-Path "frontend/.env.local")) {
    Write-Host "  Creating frontend/.env.local..." -ForegroundColor Yellow
    Copy-Item ".env.example" "frontend/.env.local"
    Write-Host "  ✓ Created frontend/.env.local" -ForegroundColor Green
} else {
    Write-Host "  ✓ frontend/.env.local already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "Step 2: Install Dependencies" -ForegroundColor Cyan
Write-Host "============================" -ForegroundColor Cyan
pnpm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ pnpm install failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Dependencies installed" -ForegroundColor Green

Write-Host ""
Write-Host "Step 3: Database Migration" -ForegroundColor Cyan
Write-Host "==========================" -ForegroundColor Cyan
Write-Host "  Running: pnpm --filter backend prisma migrate dev --name init" -ForegroundColor Yellow
pnpm --filter backend prisma migrate dev --name init
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Database migration failed" -ForegroundColor Red
    Write-Host "  Make sure DATABASE_URL is correct in backend/.env" -ForegroundColor Yellow
    exit 1
}
Write-Host "✓ Database migrations complete" -ForegroundColor Green

Write-Host ""
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Run: pnpm dev" -ForegroundColor Gray
Write-Host "  2. Open: http://localhost:3000" -ForegroundColor Gray
Write-Host "  3. Sign in with GitHub" -ForegroundColor Gray
Write-Host "  4. Paste a repo URL and start analyzing!" -ForegroundColor Gray
Write-Host ""
Write-Host "For detailed help, see SETUP.md" -ForegroundColor Cyan
