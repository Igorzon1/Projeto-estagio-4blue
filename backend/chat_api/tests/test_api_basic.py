from django.test import TestCase
from rest_framework.test import APIClient
from ..models import Message

class MessageAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        Message.objects.create(sender="A", content="Msg A1", bot_response="resp A1")
        Message.objects.create(sender="B", content="Msg B1", bot_response="resp B1")

    def test_list_filter_by_sender(self):
        res = self.client.get("/api/messages/?sender=A")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(all(m["sender"] == "A" for m in data))

    def test_create_generates_bot_response(self):
        payload = {"sender": "A", "content": "Teste criação"}
        res = self.client.post("/api/messages/", payload, format="json")
        self.assertEqual(res.status_code, 201)
        created = res.json()
        self.assertIn("bot_response", created)
        self.assertTrue(created["bot_response"].startswith("Olá Usuário A"))
