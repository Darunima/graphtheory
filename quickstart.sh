#!/bin/bash

# Graph Theory Application - Quick Start Script
# This script handles common setup and execution tasks

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_header() {
    echo -e "\n${BLUE}=== $1 ===${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Main menu
show_menu() {
    print_header "Graph Theory Application - Quick Start"
    echo "1) Start with Docker (Recommended)"
    echo "2) Start Backend (Go)"
    echo "3) Start Frontend (React)"
    echo "4) Run Tests"
    echo "5) Stop all services"
    echo "6) View Logs"
    echo "7) Clean up (Remove containers/images)"
    echo "8) Exit"
    echo
    read -p "Select option (1-8): " choice
}

# Check prerequisites
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed"
        return 1
    fi
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed"
        return 1
    fi
    print_success "Docker & Docker Compose found"
    return 0
}

check_go() {
    if ! command -v go &> /dev/null; then
        print_error "Go is not installed"
        return 1
    fi
    GO_VERSION=$(go version | awk '{print $3}')
    print_success "Go $GO_VERSION found"
    return 0
}

check_node() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed"
        return 1
    fi
    NODE_VERSION=$(node --version)
    print_success "Node.js $NODE_VERSION found"
    return 0
}

# Main operations
start_docker() {
    print_header "Starting with Docker"
    
    if ! check_docker; then
        print_error "Docker prerequisites not met"
        return 1
    fi
    
    print_success "Building images..."
    docker-compose build --no-cache
    
    print_success "Starting services..."
    docker-compose up -d
    
    print_header "Services Started"
    echo "Frontend:    http://localhost:3000"
    echo "Backend:     http://localhost:8080"
    echo "Health:      http://localhost:8080/health"
    echo
    echo "Run 'docker-compose logs -f' to view logs"
}

start_backend() {
    print_header "Starting Backend (Go)"
    
    if ! check_go; then
        print_error "Go prerequisites not met"
        return 1
    fi
    
    cd backend
    print_success "Downloading dependencies..."
    go mod download || true
    
    print_success "Running backend server..."
    go run main.go
}

start_frontend() {
    print_header "Starting Frontend (React)"
    
    if ! check_node; then
        print_error "Node.js prerequisites not met"
        return 1
    fi
    
    print_success "Installing dependencies..."
    npm install
    
    print_success "Starting development server..."
    npm run dev
}

run_tests() {
    print_header "Running Tests"
    
    echo "1) Backend Tests (Go)"
    echo "2) Frontend Tests (React)"
    echo "3) Both"
    read -p "Select (1-3): " test_choice
    
    case $test_choice in
        1)
            if check_go; then
                cd backend && go test ./...
            fi
            ;;
        2)
            if check_node; then
                npm test
            fi
            ;;
        3)
            if check_go; then
                echo "Running Go tests..."
                cd backend && go test ./...
                cd ..
            fi
            if check_node; then
                echo "Running React tests..."
                npm test
            fi
            ;;
        *)
            print_error "Invalid option"
            ;;
    esac
}

stop_services() {
    print_header "Stopping Services"
    
    if command -v docker-compose &> /dev/null; then
        print_success "Stopping Docker containers..."
        docker-compose down
    else
        print_error "Docker Compose not found"
    fi
}

view_logs() {
    print_header "Viewing Logs"
    
    echo "1) Backend Logs"
    echo "2) Frontend Logs"
    echo "3) All Logs"
    read -p "Select (1-3): " log_choice
    
    case $log_choice in
        1)
            docker-compose logs -f backend
            ;;
        2)
            docker-compose logs -f frontend
            ;;
        3)
            docker-compose logs -f
            ;;
        *)
            print_error "Invalid option"
            ;;
    esac
}

cleanup() {
    print_header "Cleaning Up"
    
    read -p "Are you sure? This will remove containers and images (y/n): " confirm
    if [ "$confirm" == "y" ]; then
        print_success "Stopping containers..."
        docker-compose down -v || true
        
        print_success "Removing images..."
        docker rmi graph-theory-api graph-theory-ui || true
        
        print_success "Cleanup complete"
    else
        print_error "Cleanup cancelled"
    fi
}

# Main loop
while true; do
    show_menu
    
    case $choice in
        1) start_docker ;;
        2) start_backend ;;
        3) start_frontend ;;
        4) run_tests ;;
        5) stop_services ;;
        6) view_logs ;;
        7) cleanup ;;
        8) 
            print_success "Exiting..."
            exit 0
            ;;
        *)
            print_error "Invalid option"
            ;;
    esac
    
    read -p "Press Enter to continue..."
done
