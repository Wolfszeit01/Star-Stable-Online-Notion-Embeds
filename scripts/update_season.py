
import json
import os
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

DATABASE_ID = "43169548-ce82-801a-a915-d85dc8687f15"
NOTION_TOKEN = os.environ["NOTION_API_TOKEN"]
NOTION_VERSION = "2022-06-28"

def notion_request(url, data=None):
    body = json.dumps(data).encode() if data is not None else None

    request = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": f"Bearer {NOTION_TOKEN}",
            "Notion-Version": NOTION_VERSION,
            "Content-Type": "application/json"
        },
        method="POST" if body else "GET"
    )

    with urllib.request.urlopen(request) as response:
        return json.loads(response.read())

def get_formula(page, name):
    prop = page["properties"].get(name, {})
    formula = prop.get("formula", {})
    return formula.get(formula.get("type"))

def get_date(page, name):
    prop = page["properties"].get(name, {})
    value = prop.get("date")
    return value.get("start") if value else None

def get_title(page):
    title = page["properties"]["Name"]["title"]
    return "".join(part["plain_text"] for part in title)

def main():
    today = datetime.now(ZoneInfo("Europe/Berlin")).date()

    pages = []
    cursor = None

    while True:
        payload = {"page_size": 100}
        if cursor:
            payload["start_cursor"] = cursor

        result = notion_request(
            f"https://api.notion.com/v1/databases/{DATABASE_ID}/query",
            payload
        )

        pages.extend(result["results"])

        if not result.get("has_more"):
            break

        cursor = result["next_cursor"]

    active_seasons = []

    for page in pages:
        start = get_date(page, "Start")
        end = get_date(page, "Ende")

        if not start or not end:
            continue

        start_date = datetime.fromisoformat(start).date()
        end_date = datetime.fromisoformat(end).date()

        if start_date <= today <= end_date:
            active_seasons.append({
                "page": page,
                "start": start_date,
                "end": end_date
            })

    if not active_seasons:
        output = {
            "active": False,
            "message": "Aktuell läuft keine Season."
        }
    else:
        # Bei Überschneidungen gewinnt die zuletzt gestartete Season.
        season = max(active_seasons, key=lambda item: item["start"])
        page = season["page"]

        output = {
            "active": True,
            "season": get_title(page),
            "remaining_days": get_formula(page, "Verbleibende Tage"),
            "progress": get_formula(page, "Fortschritt"),
            "championships_per_day": get_formula(page, "Champis p. Tag"),
            "start": season["start"].isoformat(),
            "end": season["end"].isoformat(),
            "updated_at": datetime.now(
                ZoneInfo("Europe/Berlin")
            ).isoformat()
        }

    with open("season.json", "w", encoding="utf-8") as file:
        json.dump(output, file, ensure_ascii=False, indent=2)

    print(json.dumps(output, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
