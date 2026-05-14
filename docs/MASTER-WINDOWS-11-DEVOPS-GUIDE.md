# Windows 11 DevOps Practical Exercises Master Guide

This guide is based on `Practical exercises.pdf` and executes all 12 exercises in order using this existing directory:

```powershell
C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app
```

The project is separated into:

```text
backend/              Node.js Express API
frontend/             Static frontend served by Nginx
infra/k8s/            Kubernetes manifests
infra/nginx/          WSL2 Nginx reverse proxy config
infra/haproxy/        WSL2 HAProxy load balancer config
infra/ssl/            WSL2 Nginx TLS config
infra/aws/            AWS user-data and build files
```

## Global Prerequisites

Run in **PowerShell as Administrator**:

```powershell
# Install Chocolatey
Set-ExecutionPolicy Bypass -Scope Process -Force
[System.Net.ServicePointManager]::SecurityProtocol = `
  [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install WSL2, then restart Windows
wsl --install

# After restart, install required tools
choco install docker-desktop -y
choco install nodejs-lts -y
choco install git -y
choco install kubernetes-cli -y
choco install minikube -y
choco install awscli -y
```

Verify in normal PowerShell:

```powershell
docker --version
docker compose version
node --version
npm --version
git --version
kubectl version --client
minikube version
aws --version
```

Expected result: every command prints a version. If `docker` fails, open Docker Desktop and wait until it says the engine is running.

## Exercise 1: Build and Run a Docker Container for a Web Application

### Prerequisites Check

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app"
node --version
npm --version
docker --version
```

### Files Used

`backend/package.json`, `backend/server.js`, `backend/Dockerfile`.

### Commands

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app\backend"

# Install backend dependencies
npm install

# Test locally
npm start
```

Open another PowerShell window:

```powershell
Invoke-WebRequest http://localhost:3000/health
Invoke-WebRequest http://localhost:3000/api
```

Stop the local server with `Ctrl+C`, then build and run Docker:

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app\backend"

docker build -t devops-practical-backend:v1 .
docker run -d --name devops-backend-e1 -p 3000:3000 devops-practical-backend:v1

docker ps
Invoke-WebRequest http://localhost:3000/
Invoke-WebRequest http://localhost:3000/health
```

Expected output:

```text
Hello, World!
{"status":"ok", ...}
```

### Cleanup

```powershell
docker stop devops-backend-e1
docker rm devops-backend-e1
```

### Troubleshooting

```powershell
# Port 3000 already in use
netstat -ano | findstr :3000
Stop-Process -Id <PID> -Force

# Docker engine not available
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

## Exercise 2: Deploy a Multi-Container Web Application with Docker Compose

### Prerequisites Check

```powershell
docker compose version
```

### Files Used

`docker-compose.yml`, `backend/`, `frontend/`.

### Commands

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app"

docker compose up --build -d
docker compose ps
```

Verify:

```powershell
Invoke-WebRequest http://localhost:8080
Invoke-WebRequest http://localhost:8080/api
Invoke-WebRequest http://localhost:3000/health
```

Browser:

```text
http://localhost:8080
```

Expected result: the frontend loads and shows backend JSON status.

### Cleanup

```powershell
docker compose down -v
```

### Troubleshooting

```powershell
docker compose logs backend
docker compose logs frontend
docker compose down -v
docker compose up --build -d
```

## Exercise 3: Deploy a Web Application to a Kubernetes Cluster

### Prerequisites Check

```powershell
docker --version
kubectl version --client
minikube version
```

### Commands

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app"

# Start Minikube with Docker Desktop
minikube start --driver=docker

# Point Docker CLI to Minikube's Docker daemon for this PowerShell session
& minikube -p minikube docker-env --shell powershell | Invoke-Expression

# Build images directly inside Minikube
docker build -t devops-practical-backend:v1 .\backend
docker build -t devops-practical-frontend:v1 .\frontend

kubectl apply -f .\infra\k8s\backend-deployment.yaml
kubectl apply -f .\infra\k8s\frontend-deployment.yaml

kubectl get pods
kubectl get svc
```

Verify:

```powershell
minikube service devops-frontend-service --url
```

Open the printed URL in your browser. If it prints `http://127.0.0.1:<port>`, use that exact URL.

Alternative verification:

```powershell
kubectl port-forward service/devops-frontend-service 8080:80
```

Open:

```text
http://localhost:8080
```

### Cleanup

```powershell
kubectl delete -f .\infra\k8s\frontend-deployment.yaml --ignore-not-found
kubectl delete -f .\infra\k8s\backend-deployment.yaml --ignore-not-found
```

## Exercise 4: Scale and Update a Web Application in Kubernetes

### Prerequisites Check

```powershell
kubectl get nodes
kubectl get deployments
```

If Exercise 3 cleanup was already run, apply Exercise 3 again first.

### Scale Commands

```powershell
kubectl scale deployment devops-backend --replicas=4
kubectl get pods -l app=devops-backend
```

Expected: four backend pods.

### Update Commands

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app"

& minikube -p minikube docker-env --shell powershell | Invoke-Expression
docker build -t devops-practical-backend:v2 .\backend

kubectl apply -f .\infra\k8s\backend-deployment-v2.yaml
kubectl rollout status deployment/devops-backend
kubectl get pods -l app=devops-backend
```

Verify:

```powershell
kubectl port-forward service/devops-backend-service 3000:3000
```

Open another PowerShell:

```powershell
Invoke-WebRequest http://localhost:3000/api
```

Expected JSON includes:

```json
"version": "v2-k8s"
```

Rollback:

```powershell
kubectl rollout undo deployment/devops-backend
kubectl rollout status deployment/devops-backend
```

Cleanup:

```powershell
kubectl delete -f .\infra\k8s\frontend-deployment.yaml --ignore-not-found
kubectl delete -f .\infra\k8s\backend-deployment.yaml --ignore-not-found
```

## Exercise 5: Configure Nginx as a Reverse Proxy for a Web Application

Use **WSL2 Ubuntu**.

### Prerequisites Check

```bash
lsb_release -a
nginx -v || true
node --version || true
```

Install tools:

```bash
sudo apt update
sudo apt install -y nginx nodejs npm
```

### Commands

```bash
cd /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/backend
npm install
PORT=3000 APP_VERSION=v1-nginx npm start
```

Open a second WSL2 terminal:

```bash
sudo mkdir -p /var/www/devops-practical
sudo cp -r /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/frontend /var/www/devops-practical/
sudo cp /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/infra/nginx/devops-practical.conf /etc/nginx/sites-available/devops-practical
sudo ln -sf /etc/nginx/sites-available/devops-practical /etc/nginx/sites-enabled/devops-practical
sudo nginx -t
sudo service nginx restart
```

Verify:

```bash
curl http://localhost:8081
curl http://localhost:8081/api
sudo tail -n 20 /var/log/nginx/devops-practical.access.log
```

Browser from Windows:

```text
http://localhost:8081
```

Cleanup:

```bash
sudo rm -f /etc/nginx/sites-enabled/devops-practical
sudo rm -f /etc/nginx/sites-available/devops-practical
sudo rm -rf /var/www/devops-practical
sudo service nginx restart
```

## Exercise 6: Set Up Load Balancing for a Web Application with HAProxy

Use **WSL2 Ubuntu**.

### Prerequisites Check

```bash
haproxy -v || true
sudo apt update
sudo apt install -y haproxy nodejs npm
```

### Commands

Open three WSL2 terminals:

```bash
cd /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/backend
PORT=3001 APP_VERSION=backend-1 MESSAGE="Response from backend 1" npm start
```

```bash
cd /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/backend
PORT=3002 APP_VERSION=backend-2 MESSAGE="Response from backend 2" npm start
```

```bash
cd /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/backend
PORT=3003 APP_VERSION=backend-3 MESSAGE="Response from backend 3" npm start
```

Configure HAProxy:

```bash
sudo cp /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/infra/haproxy/haproxy.cfg /etc/haproxy/haproxy.cfg
sudo haproxy -c -f /etc/haproxy/haproxy.cfg
sudo service haproxy restart
```

Verify load balancing:

```bash
for i in {1..9}; do curl -s http://localhost:8082/api; echo; done
```

Expected: responses rotate across `backend-1`, `backend-2`, and `backend-3`.

HAProxy stats:

```text
http://localhost:8404/stats
```

Cleanup:

```bash
sudo service haproxy stop
```

Stop the three Node processes with `Ctrl+C`.

## Exercise 7: Secure a Web Application with SSL/TLS

Use **WSL2 Ubuntu**.

### Prerequisites Check

```bash
openssl version
nginx -v
```

### Commands

Start backend:

```bash
cd /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/backend
PORT=3000 APP_VERSION=v1-tls npm start
```

Open another WSL2 terminal:

```bash
sudo mkdir -p /etc/nginx/ssl
sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout /etc/nginx/ssl/devops-practical.key \
  -out /etc/nginx/ssl/devops-practical.crt \
  -subj "/C=US/ST=DevOps/L=Windows11/O=Practical/OU=Lab/CN=localhost"

sudo mkdir -p /var/www/devops-practical
sudo cp -r /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/frontend /var/www/devops-practical/
sudo cp /mnt/c/Users/RWAGASANA/OneDrive/Documents/node-web-app/node-web-app/infra/ssl/devops-practical-ssl.conf /etc/nginx/sites-available/devops-practical-ssl
sudo ln -sf /etc/nginx/sites-available/devops-practical-ssl /etc/nginx/sites-enabled/devops-practical-ssl
sudo nginx -t
sudo service nginx restart
```

Verify:

```bash
curl -k https://localhost:8443
curl -k https://localhost:8443/api
```

Browser:

```text
https://localhost:8443
```

Expected: browser warns about a self-signed certificate. Continue only for this local lab.

Cleanup:

```bash
sudo rm -f /etc/nginx/sites-enabled/devops-practical-ssl
sudo rm -f /etc/nginx/sites-available/devops-practical-ssl
sudo rm -rf /etc/nginx/ssl/devops-practical.*
sudo service nginx restart
```

## Exercise 8: Deploy a Web Application on an AWS EC2 Instance

Cost warning: EC2, EBS, public IPv4, and data transfer can create charges. Delete resources after testing.

### Prerequisites Check

```powershell
aws configure
aws sts get-caller-identity
```

Set variables:

```powershell
$Region = "us-east-1"
$KeyName = "devops-practical-key"
$SgName = "devops-practical-ec2-sg"
$AmiId = (aws ec2 describe-images `
  --owners amazon `
  --filters "Name=name,Values=al2023-ami-2023.*-x86_64" "Name=state,Values=available" `
  --query "sort_by(Images,&CreationDate)[-1].ImageId" `
  --output text `
  --region $Region)
```

Create key pair and security group:

```powershell
aws ec2 create-key-pair --key-name $KeyName --query "KeyMaterial" --output text --region $Region | Out-File -Encoding ascii "$KeyName.pem"

$VpcId = aws ec2 describe-vpcs --filters "Name=isDefault,Values=true" --query "Vpcs[0].VpcId" --output text --region $Region
$SgId = aws ec2 create-security-group --group-name $SgName --description "DevOps practical EC2 HTTP SSH" --vpc-id $VpcId --query "GroupId" --output text --region $Region

aws ec2 authorize-security-group-ingress --group-id $SgId --protocol tcp --port 80 --cidr 0.0.0.0/0 --region $Region
aws ec2 authorize-security-group-ingress --group-id $SgId --protocol tcp --port 22 --cidr 0.0.0.0/0 --region $Region
```

Launch EC2:

```powershell
$UserData = "file://infra/aws/ec2-user-data.sh"
$InstanceId = aws ec2 run-instances `
  --image-id $AmiId `
  --instance-type t2.micro `
  --key-name $KeyName `
  --security-group-ids $SgId `
  --user-data $UserData `
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=devops-practical-ec2}]" `
  --query "Instances[0].InstanceId" `
  --output text `
  --region $Region

aws ec2 wait instance-running --instance-ids $InstanceId --region $Region
$PublicDns = aws ec2 describe-instances --instance-ids $InstanceId --query "Reservations[0].Instances[0].PublicDnsName" --output text --region $Region
$PublicDns
```

Verify:

```powershell
Invoke-WebRequest "http://$PublicDns"
```

Console method:

1. Open EC2 Console.
2. Launch instance.
3. Choose Amazon Linux 2023.
4. Choose `t2.micro`.
5. Allow HTTP and SSH.
6. Paste `infra/aws/ec2-user-data.sh` into Advanced Details user data.
7. Launch and open the public DNS in a browser.

Cleanup:

```powershell
aws ec2 terminate-instances --instance-ids $InstanceId --region $Region
aws ec2 wait instance-terminated --instance-ids $InstanceId --region $Region
aws ec2 delete-security-group --group-id $SgId --region $Region
aws ec2 delete-key-pair --key-name $KeyName --region $Region
Remove-Item "$KeyName.pem" -Force
```

## Exercise 9: Store Web Application Assets in Amazon S3

Cost warning: S3 storage, requests, and data transfer can create charges.

### CLI Method

```powershell
$Region = "us-east-1"
$Bucket = "devops-practical-assets-$((Get-Random -Maximum 999999))"

aws s3api create-bucket --bucket $Bucket --region $Region

aws s3 sync .\frontend "s3://$Bucket/" --exclude "Dockerfile" --exclude "nginx.conf" --exclude ".dockerignore"

aws s3api put-public-access-block `
  --bucket $Bucket `
  --public-access-block-configuration BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false

$Policy = @"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::$Bucket/*"
    }
  ]
}
"@
$Policy | Out-File -Encoding ascii s3-public-policy.json
aws s3api put-bucket-policy --bucket $Bucket --policy file://s3-public-policy.json

