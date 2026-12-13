def register_and_login(client, email: str) -> dict:
    registered = client.post("/auth/register", json={"email": email, "password": "correct-horse-1"})
    assert registered.status_code == 201
    logged_in = client.post("/auth/login", json={"email": email, "password": "correct-horse-1"})
    assert logged_in.status_code == 200
    return {"Authorization": f"Bearer {logged_in.json()['access_token']}"}


def test_register_and_login(client):
    headers = register_and_login(client, "reader@example.com")
    assert headers["Authorization"].startswith("Bearer ")
    duplicate = client.post("/auth/register", json={"email": "reader@example.com", "password": "correct-horse-1"})
    assert duplicate.status_code == 409
    bad_login = client.post("/auth/login", json={"email": "reader@example.com", "password": "wrong-password"})
    assert bad_login.status_code == 401


def test_entries_crud_and_version(client, auth_headers):
    created = client.post("/entries", headers=auth_headers, json={"title": "First", "content": "A note"})
    assert created.status_code == 201
    record = created.json()
    updated = client.put(f"/entries/{record['id']}", headers=auth_headers, json={"title": "Updated"})
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated"
    assert updated.json()["version"] == 2
    assert client.put(f"/entries/{record['id']}", headers=auth_headers, json={"content": None}).status_code == 422
    listed = client.get("/entries", headers=auth_headers)
    assert [entry["id"] for entry in listed.json()] == [record["id"]]


def test_tasks_and_moods_crud(client, auth_headers):
    task = client.post("/tasks", headers=auth_headers, json={"title": "Read", "done": False})
    assert task.status_code == 201
    updated_task = client.put(f"/tasks/{task.json()['id']}", headers=auth_headers, json={"done": True})
    assert updated_task.json()["done"] is True
    assert client.put(f"/tasks/{task.json()['id']}", headers=auth_headers, json={"title": None}).status_code == 422
    mood = client.post("/moods", headers=auth_headers, json={"score": 4, "mood": "calm", "note": "Good day"})
    assert mood.status_code == 201
    updated_mood = client.put(f"/moods/{mood.json()['id']}", headers=auth_headers, json={"score": 5})
    assert updated_mood.json()["score"] == 5
    assert updated_mood.json()["version"] == 2
    assert client.put(f"/moods/{mood.json()['id']}", headers=auth_headers, json={"score": None}).status_code == 422
    assert client.post("/moods", headers=auth_headers, json={"score": 6}).status_code == 422


def test_user_isolation(client, auth_headers):
    created = client.post("/entries", headers=auth_headers, json={"title": "Private", "content": "Mine"})
    other_headers = register_and_login(client, "other@example.com")
    record_id = created.json()["id"]
    assert client.get(f"/entries/{record_id}", headers=other_headers).status_code == 404
    assert client.put(f"/entries/{record_id}", headers=other_headers, json={"title": "Stolen"}).status_code == 404
    assert client.delete(f"/entries/{record_id}", headers=other_headers).status_code == 404
    assert client.get("/entries", headers=other_headers).json() == []


def test_soft_delete_hides_record(client, auth_headers):
    created = client.post("/tasks", headers=auth_headers, json={"title": "Delete me"})
    record_id = created.json()["id"]
    assert client.delete(f"/tasks/{record_id}", headers=auth_headers).status_code == 204
    assert client.get("/tasks", headers=auth_headers).json() == []
    assert client.get(f"/tasks/{record_id}", headers=auth_headers).status_code == 404


def test_duplicate_client_id_is_idempotent(client, auth_headers):
    payload = {"id": "8f13d54c-2db6-4b8c-86a6-29f13f9a5c21", "title": "Original", "content": "Once"}
    first = client.post("/entries", headers=auth_headers, json=payload)
    second = client.post("/entries", headers=auth_headers, json={**payload, "content": "Retry"})
    assert first.status_code == second.status_code == 201
    assert first.json()["id"] == second.json()["id"]
    assert second.json()["content"] == "Once"
    assert len(client.get("/entries", headers=auth_headers).json()) == 1


def test_client_id_owned_by_another_user_is_not_returned(client, auth_headers):
    headers = register_and_login(client, "other@example.com")
    record_id = "9c5e88d8-e189-4b54-9457-aa9047b1823e"
    first = client.post("/entries", headers=auth_headers, json={"id": record_id, "title": "Private", "content": "Mine"})
    collision = client.post("/entries", headers=headers, json={"id": record_id, "title": "Other", "content": "Theirs"})
    assert first.status_code == 201
    assert collision.status_code == 409
    assert client.get("/entries", headers=headers).json() == []


