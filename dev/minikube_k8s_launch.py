import subprocess
import time
import os

# === Configuration ===
K8S_MANIFESTS_DIR = "./k8s/"
NODE_PORT = 30000
LOCAL_PORT = 3000
SERVICE_NAME = "backend"
DASHBOARD_URL = "http://localhost:8001/api/v1/namespaces/kubernetes-dashboard/services/https:kubernetes-dashboard:/proxy/"

# === 1. Start Minikube with port forwarding ===
def start_minikube():
    print("🔁 Launching Minikube...")
    subprocess.run([
        "minikube", "start",
        f"--ports={LOCAL_PORT}:{NODE_PORT}"
    ], check=True)

# === 2. Apply manifests Kubernetes ===
def apply_manifests():
    print(f"📦 Applying manifests from {K8S_MANIFESTS_DIR}...")
    subprocess.run(["kubectl", "apply", "-f", K8S_MANIFESTS_DIR], check=True)

# === 3. Start kubectl proxy (for Dashboard) ===
def start_dashboard_proxy():
    print("📊 Start kubectl proxy to access Dashboard...")
    subprocess.Popen(["kubectl", "proxy"])
    print(f"➡ Dashboard on:\n{DASHBOARD_URL}")

# === 4. Check aviability of backend ===
def wait_for_backend_service():
    print("⏳ Waiting backend service to begin...")
    while True:
        try:
            result = subprocess.check_output([
                "kubectl", "get", "svc", SERVICE_NAME,
                "-o", "jsonpath={.spec.ports[0].nodePort}"
            ])
            if result.decode().strip() == str(NODE_PORT):
                break
        except subprocess.CalledProcessError:
            pass
        time.sleep(2)
    print(f"✅ Service {SERVICE_NAME} accessable on http://localhost:{LOCAL_PORT}")

# === Main func ===
def main():
    start_minikube()
    apply_manifests()
    start_dashboard_proxy()
    wait_for_backend_service()

if __name__ == "__main__":
    main()
