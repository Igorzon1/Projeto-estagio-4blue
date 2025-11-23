from rest_framework import serializers
from .models import Message

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ["id", "sender", "content", "bot_response", "created_at", "read"]
        # BLINDAGEM: O front não pode ditar a resposta do bot nem a data
        read_only_fields = ["id", "bot_response", "created_at", "read"]