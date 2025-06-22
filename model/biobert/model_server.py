from flask import Flask, request
import redis
import os
from dotenv import load_dotenv
import json
import requests
import time
from flask import Flask, jsonify
import threading
import logging

load_dotenv()

logging.basicConfig(level=logging.INFO)

REDIS_HOST = os.getenv('REDIS_HOST')
REDIS_PORT = os.getenv('REDIS_PORT')
BACKEND_HOST = os.getenv('BACKEND_HOST')
MODEL_WORKER_SECRET = os.getenv('MODEL_WORKER_SECRET')

BACKEND_URL = f'http://{BACKEND_HOST}:3000/questions/answer'

QUEUE_NAME = 'bert_queue'

#Set up Redis connection

class ModelServer:
    def __init__(self, model):
        self.app = Flask(__name__)
        self.model = model
        self.redis = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0)
        self._setup_routes()

    def _setup_routes(self):
        @self.app.route('/health', methods=['GET'])
        def health():
            return jsonify({"status": "ok"}), 200

    #Porcess question with model and return result in conventional form
    def process_question(self, task):
        question = task.get('question')

        answer = self.model.process(question)

        result = {
            'id': task['id'],
            **answer,
            'status': 'processing',
            'secret': MODEL_WORKER_SECRET
        }
        return result

    def run_flask(self):
        self.app.run(host='0.0.0.0', port=5001)

    def print_env(self):
        logging.info(REDIS_HOST)
        logging.info(REDIS_PORT)
        logging.info(BACKEND_URL)
        logging.info(QUEUE_NAME)

    def run(self):
        threading.Thread(target=self.run_flask).start()
        logging.info("v0.0.2")
        logging.info("Worker started. Waiting for tasks...")
        self.print_env()

        while True:
            try:
                # BLPOP wait for element from queue
                _, data = self.redis.blpop(QUEUE_NAME)
                task = json.loads(data)

                logging.info(f"Got task: {task['id']}")

                # Process question
                result = self.process_question(task)

                # Send answer back to backend
                response = requests.post(BACKEND_URL, json=result)

                if response.status_code >= 200 and response.status_code < 300:
                    logging.info(f"Successfully sent result for {task['id']}")
                else:
                    logging.info(f"Failed to send result for {task['id']}: {response.status_code} - {response.text}")

            except Exception as e:
                logging.info(f"Error: {e}")
                time.sleep(5)