aws s3 website "s3://$Bucket/" --index-document index.html

"http://$Bucket.s3-website-$Region.amazonaws.com"
```

Verify by opening the printed URL.

Console method:

1. Open S3 Console.
2. Create bucket with a globally unique name.
3. Upload files from `frontend`.
4. Disable block public access for this lab bucket.
5. Add a public read bucket policy.
6. Enable static website hosting.

Cleanup:

```powershell
aws s3 rm "s3://$Bucket" --recursive
aws s3api delete-bucket --bucket $Bucket --region $Region
Remove-Item s3-public-policy.json -Force
```

## Exercise 10: Deploy a Web Application with AWS Elastic Beanstalk

Cost warning: Elastic Beanstalk commonly creates EC2, security group, CloudFormation, S3, CloudWatch, and possibly load balancer resources.

### CLI Method

Install EB CLI:

```powershell
python --version
pip install awsebcli --upgrade --user
eb --version
```

Prepare deployment package:

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app"
New-Item -ItemType Directory -Force -Path .\dist\elasticbeanstalk | Out-Null
Copy-Item -Recurse .\backend .\dist\elasticbeanstalk\backend -Force
Copy-Item -Recurse .\frontend .\dist\elasticbeanstalk\frontend -Force
Copy-Item .\infra\aws\elasticbeanstalk-package.json .\dist\elasticbeanstalk\package.json -Force
Set-Location .\dist\elasticbeanstalk

eb init devops-practical-eb --platform node.js --region us-east-1
eb create devops-practical-env --single --instance_type t2.micro
eb open
eb status
```

