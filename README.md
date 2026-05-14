# Node Web App - DevOps Practical Exercises

A comprehensive Node.js web application project demonstrating DevOps practices including Docker, Kubernetes, CI/CD, and cloud deployment.

## Project Overview

This repository contains a full-stack web application with:
- **Backend**: Node.js Express server (port 3000)
- **Frontend**: HTML/CSS/JavaScript with Nginx (port 8080)
- **Infrastructure**: Docker, Kubernetes, Nginx, HAProxy configurations
- **Cloud**: AWS EC2, S3, Elastic Beanstalk, CodePipeline integration

## Project Structure

```
node-web-app/
├── backend/              # Node.js backend service
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── frontend/             # Frontend with Nginx
│   ├── app.js
│   ├── index.html
│   ├── styles.css
│   ├── package.json
│   └── Dockerfile
├── infra/               # Infrastructure configurations
│   ├── aws/             # AWS deployment files
│   ├── haproxy/         # HAProxy load balancer config
│   ├── k8s/             # Kubernetes manifests
│   ├── nginx/           # Nginx reverse proxy config
│   └── ssl/             # SSL/TLS certificates
├── docs/                # Documentation
│   ├── MASTER-WINDOWS-11-DEVOPS-GUIDE.md
│   └── SCREENSHOT-DOCUMENTATION-GUIDE.md
└── docker-compose.yml   # Docker Compose orchestration
```

## Quick Start

### Local Development

**Backend:**
```powershell
cd backend
npm install
npm start
# Accessible at http://localhost:3000
```

**Frontend:**
```powershell
cd frontend
npm install
npm start
# Accessible at http://localhost:8080
```

### Docker Compose

```powershell
docker compose up --build -d
# Frontend: http://localhost:8080
# Backend API: http://localhost:8080/api
```

## 12 Practical Exercises

This project includes 12 DevOps exercises covering:

1. **Docker Container** - Build and run containerized backend
2. **Docker Compose** - Orchestrate multi-container application
3. **Kubernetes Deployment** - Deploy on Kubernetes with Minikube
4. **Kubernetes Scaling** - Scale and update deployments
5. **Nginx Reverse Proxy** - Configure reverse proxy (WSL2)
6. **HAProxy Load Balancing** - Round-robin load balancing
7. **SSL/TLS** - Secure communication with certificates
8. **AWS EC2** - Deploy on AWS EC2 instances
9. **Amazon S3** - Static website hosting
10. **Elastic Beanstalk** - Managed deployment platform
11. **CodePipeline** - CI/CD automation
12. **Secrets Manager** - Secure credential management

See [SCREENSHOT-DOCUMENTATION-GUIDE.md](docs/SCREENSHOT-DOCUMENTATION-GUIDE.md) for detailed exercise instructions.

## Technologies Used

- **Runtime**: Node.js
- **Container**: Docker, Docker Compose
- **Orchestration**: Kubernetes (Minikube)
- **Reverse Proxy**: Nginx, HAProxy
- **Security**: SSL/TLS certificates
- **Cloud**: AWS (EC2, S3, Elastic Beanstalk, CodePipeline)
- **CI/CD**: AWS CodeBuild, CodePipeline

## Prerequisites

- Node.js (v14+)
- Docker Desktop
- kubectl and Minikube (for Kubernetes)
- WSL2 with Ubuntu (for Linux tools)
- AWS CLI (for AWS services)
- Git

## Getting Started as a Collaborator

1. Clone the repository:
   ```powershell
   git clone https://github.com/RWAGASANA/node-web-app.git
   cd node-web-app
   ```

2. Install dependencies:
   ```powershell
   npm install
   cd backend && npm install && cd ..
   cd frontend && npm install && cd ..
   ```

3. Check the documentation:
   - Read `docs/MASTER-WINDOWS-11-DEVOPS-GUIDE.md` for comprehensive setup
   - Read `docs/SCREENSHOT-DOCUMENTATION-GUIDE.md` for exercise details

4. Run the application locally with Docker Compose:
   ```powershell
   docker compose up --build -d
   ```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

## Documentation

- [Master DevOps Guide](docs/MASTER-WINDOWS-11-DEVOPS-GUIDE.md) - Comprehensive setup guide
- [Exercise Documentation Guide](docs/SCREENSHOT-DOCUMENTATION-GUIDE.md) - Exercise instructions and screenshot requirements

## License

This project is licensed under the MIT License.

## Author

**RWAGASANA Elisa**
- Email: rwagasanaelisa10@gmail.com
- GitHub: [@RWAGASANA](https://github.com/RWAGASANA)

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Last Updated: May 2026
