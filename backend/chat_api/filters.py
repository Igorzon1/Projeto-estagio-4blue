import django_filters
from django.db.models import Q
from .models import Message

class MessageFilter(django_filters.FilterSet):
    # Permite filtrar por intervalo de datas (Muito útil em sistemas reais)
    created_after = django_filters.IsoDateTimeFilter(field_name="created_at", lookup_expr="gte")
    created_before = django_filters.IsoDateTimeFilter(field_name="created_at", lookup_expr="lte")
    
    # Busca textual inteligente (Conteúdo OU Resposta)
    keyword = django_filters.CharFilter(method="filter_keyword")

    class Meta:
        model = Message
        fields = ["sender", "read"] # Filtros exatos diretos

    def filter_keyword(self, queryset, name, value):
        if not value:
            return queryset
        # Busca case-insensitive no content OU na resposta do bot
        return queryset.filter(
            Q(content__icontains=value) | Q(bot_response__icontains=value)
        )