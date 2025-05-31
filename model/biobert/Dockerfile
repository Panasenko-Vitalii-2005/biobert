FROM python:3.11-slim

WORKDIR /app
COPY . .
RUN pip install -r requirements.txt

# # Preload model from HuggingFace
# RUN python preload.py

EXPOSE 5000

ENV FLASK_APP=bioBert.py
ENV FLASK_RUN_HOST=0.0.0.0
ENV FLASK_RUN_PORT=5000

CMD ["flask", "run"]
