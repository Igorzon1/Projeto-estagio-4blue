from rest_framework import mixins, viewsets, status
from rest_framework.response import Response
from .models import Message
from .serializers import MessageSerializer

class MessageViewSet(mixins.ListModelMixin,
                     mixins.CreateModelMixin,
                     viewsets.GenericViewSet):
    """
    Expor apenas:
      GET /api/messages/?sender=A  -> listar (filtrado opcionalmente por sender)
      POST /api/messages/          -> criar (gera bot_response)
    """
    queryset = Message.objects.all().order_by("created_at")
    serializer_class = MessageSerializer
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        qs = super().get_queryset()
        sender = self.request.query_params.get("sender")
        if sender in (Message.SENDER_A, Message.SENDER_B):
            qs = qs.filter(sender=sender)
        return qs

    def perform_create(self, serializer):
        sender = serializer.validated_data.get("sender")
        content = serializer.validated_data.get("content", "")
        # Lógica de resposta mockada mais responsiva
        if sender == Message.SENDER_A:
            resp = f"Olá Usuário A — recebemos: {content[:150]}"
        else:
            resp = f"Olá Usuário B — registramos sua mensagem: {content[:150]}"
        serializer.save(bot_response=resp)
