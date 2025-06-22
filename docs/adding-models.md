# 🧩 Adding New Models

You can easily integrate new transformer-based models using the following steps:

## 1. Add a New Model Directory

Optional your model may run its own server on port ```5000```, and expose an HTTP GET endpoint at the path ```/health```.

Inside the `model/` folder, create a new directory:

```bash
mkdir model/mynewmodel
```
Include the following files inside:

- Dockerfile — to install dependencies and run the model (use `ozzey72/biobert-llm-base-cpu:latest` container as base to use
 torch, transformers, flask, protobuf, sacremoses, redis, python-dotenv dependencies installed)

- requirements.txt

- model_server.py — just copy this file from `example/` folder. This file have logic to pull questions from Redis with 
BLOP and pass it to model. If your model is `BERT` you need to set `QUEUE_NAME=bert_queue`, but if your model is `GPT` you need to set `QUEUE_NAME=gpt_queue` and to send answers back to backend you need to set `MODEL_WORKER_SECRET` with value that used in backend.

- index.py — take this file from example. It only needed to bind your `model.py` to your `model_server.py`

- model.py or equivalent script to serve the model.

  This file must have BioModel class with process function.

  For example:
```python
from transformers import Automodel, AutoTokenizer
import torch
from flask import jsonify

MODEL_PATH = ""
class BioModel():
    def __init__(self):
        self.tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
        self.model = Automodel.from_pretrained(MODEL_PATH)

    #Your custom model logic with json return and query argument
    def process(self, query):
        # Model logic
        return {
            direction: "",
            specialist: ""
        }
```

Or you can use `example` folder in `model/` directory.

## 2. Dockerfile Example
```Dockerfile
# FROM python:3.11-slim
# This docker image based on python:3.11-slim
# With installed packages: torch, transformers, flask, protobuf, sacremoses
FROM ozzey72/biobert-llm-base-cpu:latest

WORKDIR /app
COPY . .
# If you have different requirements from that installed in base-cpu container
# RUN pip install -r requirements.txt

EXPOSE 5000

CMD ["python", "index.py"]
```

And in the end you need to write name of your folder from `model/` to `.github/workflows/models.yml` file.

For example adding **biollm** model:

```yml
jobs:
  build-and-push-models:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        model:
          - base-cpu
          - biobert
          - biogpt
          - biobert-classificator
          # write here your folder name
          - biollm

```