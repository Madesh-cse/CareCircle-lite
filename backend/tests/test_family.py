
def create_test_recipient(client, name="Lakshmi Devi"):
    """Helper function to create a care recipient."""

    response = client.post(
        "/api/v1/recipients",
        json={
            "name": name,
            "timezone": "Asia/Kolkata"
        }
    )

    assert response.status_code == 201

    return response.json()["id"]


def test_create_family_member_successfully(client):
    """Test creating a family member."""

    recipient_id = create_test_recipient(client)

    payload = {
        "care_recipient_id": recipient_id,
        "name": "Priya Kumar",
        "email": "priya@example.com"
    }

    response = client.post(
        "/api/v1/family-members",
        json=payload
    )

    assert response.status_code == 201

    data = response.json()

    assert data["id"] is not None
    assert data["care_recipient_id"] == recipient_id
    assert data["name"] == "Priya Kumar"
    assert data["email"] == "priya@example.com"
    assert data["created_at"] is not None


def test_list_family_members(client):
    """Test retrieving family members for a recipient."""

    recipient_id = create_test_recipient(client)

    members = [
        {
            "care_recipient_id": recipient_id,
            "name": "Priya Kumar",
            "email": "priya@example.com"
        },
        {
            "care_recipient_id": recipient_id,
            "name": "Arun Kumar",
            "email": "arun@example.com"
        },
        {
            "care_recipient_id": recipient_id,
            "name": "Meena Kumar",
            "email": "meena@example.com"
        }
    ]

    for member in members:
        response = client.post(
            "/api/v1/family-members",
            json=member
        )
        assert response.status_code == 201

    response = client.get(
        "/api/v1/family-members",
        params={"recipient_id": recipient_id}
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 3
    assert data[0]["name"] == "Priya Kumar"
    assert data[1]["name"] == "Arun Kumar"
    assert data[2]["name"] == "Meena Kumar"


def test_create_family_member_with_invalid_email(client):
    """Test validation of an invalid email address."""

    recipient_id = create_test_recipient(client)

    payload = {
        "care_recipient_id": recipient_id,
        "name": "Priya Kumar",
        "email": "invalid-email"
    }

    response = client.post(
        "/api/v1/family-members",
        json=payload
    )

    assert response.status_code == 422


def test_create_family_member_with_nonexistent_recipient(client):
    """Test creating a family member for a nonexistent recipient."""

    payload = {
        "care_recipient_id": 99999,
        "name": "Priya Kumar",
        "email": "priya@example.com"
    }

    response = client.post(
        "/api/v1/family-members",
        json=payload
    )

    assert response.status_code == 404

    assert response.json()["detail"] == "Care recipient not found"


def test_create_duplicate_family_member_email(client):
    """Test that duplicate emails are rejected for the same recipient."""

    recipient_id = create_test_recipient(client)

    payload = {
        "care_recipient_id": recipient_id,
        "name": "Priya Kumar",
        "email": "priya@example.com"
    }

    first_response = client.post(
        "/api/v1/family-members",
        json=payload
    )

    assert first_response.status_code == 201

    duplicate_response = client.post(
        "/api/v1/family-members",
        json=payload
    )

    assert duplicate_response.status_code == 409

    assert duplicate_response.json()["detail"] == (
        "Unable to create family member. Email may already exist."
    )
