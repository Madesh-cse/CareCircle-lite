
def test_create_recipient_successfully(client):
    """Test creating a care recipient."""
    payload = {
        "name": "Lakshmi Devi",
        "timezone": "Asia/Kolkata"
    }
    response = client.post(
        "/api/v1/recipients",
        json=payload
    )
    assert response.status_code == 201
    data = response.json()
    assert data["id"] is not None
    assert data["name"] == "Lakshmi Devi"
    assert data["timezone"] == "Asia/Kolkata"
    assert data["created_at"] is not None


def test_create_recipient_with_default_timezone(client):
    """Test that the default timezone is applied."""
    payload = {
        "name": "Ravi Kumar"
    }
    response = client.post(
        "/api/v1/recipients",
        json=payload
    )
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Ravi Kumar"
    assert data["timezone"] == "Asia/Kolkata"


def test_create_recipient_with_invalid_name(client):
    """Test validation for a name shorter than two characters."""
    payload = {
        "name": "A",
        "timezone": "Asia/Kolkata"
    }
    response = client.post(
        "/api/v1/recipients",
        json=payload
    )
    assert response.status_code == 422


def test_get_existing_recipient(client):
    """Test retrieving an existing care recipient."""
    create_response = client.post(
        "/api/v1/recipients",
        json={
            "name": "Meena Devi",
            "timezone": "Asia/Kolkata"
        }
    )
    recipient_id = create_response.json()["id"]
    response = client.get(
        f"/api/v1/recipients/{recipient_id}"
    )
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == recipient_id
    assert data["name"] == "Meena Devi"
    assert data["timezone"] == "Asia/Kolkata"


def test_get_nonexistent_recipient(client):
    """Test retrieving a recipient that does not exist."""
    response = client.get("/api/v1/recipients/99999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Care recipient not found"
