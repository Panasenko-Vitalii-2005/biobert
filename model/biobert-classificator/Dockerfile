# FROM python:3.11-slim
# This docker image based on python:3.11-slim
# With installed packages: torch, transformers, flask, protobuf, sacremoses
FROM ozzey72/biobert-llm-base-cpu:latest

RUN python -c "\
from transformers import AutoModelForSequenceClassification, AutoTokenizer; \
AutoModelForSequenceClassification.from_pretrained('OzzeY72/biobert-medical-specialities'); \
AutoTokenizer.from_pretrained('OzzeY72/biobert-medical-specialities')"

WORKDIR /app
COPY . .
# RUN pip install -r requirements.txt

EXPOSE 5000

CMD ["python", "index.py"]