Console method:

1. Open Elastic Beanstalk Console.
2. Create application.
3. Platform: Node.js.
4. Upload a zip containing `backend`, `frontend`, and the root `package.json`.
5. Create a single-instance environment for lower cost.

Cleanup:

```powershell
eb terminate devops-practical-env
```

## Exercise 11: Configure a CI/CD Pipeline with AWS CodePipeline and CodeBuild

Cost warning: CodeBuild minutes, artifact S3 storage, and deployment targets can create charges.

### CLI Method Overview

This exercise needs a GitHub repository or AWS CodeCommit repository. The included file is:

```text
infra/aws/buildspec.yml
```

For GitHub Console method:

1. Push this project to GitHub.
2. Open AWS CodePipeline.
3. Create pipeline.
4. Source provider: GitHub.
5. Build provider: CodeBuild.
6. Use `infra/aws/buildspec.yml` or copy it to repository root as `buildspec.yml`.
7. Deploy provider: Elastic Beanstalk environment from Exercise 10, or skip deploy for build-only validation.

CLI skeleton:

```powershell
$Region = "us-east-1"
$ProjectName = "devops-practical-codebuild"
$ArtifactsBucket = "devops-practical-artifacts-$((Get-Random -Maximum 999999))"

aws s3api create-bucket --bucket $ArtifactsBucket --region $Region

# Create IAM roles in Console for learning simplicity:
# CodeBuild role: AWSCodeBuildDeveloperAccess plus S3 access to artifact bucket.
# CodePipeline role: AWSCodePipeline_FullAccess scoped down for production.
```

