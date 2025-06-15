# 🔌 API Usage

Before interacting with the API, you must authenticate using OAuth2 or username/password.

---

## 🔐 Authentication

### 1. OAuth2 (Google)

1. Go to your `.env` file.
2. Provide `CLIENT_ID` and `CLIENT_SECRET` from Google OAuth2 Console.
3. Authenticate via browser — you'll receive a token to use in requests.

```http
POST /auth/google
Content-Type: application/json

{
  "code": "code from google"
}
```
```json
{
  "access_token": "your-jwt-token",
  "token_type": "bearer"
}
```

### 2. Username & Password Login

You can also authenticate by sending a POST request to `/auth/login`:

```http
POST /auth/login
Content-Type: application/json

{
  "username": "your-username",
  "password": "your-password"
}
```

Successful response:

```json
{
  "access_token": "jwt-token",
  "token_type": "bearer"
}
```

---

## 🔌 WebSocket API

Connect to WebSocket server `ws://localhost:3000?token="YOUR JWT TOKEN"`.

### Event: `question`

```json
{
  "event": "question",
  "message": "complaints"
}
```

### Response:

```json
{
  "event": "result",
  "data": {
    "id": "77227d97-0ea1-43cb-a70f-13db130780da",
    "question": "complaints",
    "user_id": "718da91a-2ca9-421c-b277-f8c15737dedd",
    "status": "done",
    "created_at": "2025-06-12T14:14:57.335Z",
    "direction": "Emergency",
    "category": "Emergency",
    "answer": "Diagnosis:  an acute appendicitis and possible treatment is  antibiotics"
  }
}
```

---

## ✅ Notes

- You must **authorize first** before accessing the REST or WebSocket endpoints.
- Models are served dynamically based on the `DOCKER_MODEL` setting therefore response may be different.
