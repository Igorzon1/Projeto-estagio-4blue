import csv
from django.http import HttpResponse
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend

from .models import Message
from .serializers import MessageSerializer
from .filters import MessageFilter

class MessageViewSet(mixins.ListModelMixin,
                     mixins.CreateModelMixin,
                     viewsets.GenericViewSet):
    """
    API para listar e criar mensagens.
    Suporta filtros avançados (data, busca textual) e exportação CSV.
    """
    queryset = Message.objects.all() # O ordering já está no Meta do Model
    serializer_class = MessageSerializer
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = MessageFilter
    ordering_fields = ["created_at"]
    
    # Observe: Não precisamos mais de perform_create! O Model cuida disso.

    @action(detail=False, methods=["get"], url_path="export_csv")
    def export_csv(self, request):
        """
        Gera um relatório CSV das mensagens filtradas.
        """
        # Aplica os mesmos filtros da listagem visual
        qs = self.filter_queryset(self.get_queryset())
        
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="historico_mensagens.csv"'

        writer = csv.writer(response)
        writer.writerow(["ID", "Remetente", "Mensagem", "Resposta Bot", "Data Envio", "Lido"])

        for msg in qs:
            writer.writerow([
                msg.id, 
                msg.get_sender_display(), 
                msg.content, 
                msg.bot_response, 
                msg.created_at.strftime("%d/%m/%Y %H:%M"), 
                "Sim" if msg.read else "Não"
            ])
            
        return response