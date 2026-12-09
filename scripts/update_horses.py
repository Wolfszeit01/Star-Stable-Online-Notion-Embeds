

import json
import os
from datetime import datetime, timezone

import requests

NOTION_API_TOKEN = os.environ["NOTION_API_TOKEN"]
DATABASE_ID = "43069548-ce82-80b4-a261-d39e5fa630c1"

HEADERS = {
    "Authorization": f"Bearer {NOTION_API_TOKEN}",
    "Notion-Version": "2022-06-28",
    "Content-Type": "application/json",
}


def get_horses():
    url = f"https://api.notion.com/v1/databases/{DATABASE_ID}/query"

    horses = []
    payload = {}

    while True:
        response = requests.post(url, headers=HEADERS, json=payload)
        response.raise_for_status()
        data = response.json()

        for page in data["results"]:
            properties = page["properties"]

            name_data = properties.get("Name", {}).get("title", [])
            name = "".join(
                part.get("plain_text", "") for part in name_data
            )

            purchased = properties.get("gekauft", {}).get("checkbox", False)

            training_data = properties.get("Trainingsstatus", {})
            training_type = training_data.get("type")

            training_status = None
            if training_type == "status":
                status = training_data.get("status")
                training_status = status.get("name") if status else None
            elif training_type == "select":
                status = training_data.get("select")
                training_status = status.get("name") if status else None

            if purchased and name:
                horses.append({
                    "name": name,
                    "training_status": training_status,
                    "maximized": training_status == "Maximiert",
                })

        if not data.get("has_more"):
            break

        payload = {"start_cursor": data["next_cursor"]}

    return horses


def main():
    horses = get_horses()

    output = {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "count": len(horses),
        "horses": horses,
    }

    with open("horses.json", "w", encoding="utf-8") as file:
        json.dump(output, file, ensure_ascii=False, indent=2)

    print(f"{len(horses)} gekaufte Pferde gespeichert.")


if __name__ == "__main__":
    main()