Verification:

```powershell
aws codebuild list-builds --region $Region
aws codepipeline list-pipelines --region $Region
```

Cleanup:

```powershell
# Replace names with your actual pipeline/project names
aws codepipeline delete-pipeline --name devops-practical-pipeline --region $Region
aws codebuild delete-project --name devops-practical-codebuild --region $Region
aws s3 rm "s3://$ArtifactsBucket" --recursive
aws s3api delete-bucket --bucket $ArtifactsBucket --region $Region
```

## Exercise 12: Secure Web Application Secrets with AWS Secrets Manager

Cost warning: Secrets Manager charges per secret per month and per API calls.

### CLI Method

```powershell
$Region = "us-east-1"
$SecretName = "devops-practical/db"

aws secretsmanager create-secret `
  --name $SecretName `
  --description "DevOps practical database credentials" `
  --secret-string '{"username":"devops_user","password":"ChangeMe123!","host":"localhost","database":"practical"}' `
  --region $Region

aws secretsmanager get-secret-value --secret-id $SecretName --region $Region
```

Run backend with secret lookup:

```powershell
cd "C:\Users\RWAGASANA\OneDrive\Documents\node-web-app\node-web-app\backend"
$env:AWS_REGION = $Region
$env:SECRET_NAME = $SecretName
npm start
```

