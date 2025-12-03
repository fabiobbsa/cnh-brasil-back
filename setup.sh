#!/bin/bash

# Auto-Rota API - Quick Start Script
# Este script automatiza o setup inicial do backend

set -e

echo "🚀 Auto-Rota API - Setup Inicial"
echo "=================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado. Por favor, instale Node.js 20+ LTS"
    exit 1
fi

echo "✅ Node.js $(node --version) detectado"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker não detectado. Você precisará instalar PostgreSQL e Redis manualmente."
else
    echo "✅ Docker detectado"
fi

echo ""
echo "📦 Instalando dependências..."
npm install

echo ""
echo "⚙️  Configurando variáveis de ambiente..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Arquivo .env criado"
else
    echo "ℹ️  Arquivo .env já existe"
fi

echo ""
echo "🐳 Iniciando containers Docker (PostgreSQL + Redis)..."
if command -v docker &> /dev/null; then
    docker-compose up -d postgres redis
    echo "⏳ Aguardando PostgreSQL iniciar..."
    sleep 5
else
    echo "⚠️  Docker não disponível. Pule esta etapa se já tem PostgreSQL rodando."
fi

echo ""
echo "🗄️  Configurando banco de dados..."
echo "Gerando Prisma Client..."
npm run prisma:generate

echo ""
echo "📊 Criando tabelas (migrations)..."
npm run prisma:migrate

echo ""
echo "🌱 Populando banco com dados iniciais..."
npm run prisma:seed

echo ""
echo "=================================="
echo "✅ Setup completo!"
echo ""
echo "Para iniciar a aplicação:"
echo "  npm run start:dev"
echo ""
echo "URLs disponíveis:"
echo "  API: http://localhost:3000/api/v1"
echo "  Swagger: http://localhost:3000/docs"
echo "  Prisma Studio: npm run prisma:studio"
echo ""
echo "Consulte SETUP.md para mais informações."
echo "=================================="
