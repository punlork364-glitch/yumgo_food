import json
import sys
import os

sys.path.append(os.path.abspath(os.path.dirname(__file__)))
from app.main import app

def main():
    openapi_schema = app.openapi()
    # Save to workspace root or backend root
    with open("openapi.json", "w", encoding="utf-8") as f:
        json.dump(openapi_schema, f, indent=2)
    print("openapi.json has been successfully generated at the backend root!")

if __name__ == "__main__":
    main()
