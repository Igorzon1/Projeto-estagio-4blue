from rest_framework import mixins, viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter
from django.http import HttpResponse
import csv

from .models import Message
from .serializers import MessageSerializer
from .filters import MessageFilter

class MessageViewSet(mixins.ListModelMixin,
                     mixins.CreateModelMixin,
                     viewsets.GenericViewSet):
    """
    List and create messages. Supports filtering, ordering and CSV export.
    """
    queryset = Message.objects.all().order_by("-created_at")
    serializer_class = MessageSerializer
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = MessageFilter
    ordering_fields = ["created_at", "sender"]
    http_method_names = ["get", "post", "head", "options"]

    def perform_create(self, serializer):
        sender = serializer.validated_data.get("sender")
        content = serializer.validated_data.get("content", "")
        # Response logic (customize as you want)
        if sender == Message.SENDER_A:
            resp = f"Olá Usuário A — recebemos: {content[:150]}"
        else:
            resp = f"Olá Usuário B — registramos sua mensagem: {content[:150]}"
        serializer.save(bot_response=resp)

    @action(detail=False, methods=["get"], url_path="export_csv")
    def export_csv(self, request):
        # apply filters
        qs = self.filter_queryset(self.get_queryset())
        # create CSV
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="messages.csv"'

        writer = csv.writer(response)
        writer.writerow(["id", "sender", "content", "bot_response", "created_at", "read", "tags"])
        for msg in qs:
            tags = ", ".join([t.name for t in msg.tags.all()])
            writer.writerow([msg.id, msg.sender, msg.content, msg.bot_response, msg.created_at.isoformat(), msg.read, tags])
        return response