def test_dashboard_summary_profile_ai_and_search(client, auth_headers):
    profile = client.get("/profile", headers=auth_headers)
    assert profile.status_code == 200
    assert profile.json()["display_name"] == "User"

    updated_profile = client.put(
        "/profile",
        headers=auth_headers,
        json={"display_name": "Sarah Ahmed", "theme": "dark"},
    )
    assert updated_profile.status_code == 200
    assert updated_profile.json()["display_name"] == "Sarah Ahmed"
    assert updated_profile.json()["theme"] == "dark"

    entry = client.post(
        "/entries",
        headers=auth_headers,
        json={"title": "A Peaceful Evening", "content": "Today was peaceful and I feel grateful for studying progress."},
    )
    assert entry.status_code == 201
    assert entry.json()["sentiment_label"] in {"Calm", "Happy"}
    assert entry.json()["sentiment_score"] is not None

    task = client.post("/tasks", headers=auth_headers, json={"title": "Complete project report", "done": False})
    assert task.status_code == 201

    mood = client.post("/moods", headers=auth_headers, json={"score": 5, "mood": "Happy", "note": "Feeling great"})
    assert mood.status_code == 201

    summary = client.get("/dashboard/summary", headers=auth_headers)
    assert summary.status_code == 200
    data = summary.json()
    assert data["display_name"] == "Sarah Ahmed"
    assert data["total_entries"] == 1
    assert data["writing_streak_days"] >= 1
    assert data["tasks_pending"] == 1
    assert len(data["mood_week"]) == 7
    assert data["current_mood"]["score"] == 5

    insights = client.get("/ai/insights", headers=auth_headers)
    assert insights.status_code == 200
    assert insights.json()["summary"]["entries_count"] == 1

    refreshed = client.post("/ai/insights/refresh", headers=auth_headers)
    assert refreshed.status_code == 201

    chat = client.post("/ai/assistant", headers=auth_headers, json={"message": "How is my mood this week?"})
    assert chat.status_code == 200
    assert "reply" in chat.json() and len(chat.json()["reply"]) > 10

    found = client.get("/search", params={"q": "Peaceful"}, headers=auth_headers)
    assert found.status_code == 200
    assert any(item["kind"] == "entry" for item in found.json()["results"])


def test_rich_diary_entry_fields_drafts_and_tags_search(client, auth_headers):
    draft = client.post(
        "/entries",
        headers=auth_headers,
        json={
            "title": "Work in Progress",
            "content": "Drafting thoughts about university.",
            "content_html": "<p><strong>Drafting</strong> thoughts about university.</p>",
            "mood": "Calm",
            "tags": [" #Study ", "study", "productivity"],
            "is_private": True,
            "is_draft": True,
        },
    )
    assert draft.status_code == 201
    draft_data = draft.json()
    assert draft_data["is_draft"] is True
    assert draft_data["is_private"] is True
    assert draft_data["mood"] == "Calm"
    assert draft_data["tags"] == ["Study", "productivity"]

    # Drafts should not count toward published entries on dashboard
    summary_before = client.get("/dashboard/summary", headers=auth_headers).json()
    assert summary_before["total_entries"] == 0

    # Publish the draft with a photo and public privacy
    published = client.put(
        f"/entries/{draft_data['id']}",
        headers=auth_headers,
        json={
            "is_draft": False,
            "is_private": False,
            "mood": "Happy",
            "photo_data": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        },
    )
    assert published.status_code == 200
    pub_data = published.json()
    assert pub_data["is_draft"] is False
    assert pub_data["is_private"] is False
    assert pub_data["mood"] == "Happy"
    assert pub_data["photo_data"].startswith("data:image/png;base64,")

    summary_after = client.get("/dashboard/summary", headers=auth_headers).json()
    assert summary_after["total_entries"] == 1

    # Search by tag works
    tag_search = client.get("/search", params={"q": "productivity"}, headers=auth_headers)
    assert tag_search.status_code == 200
    assert any(item["id"] == draft_data["id"] for item in tag_search.json()["results"])

    # Invalid photo URL rejected
    bad_photo = client.post(
        "/entries",
        headers=auth_headers,
        json={"title": "Bad", "content": "Oops", "photo_data": "javascript:alert(1)"},
    )
    assert bad_photo.status_code == 422




def test_password_reset_flow(client, caplog):
    register_and_login(client, "reset@example.com")
    with caplog.at_level("WARNING"):
        sent = client.post("/auth/forgot-password", json={"email": "reset@example.com"})
    assert sent.status_code == 200
    token = caplog.text.split("token=")[1].split()[0]

    # Unknown emails get the same answer.
    assert client.post("/auth/forgot-password", json={"email": "nobody@example.com"}).status_code == 200

    done = client.post("/auth/reset-password", json={"token": token, "password": "brand-new-pass-1"})
    assert done.status_code == 200
    assert client.post("/auth/login", json={"email": "reset@example.com", "password": "brand-new-pass-1"}).status_code == 200
    # The link is single-use.
    reused = client.post("/auth/reset-password", json={"token": token, "password": "another-pass-12"})
    assert reused.status_code == 400
    assert client.post("/auth/reset-password", json={"token": "garbage", "password": "another-pass-12"}).status_code == 400


def test_login_remember_me(client):
    register_and_login(client, "keep@example.com")
    response = client.post(
        "/auth/login", json={"email": "keep@example.com", "password": "correct-horse-1", "remember_me": True}
    )
    assert response.status_code == 200
