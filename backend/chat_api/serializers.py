from rest_framework import serializers
from .models import Message, Tag

class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["id", "name"]

class MessageSerializer(serializers.ModelSerializer):
    tags = TagSerializer(many=True, read_only=True)
    # allow writing tags by names (optional)
    tag_names = serializers.ListField(
        child=serializers.CharField(), write_only=True, required=False
    )

    class Meta:
        model = Message
        fields = ["id", "sender", "content", "bot_response", "created_at", "read", "tags", "tag_names"]
        read_only_fields = ["id", "bot_response", "created_at"]

    def create(self, validated_data):
        tag_names = validated_data.pop("tag_names", [])
        message = super().create(validated_data)
        if tag_names:
            for name in tag_names:
                tag, _ = Tag.objects.get_or_create(name=name.strip())
                message.tags.add(tag)
        return message