Open another PowerShell:

```powershell
Invoke-WebRequest http://localhost:3000/api/secret-demo
```

Console method:

1. Open AWS Secrets Manager.
2. Store a new secret.
3. Choose "Other type of secret".
4. Add username, password, host, and database.
5. Name it `devops-practical/db`.
6. Retrieve it from the app or AWS CLI.

Cleanup:

```powershell
aws secretsmanager delete-secret `
  --secret-id $SecretName `
  --force-delete-without-recovery `
  --region $Region
```

## Complete AWS Cleanup Script

Review names before running.

```powershell
$Region = "us-east-1"

# EC2 cleanup
aws ec2 describe-instances `
  --filters "Name=tag:Name,Values=devops-practical-ec2" "Name=instance-state-name,Values=pending,running,stopping,stopped" `
  --query "Reservations[].Instances[].InstanceId" `
  --output text `
  --region $Region | ForEach-Object {
    if ($_ -and $_ -ne "None") {
      aws ec2 terminate-instances --instance-ids $_ --region $Region
    }
  }

# Secrets Manager cleanup
aws secretsmanager delete-secret `
  --secret-id "devops-practical/db" `
  --force-delete-without-recovery `
  --region $Region

# S3 cleanup example. Replace bucket names with your generated names.
# aws s3 rm s3://YOUR_BUCKET_NAME --recursive
# aws s3api delete-bucket --bucket YOUR_BUCKET_NAME --region $Region

# Elastic Beanstalk cleanup
# eb terminate devops-practical-env

# CodePipeline/CodeBuild cleanup
# aws codepipeline delete-pipeline --name devops-practical-pipeline --region $Region
# aws codebuild delete-project --name devops-practical-codebuild --region $Region
```

## Validation Checklist

```text
[ ] Exercise 1: Docker backend responds on http://localhost:3000
[ ] Exercise 2: Compose frontend responds on http://localhost:8080
[ ] Exercise 3: Kubernetes frontend service opens through Minikube
[ ] Exercise 4: Backend scales and rolls out v2
[ ] Exercise 5: Nginx reverse proxy responds on http://localhost:8081
[ ] Exercise 6: HAProxy rotates responses on http://localhost:8082/api
[ ] Exercise 7: TLS endpoint responds on https://localhost:8443
[ ] Exercise 8: EC2 public DNS responds over HTTP
[ ] Exercise 9: S3 static website endpoint opens
[ ] Exercise 10: Elastic Beanstalk environment opens
[ ] Exercise 11: CodePipeline/CodeBuild pipeline completes successfully
[ ] Exercise 12: Backend retrieves secret from Secrets Manager
```

## Common Windows 11 Issues

Docker command not found:

```powershell
choco install docker-desktop -y
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

WSL2 not enabled:

```powershell
wsl --install
wsl --set-default-version 2
```

PowerShell blocks npm scripts:

```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Port already in use:

```powershell
netstat -ano | findstr :3000
Stop-Process -Id <PID> -Force
```

Minikube image pull error:

```powershell
& minikube -p minikube docker-env --shell powershell | Invoke-Expression
docker build -t devops-practical-backend:v1 .\backend
docker build -t devops-practical-frontend:v1 .\frontend
kubectl rollout restart deployment/devops-backend
kubectl rollout restart deployment/devops-frontend
```

AWS access denied:

```powershell
aws sts get-caller-identity
aws configure list
```

Use an IAM user or IAM Identity Center role with permissions for EC2, S3, Elastic Beanstalk, CodeBuild, CodePipeline, IAM, CloudWatch, and Secrets Manager for the lab.
