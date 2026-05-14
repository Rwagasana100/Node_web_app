# DevOps Practical Exercises: Run and Screenshot Documentation Guide

Use this file to document your practical work for all 12 exercises from `Practical exercises.pdf`.

Project path:

```powershell
C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app
```

Create a screenshots folder:

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app"
New-Item -ItemType Directory -Force -Path screenshots
```

## How To Take Screenshots On Windows 11

Use one of these methods:

```text
Win + Shift + S
```

Then select the area and save the screenshot into:

```text
C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app\screenshots
```

Recommended naming format:

```text
ex01-01-backend-running.png
ex01-02-browser-output.png
ex01-03-docker-ps.png
ex02-01-compose-up.png
ex02-02-frontend-browser.png
```

## Documentation Format For Each Exercise

Use this structure:

```markdown
## Exercise X: Exercise Title

### Objective
Short explanation of what the exercise does.

### Tools Used
- Windows 11 PowerShell
- Docker Desktop / WSL2 / AWS CLI / Kubernetes / etc.

### Steps Performed
1. Command or action.
2. Command or action.
3. Command or action.

### Commands Used
```powershell
paste commands here
```

### Screenshots
![description](../screenshots/exXX-name.png)

### Result
Explain the successful result.

### Cleanup
```powershell
paste cleanup commands here
```
```

## Exercise 1: Build and Run a Docker Container for a Web Application

You can run the backend locally now. Docker screenshots require Docker Desktop to be installed.

### Step 1: Run Backend Locally

Open PowerShell:

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app\backend"
npm install
npm start
```

Expected output:

```text
Backend v1 listening on http://localhost:3000
```

Take screenshot:

```text
screenshots/ex01-01-backend-running.png
```

### Step 2: Verify In Browser

Open:

```text
http://localhost:3000
http://localhost:3000/health
http://localhost:3000/api
```

Expected:

```text
Hello, World!
```

For `/health`, expected JSON:

```json
{
  "status": "ok",
  "version": "v1"
}
```

Take screenshots:

```text
screenshots/ex01-02-browser-root.png
screenshots/ex01-03-browser-health.png
screenshots/ex01-04-browser-api.png
```

### Step 3: Docker Build And Run

Only run this after Docker Desktop is installed and running.

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app\backend"

docker build -t devops-practical-backend:v1 .
docker run -d --name devops-backend-e1 -p 3000:3000 devops-practical-backend:v1
docker ps
Invoke-WebRequest http://localhost:3000
```

Take screenshots:

```text
screenshots/ex01-05-docker-build.png
screenshots/ex01-06-docker-ps.png
screenshots/ex01-07-docker-browser.png
```

Cleanup:

```powershell
docker stop devops-backend-e1
docker rm devops-backend-e1
```

## Exercise 2: Docker Compose

Requires Docker Desktop.

Run:

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app"
docker compose up --build -d
docker compose ps
```

Open:

```text
http://localhost:8080
http://localhost:8080/api
```

Screenshots:

```text
screenshots/ex02-01-compose-up.png
screenshots/ex02-02-compose-ps.png
screenshots/ex02-03-frontend-browser.png
screenshots/ex02-04-api-browser.png
```

Cleanup:

```powershell
docker compose down -v
```

## Exercise 3: Kubernetes Deployment

Requires Docker Desktop, kubectl, and Minikube.

Run:

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app"
minikube start --driver=docker
& minikube -p minikube docker-env --shell powershell | Invoke-Expression
docker build -t devops-practical-backend:v1 .\backend
docker build -t devops-practical-frontend:v1 .\frontend
kubectl apply -f .\infra\k8s\backend-deployment.yaml
kubectl apply -f .\infra\k8s\frontend-deployment.yaml
kubectl get pods
kubectl get svc
minikube service devops-frontend-service --url
```

Screenshots:

```text
screenshots/ex03-01-minikube-start.png
screenshots/ex03-02-kubectl-pods.png
screenshots/ex03-03-kubectl-services.png
screenshots/ex03-04-browser-service.png
```

## Exercise 4: Kubernetes Scale And Update

Run:

```powershell
kubectl scale deployment devops-backend --replicas=4
kubectl get pods -l app=devops-backend

docker build -t devops-practical-backend:v2 .\backend
kubectl apply -f .\infra\k8s\backend-deployment-v2.yaml
kubectl rollout status deployment/devops-backend
kubectl get pods -l app=devops-backend
```

Screenshots:

```text
screenshots/ex04-01-scaled-pods.png
screenshots/ex04-02-rollout-status.png
screenshots/ex04-03-updated-api.png
```

## Exercise 5: Nginx Reverse Proxy

Use WSL2 Ubuntu.

Screenshots to capture:

```text
screenshots/ex05-01-nginx-installed.png
screenshots/ex05-02-nginx-test-ok.png
screenshots/ex05-03-browser-localhost-8081.png
screenshots/ex05-04-nginx-access-log.png
```

Commands are in:

```text
docs/MASTER-WINDOWS-11-DEVOPS-GUIDE.md
```

## Exercise 6: HAProxy Load Balancing

Use WSL2 Ubuntu.

Screenshots:

```text
screenshots/ex06-01-haproxy-config-check.png
screenshots/ex06-02-round-robin-output.png
screenshots/ex06-03-haproxy-stats.png
```

## Exercise 7: SSL/TLS

Use WSL2 Ubuntu.

Screenshots:

```text
screenshots/ex07-01-certificate-created.png
screenshots/ex07-02-nginx-tls-test-ok.png
screenshots/ex07-03-https-browser-warning.png
screenshots/ex07-04-https-app-working.png
```

## Exercise 8: AWS EC2

Requires AWS CLI credentials.

Screenshots:

```text
screenshots/ex08-01-aws-identity.png
screenshots/ex08-02-instance-running-console.png
screenshots/ex08-03-ec2-browser-output.png
screenshots/ex08-04-ec2-cleanup.png
```

## Exercise 9: Amazon S3

Screenshots:

```text
screenshots/ex09-01-bucket-created.png
screenshots/ex09-02-files-uploaded.png
screenshots/ex09-03-static-website-url.png
screenshots/ex09-04-s3-cleanup.png
```

## Exercise 10: Elastic Beanstalk

Screenshots:

```text
screenshots/ex10-01-eb-app-created.png
screenshots/ex10-02-eb-environment-health.png
screenshots/ex10-03-eb-browser-output.png
screenshots/ex10-04-eb-cleanup.png
```

## Exercise 11: CodePipeline And CodeBuild

Screenshots:

```text
screenshots/ex11-01-source-repository.png
screenshots/ex11-02-codebuild-success.png
screenshots/ex11-03-codepipeline-success.png
screenshots/ex11-04-cloudwatch-logs.png
```

## Exercise 12: AWS Secrets Manager

Screenshots:

```text
screenshots/ex12-01-secret-created.png
screenshots/ex12-02-secret-cli-output.png
screenshots/ex12-03-app-secret-demo-output.png
screenshots/ex12-04-secret-cleanup.png
```

## Final Report Checklist

```text
[ ] Include title page with your name, course, and date.
[ ] Include the objective of each exercise.
[ ] Include commands used.
[ ] Include screenshots with clear captions.
[ ] Include expected output and actual result.
[ ] Include cleanup evidence, especially for AWS resources.
[ ] Include a final reflection or conclusion.
```

