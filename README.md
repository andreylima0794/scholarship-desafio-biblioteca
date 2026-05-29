# 📚 Library Management System - FullCycle Compass UOL

> **FullCycle Compass UOL Program**  
> Complete evolution: Console → REST API → Web Frontend

## 🎯 **Project Overview**

This repository contains the complete evolution of a library system, developed in three distinct phases, each building upon the previous one and demonstrating different aspects of software development.

## 📁 **Repository Structure**

### **The Three Projects**

### Challenge 1: Console System (`biblioteca/`)

My first project — a basic system that runs in the terminal where you can:

- Register books and users
- Make loans and returns
- List information
- Everything works via a console menu

**Technologies:** Java 17, ArrayList, Scanner

### Challenge 2: REST API (`biblioteca-api/`)

I took the console project and turned it into a professional API with:

- REST endpoints for all operations
- H2 database
- Robust validations
- Error handling
- Complete documentation

**Technologies:** Spring Boot, JPA, H2 Database, Lombok

### Challenge 3: Web Frontend (`biblioteca-frontend/`)

Complete web interface that consumes the Challenge 2 API, offering:

- Modern and responsive interface
- Dashboard with real-time statistics
- Dark/Light theme system
- Full management via browser
- Optimized performance with Vite

**Technologies:** TypeScript, HTML5, CSS3, Vite

### ✨ **Main Features**

- 📖 **Book Management:** Complete CRUD with validations
- 👥 **User Management:** User registration and control
- 🔄 **Loan System:** Automated loans and returns
- 📊 **Statistical Dashboard:** Real-time overview
- 🌓 **Dark/Light Theme:** Toggle with persistence
- 📱 **Responsive Design:** Works on desktop and mobile
- ⚡ **Optimized Performance:** Fast loading with Vite

## 🏗️ **Frontend Architecture**

### **Modular Structure**

```
biblioteca-frontend/src/
├── 🎯 main.ts           # Orchestration and initialization
├── 🌐 api.ts            # API communication layer
├── 📚 livros.ts         # Book manager
├── 👥 usuarios.ts       # User manager
├── 📊 dashboard.ts      # Statistics and metrics
├── 🛠️ utils.ts          # Utilities and helpers
├── 🎭 theme.ts          # Theme system
├── 📝 types.ts          # TypeScript interfaces
└── 🎨 style.css         # Unified design system
```

### **Implemented Patterns**

- **Manager Pattern:** Each module has its own dedicated manager
- **API Layer:** Dedicated layer for HTTP communication
- **Error Boundaries:** Robust error handling
- **Event Delegation:** Optimized event performance
- **Design System:** CSS custom properties for consistency

## 🔄 **Project Evolution**

| Aspect      | Console (Challenge 1) | REST API (Challenge 2)    | Frontend (Challenge 3)   |
| ----------- | --------------------- | ------------------------- | ------------------------ |
| Interface   | Terminal menu         | HTTP Endpoints            | Modern web interface     |
| Data        | In memory             | H2 Database               | REST API consumption     |
| Structure   | Simple classes        | Layered architecture      | Modular TypeScript       |
| Validations | Basic                 | Very robust               | Client + Server side     |
| Errors      | Console prints        | Structured JSON           | User-friendly UX         |
| Integration | None                  | Usable by any system      | Complete experience      |

## 🚀 **Running the Projects**

### **Running the Console System (Challenge 1)**

```bash
cd biblioteca/
javac *.java
java BibliotecaApp
```

### **Running the REST API (Challenge 2)**

```bash
cd biblioteca-api/
mvn spring-boot:run
```

The API will be available at `http://localhost:8081/api`

### **Running the Web Frontend (Challenge 3)**

```bash
cd biblioteca-frontend/
npm install
npm run dev
```

Access at `http://localhost:3000`

## 🌐 Challenge 3: Web Frontend — Detailed Overview

### ✨ Main Features

- 📖 **Book Management:** Complete CRUD with validations
- 👥 **User Management:** Registration and user control
- 🔄 **Loan System:** Automated loans and returns
- 📊 **Statistical Dashboard:** Real-time overview
- 🌓 **Dark/Light Theme:** Toggle with persistence
- 📱 **Responsive Design:** Works on desktop and mobile
- ⚡ **Optimized Performance:** Fast loading with Vite

### 🚀 Frontend Technologies

| Category  | Technology              | Usage                            |
| --------- | ----------------------- | -------------------------------- |
| Core      | TypeScript 5.0+         | Main language with strict typing |
| Build     | Vite                    | Fast bundling and development    |
| Styling   | CSS3 + Custom Properties| Responsive design system         |
| HTTP      | Fetch API               | Backend communication            |
| Icons     | Lucide Icons            | Consistent iconography           |
| Dev Tools | Vite Dev Server         | Hot reload and proxy             |