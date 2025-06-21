# 🚀 Launch Guide

Follow these steps to start the BioBERT-LLM backend using Docker Compose.

## 1. Clone the Repository

```bash
git clone https://github.com/OzzeY72/BiOBERT-LLM-Backend.git
cd BiOBERT-LLM-Backend
```

## 2. Clone .env File
```bash
cp .env.scheme .env
```
You only need to change variables that marked as **You need to specify yours**

Edit the .env file and provide:
- `JWT_SECRET` - used to sign jwt tokens default: `supersecretlongstring12345` **Change in prod!**
- `CLIENT_ID` and `CLIENT_SECRET` (from Google OAuth2) **You need to specify yours**
- `GOOGLE_CALLBACK_URL` - route on which Google API must redirect default: `http://localhost:3000/auth/google/callback`
- `DOCKER_MODEL` one of GPT models preffered by you default: `biogpt` [available models](#available-models)
- `CLASIFICATOR_MODEL` one of BERT models preffered by you default: `biobert-classificator` [available models](#available-models)
- `POSTGRES_HOST` - host of Postgres DB default: `127.0.0.1`
- `POSTGRES_PORT` - port of Postgres DB default: `5432`
- `POSTGRES_USER` - user of Postgres DB default: `postgres`
- `POSTGRES_PASSWORD` - password of Postgres DB default: `postgres`
- `POSTGRES_DB` - database of Postgres DB default: `biobert`
- `REDIS_HOST` - host of Redis default: `127.0.0.1`
- `REDIS_PORT` - host of Redis default: `6379`
- `SELF_HOST` - backend global address with port default: `localhost:3000` (used to send link with verification on speciified host)
- `SMTP_HOST` - smtp host, used for sending verification emails default: `smtp.gmail.com` 
- `SMTP_PORT` - smtp port, used for sending verification emails default: `587`
- `SMTP_USER` - email from one of smtp services **You need to specify yours**
- `SMTP_PASS` - password from smtp, if password contains spaces you must wrap it in `""` **You need to specify yours**
- `NODE_ENV` - specifies wich enviroment variable to use. **For first test start use with `debug`**
- `TG_BOT_SECRET` - used to protect tg token endpoint default: `telegram-secret` **Change in prod!**
- `MODEL_WORKER_SECRET` - used to protect `/questions/answer` endpoint default: `model-worker-secret` **Change in prod!**

`SMTP_USER` can be took as your google email and `SMTP_PASS` can be retrieved from Google Account manager after enabling two-factor authentification and add App Password - this 16 symbol password is `SMTP_PASSWORD`

## 3. 🐳 Run with Docker Compose
```bash
docker compose up --build
```
This will launch:

- backend on port 3000

- model containers (e.g., biogpt, biobert)

- redis and postgres containers

Ensure that all required env variables are set before start.

## 4. 🚀 Run with script (TODO)
```bash 
git clone https://github.com/OzzeY72/BiOBERT-LLM-Backend.git 
cd BiOBERT-LLM-Backend 
cp .env.scheme .env # 🔑 Add CLIENT_ID and CLIENT_SECRET from Google API Console before launch 
npm install
npm run start
```
This will launch backend on port 3000

## Available Models
The following model directories are currently available under the model/ folder:

biobert – BioBERT transformer fine-tuned to classification biomedical text

biobert-classificator - BioBERT transformer fine-tuned to classification biomedical text to 35 categories

biogpt – BioGPT language model for medical text generation

To select a model, set DOCKER_MODEL in your .env like:
```bash
DOCKER_MODEL=biobert
CLASIFICATOR_MODEL=biobert-classificator
```
## 5. ☸ Run with Kubernetes

Before launching you need to install Helm and KEDA [KEDA installation guide](https://keda.sh/docs/2.17/deploy/)
```bash
kubectl create namespace kubernetes-dashboard
kubectl apply -f ./k8s/
```
