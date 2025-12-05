#!/bin/bash

# Privacy-Bae Development Helper Script

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🔒 Privacy-Bae Development Helper"
echo ""

function check_dependencies() {
    echo "Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js not found. Please install Node.js 18+${NC}"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        echo -e "${RED}❌ Node.js version must be 18 or higher${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Node.js $(node -v) found${NC}"
    echo -e "${GREEN}✅ npm $(npm -v) found${NC}"
}

function install_all() {
    echo -e "${YELLOW}Installing all dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Dependencies installed${NC}"
}

function setup_env_files() {
    echo -e "${YELLOW}Setting up environment files...${NC}"
    
    # Contracts
    if [ ! -f "packages/contracts/.env" ]; then
        cp packages/contracts/.env.example packages/contracts/.env
        echo -e "${GREEN}✅ Created packages/contracts/.env${NC}"
        echo -e "${YELLOW}⚠️  Please fill in your PRIVATE_KEY${NC}"
    fi
    
    # Relayer
    if [ ! -f "packages/relayer/.env" ]; then
        cp packages/relayer/.env.example packages/relayer/.env
        echo -e "${GREEN}✅ Created packages/relayer/.env${NC}"
        echo -e "${YELLOW}⚠️  Please fill in contract addresses after deployment${NC}"
    fi
    
    # Frontend
    if [ ! -f "packages/frontend/.env.local" ]; then
        cp packages/frontend/.env.example packages/frontend/.env.local
        echo -e "${GREEN}✅ Created packages/frontend/.env.local${NC}"
        echo -e "${YELLOW}⚠️  Please fill in contract addresses after deployment${NC}"
    fi
}

function deploy_contracts() {
    echo -e "${YELLOW}Deploying smart contracts...${NC}"
    echo ""
    echo "Choose network:"
    echo "1) Mumbai (Source Chain)"
    echo "2) Arbitrum Sepolia (Destination Chain)"
    echo "3) Both"
    read -p "Enter choice [1-3]: " choice
    
    cd packages/contracts
    
    case $choice in
        1)
            echo -e "${YELLOW}Deploying to Mumbai...${NC}"
            npx hardhat run scripts/deploySource.ts --network mumbai
            ;;
        2)
            echo -e "${YELLOW}Deploying to Arbitrum Sepolia...${NC}"
            npx hardhat run scripts/deployDest.ts --network arbitrumSepolia
            ;;
        3)
            echo -e "${YELLOW}Deploying to Mumbai...${NC}"
            npx hardhat run scripts/deploySource.ts --network mumbai
            echo ""
            echo -e "${YELLOW}Deploying to Arbitrum Sepolia...${NC}"
            npx hardhat run scripts/deployDest.ts --network arbitrumSepolia
            ;;
        *)
            echo -e "${RED}Invalid choice${NC}"
            exit 1
            ;;
    esac
    
    cd ../..
    echo -e "${GREEN}✅ Deployment complete${NC}"
    echo -e "${YELLOW}⚠️  Don't forget to update your .env files with the deployed addresses!${NC}"
}

function start_relayer() {
    echo -e "${YELLOW}Starting relayer service...${NC}"
    cd packages/relayer
    npm run dev
}

function start_frontend() {
    echo -e "${YELLOW}Starting frontend...${NC}"
    cd packages/frontend
    npm run dev
}

function build_all() {
    echo -e "${YELLOW}Building all packages...${NC}"
    npm run build
    echo -e "${GREEN}✅ Build complete${NC}"
}

function clean_all() {
    echo -e "${YELLOW}Cleaning build artifacts and node_modules...${NC}"
    npm run clean
    rm -rf node_modules
    rm -rf packages/*/node_modules
    rm -rf packages/*/dist
    rm -rf packages/*/build
    rm -rf packages/*/.next
    echo -e "${GREEN}✅ Clean complete${NC}"
}

function show_status() {
    echo -e "${YELLOW}Checking environment status...${NC}"
    echo ""
    
    # Check .env files
    echo "Environment files:"
    [ -f "packages/contracts/.env" ] && echo -e "  ${GREEN}✅${NC} contracts/.env" || echo -e "  ${RED}❌${NC} contracts/.env (missing)"
    [ -f "packages/relayer/.env" ] && echo -e "  ${GREEN}✅${NC} relayer/.env" || echo -e "  ${RED}❌${NC} relayer/.env (missing)"
    [ -f "packages/frontend/.env.local" ] && echo -e "  ${GREEN}✅${NC} frontend/.env.local" || echo -e "  ${RED}❌${NC} frontend/.env.local (missing)"
    
    echo ""
    echo "Dependencies:"
    [ -d "node_modules" ] && echo -e "  ${GREEN}✅${NC} Root dependencies installed" || echo -e "  ${RED}❌${NC} Root dependencies not installed"
    [ -d "packages/contracts/node_modules" ] && echo -e "  ${GREEN}✅${NC} Contracts dependencies installed" || echo -e "  ${RED}❌${NC} Contracts dependencies not installed"
    [ -d "packages/relayer/node_modules" ] && echo -e "  ${GREEN}✅${NC} Relayer dependencies installed" || echo -e "  ${RED}❌${NC} Relayer dependencies not installed"
    [ -d "packages/frontend/node_modules" ] && echo -e "  ${GREEN}✅${NC} Frontend dependencies installed" || echo -e "  ${RED}❌${NC} Frontend dependencies not installed"
}

function show_help() {
    echo "Usage: ./dev.sh [command]"
    echo ""
    echo "Commands:"
    echo "  check       Check dependencies"
    echo "  install     Install all dependencies"
    echo "  setup       Setup environment files"
    echo "  deploy      Deploy smart contracts"
    echo "  relayer     Start relayer service"
    echo "  frontend    Start frontend"
    echo "  build       Build all packages"
    echo "  clean       Clean build artifacts"
    echo "  status      Show environment status"
    echo "  help        Show this help"
    echo ""
    echo "Quick start:"
    echo "  ./dev.sh check"
    echo "  ./dev.sh install"
    echo "  ./dev.sh setup"
    echo "  ./dev.sh deploy"
    echo "  ./dev.sh relayer    (in terminal 1)"
    echo "  ./dev.sh frontend   (in terminal 2)"
}

# Main menu
case "${1}" in
    check)
        check_dependencies
        ;;
    install)
        check_dependencies
        install_all
        ;;
    setup)
        setup_env_files
        ;;
    deploy)
        deploy_contracts
        ;;
    relayer)
        start_relayer
        ;;
    frontend)
        start_frontend
        ;;
    build)
        build_all
        ;;
    clean)
        clean_all
        ;;
    status)
        show_status
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        if [ -z "${1}" ]; then
            echo "No command specified."
            echo ""
            show_help
        else
            echo -e "${RED}Unknown command: ${1}${NC}"
            echo ""
            show_help
            exit 1
        fi
        ;;
esac
