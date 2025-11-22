from rest_framework import serializers
from .models import Message

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ["id", "sender", "content", "bot_response", "created_at"]
        read_only_fields = ["id", "bot_response", "created_at"]

    def validate_sender(self, value):
        if value not in dict(Message.SENDER_CHOICES):
            raise serializers.ValidationError("Sender inválido. Use 'A' ou 'B'.")
        return value
