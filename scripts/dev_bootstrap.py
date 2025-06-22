import os
import shutil
import subprocess
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BASE_DIR / ".env"
ENV_SCHEME_PATH = BASE_DIR / ".env.scheme"

def copy_env_if_needed():
    if not ENV_PATH.exists():
        print("Copying .env.scheme to .env...")
        shutil.copyfile(ENV_SCHEME_PATH, ENV_PATH)
    else:
        print(".env already exists, skipping copy.")

def load_env():
    print("Loading environment variables from .env...")
    load_dotenv(dotenv_path=ENV_PATH)

def is_container_running(name):
    """Check if container is running"""
    result = subprocess.run(
        ["docker", "ps", "--filter", f"name={name}", "--format", "{{.Names}}"],
        capture_output=True, text=True
    )
    return name in result.stdout.strip().splitlines()

def does_container_exist(name):
    """Check if container exists (running or not)"""
    result = subprocess.run(
        ["docker", "ps", "-a", "--format", "{{.Names}}"],
        capture_output=True, text=True
    )
    return name in result.stdout.strip().splitlines()

def start_or_run_postgres():
    name = "postgres-dev"
    if is_container_running(name):
        print(f"PostgreSQL container '{name}' is already running.")
    elif does_container_exist(name):
        print(f"PostgreSQL container '{name}' exists but is stopped. Starting it...")
        subprocess.run(["docker", "start", name], check=True)
    else:
        print("Starting new PostgreSQL container...")
        subprocess.run([
            "docker", "run", "-d",
            "--name", name,
            "-e", f"POSTGRES_USER={os.getenv('POSTGRES_USER')}",
            "-e", f"POSTGRES_PASSWORD={os.getenv('POSTGRES_PASSWORD')}",
            "-e", f"POSTGRES_DB={os.getenv('POSTGRES_DB')}",
            "-p", f"{os.getenv('POSTGRES_PORT', '5432')}:5432",
            "postgres"
        ], check=True)

def start_or_run_redis():
    name = "redis-dev"
    if is_container_running(name):
        print(f"Redis container '{name}' is already running.")
    elif does_container_exist(name):
        print(f"Redis container '{name}' exists but is stopped. Starting it...")
        subprocess.run(["docker", "start", name], check=True)
    else:
        print("Starting new Redis container...")
        subprocess.run([
            "docker", "run", "-d",
            "--name", name,
            "-p", f"{os.getenv('REDIS_PORT', '6379')}:6379",
            "redis"
        ], check=True)

def main():
    copy_env_if_needed()
    load_env()
    start_or_run_postgres()
    start_or_run_redis()

if __name__ == "__main__":
    main()
