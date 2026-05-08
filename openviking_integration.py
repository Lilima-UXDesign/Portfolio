import json
import os
from pathlib import Path
import requests

# ==========================================
# OpenViking Configuration
# ==========================================
URL = "https://api.vikingdb.cn-beijing.volces.com/openviking"

# TODO: Replace these with your actual OpenViking credentials
API_KEY = os.environ.get("OPENVIKING_API_KEY", "[TODO]your-api-key")
AGENT_ID = os.environ.get("OPENVIKING_AGENT_ID", "[TODO]your-agent-id")

def get_headers():
    """Get the common headers required for OpenViking API calls."""
    if API_KEY == "[TODO]your-api-key" or AGENT_ID == "[TODO]your-agent-id":
        raise ValueError("Please configure API_KEY and AGENT_ID before running.")
        
    return {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {API_KEY}",
        "X-OpenViking-Agent": AGENT_ID,
    }

def post_json(path: str, payload: dict, timeout: float = 120.0) -> dict:
    """Helper function to make POST requests to OpenViking."""
    headers = get_headers()
    response = requests.post(f"{URL}{path}", headers=headers, json=payload, timeout=timeout)
    response.raise_for_status()
    return response.json()

# ==========================================
# Module 1: Resource Management (写入资源)
# ==========================================
def upload_and_create_resource(file_path_str: str, resource_to: str, reason: str):
    """
    Uploads a local file and registers it as an OpenViking resource.
    
    Args:
        file_path_str: Path to the local file (e.g., "test.txt")
        resource_to: The destination resource path in OpenViking (e.g., "viking://resources/test.txt")
        reason: Description/reason for the upload
    """
    file_path = Path(file_path_str)
    if not file_path.exists():
        raise FileNotFoundError(f"File not found: {file_path_str}")

    print(f"Uploading {file_path.name} to temporary storage...")
    
    # 1. Upload the local file to a temporary resource
    headers = get_headers()
    # Remove Content-Type for file upload so requests can set the multipart boundary
    upload_headers = {k: v for k, v in headers.items() if k != "Content-Type"}
    
    with file_path.open("rb") as file:
        response = requests.post(
            f"{URL}/api/v1/resources/temp_upload",
            headers=upload_headers,
            files={"file": (file_path.name, file, "application/octet-stream")},
            timeout=120.0,
        )
    
    response.raise_for_status()
    result = response.json()
    temp_file_id = result["result"]["temp_file_id"]
    print(f"Temporary file uploaded successfully. ID: {temp_file_id}")

    # 2. Create a resource from the temporary file
    print(f"Creating resource at {resource_to}...")
    resource_result = post_json(
        "/api/v1/resources",
        {
            "temp_file_id": temp_file_id,
            "source_name": file_path.name,
            "to": resource_to,
            "reason": reason,
        },
    )
    
    print("Resource creation successful!")
    return resource_result

# ==========================================
# Module 2: Memory Management (写入记忆)
# ==========================================
def add_memory(text_message: str):
    """
    Creates a session, adds a text message, and commits it to OpenViking memory.
    
    Args:
        text_message: The context/memory you want the Agent to remember
    """
    print("Creating new memory session...")
    
    # 1. Create a session
    session = post_json("/api/v1/sessions", {}, timeout=360.0)
    session_id = session["result"]["session_id"]
    print(f"Session created. ID: {session_id}")

    # 2. Add a message to the session
    print(f"Adding message to memory: '{text_message}'")
    post_json(
        f"/api/v1/sessions/{session_id}/messages",
        {
            "role": "user",
            "parts": [{"type": "text", "text": text_message}],
        },
        timeout=360.0,
    )

    # 3. Commit the session
    print("Committing memory session...")
    result = post_json(
        f"/api/v1/sessions/{session_id}/commit",
        {"telemetry": False},
        timeout=360.0,
    )
    
    print("Memory committed successfully!")
    return result

# ==========================================
# Example Usage
# ==========================================
if __name__ == "__main__":
    # --- Instructions ---
    # 1. Set your API_KEY and AGENT_ID at the top of this file
    # 2. Uncomment the blocks below to test the functionality
    
    print("=== OpenViking Integration Script ===")
    print("Please ensure you have set your API_KEY and AGENT_ID in the script.")
    
    """
    # Example: Writing a Resource
    try:
        # Create a dummy test file first
        with open("test.txt", "w") as f:
            f.write("This is a test document for OpenViking context.")
            
        res = upload_and_create_resource(
            file_path_str="test.txt",
            resource_to="viking://resources/test.txt",
            reason="Testing OpenViking resource upload"
        )
        print(json.dumps(res, ensure_ascii=False, indent=2))
    except Exception as e:
        print(f"Error uploading resource: {e}")
    """

    """
    # Example: Writing Memory
    try:
        mem_res = add_memory("I am a UX Designer focusing on B-end products.")
        print(json.dumps(mem_res, ensure_ascii=False, indent=2))
    except Exception as e:
        print(f"Error writing memory: {e}")
    """
