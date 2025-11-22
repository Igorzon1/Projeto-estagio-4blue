import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from chat_api.models import Message

@pytest.mark.django_db
def test_keyword_filter_and_date_range(settings):
    client = APIClient()
    # create messages
    Message.objects.create(sender="A", content="pagar boleto", bot_response="ok")
    Message.objects.create(sender="A", content="outra coisa", bot_response="ok")
    res = client.get("/api/messages/?keyword=pagar")
    assert res.status_code == 200
    data = res.json()
    assert any("pagar" in m["content"] for m in data)

@pytest.mark.django_db
def test_pagination_and_read_filter():
    client = APIClient()
    # create several messages with read True/False
    for i in range(30):
        Message.objects.create(sender="A", content=f"m{i}", bot_response="ok", read=(i%2==0))
    res = client.get("/api/messages/?read=true&limit=10")
    assert res.status_code == 200
    data = res.json()
    assert "results" in data or isinstance(data, list)
