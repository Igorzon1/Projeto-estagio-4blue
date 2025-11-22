import django_filters
from django.db.models import Q
from .models import Message

class MessageFilter(django_filters.FilterSet):
    created_after = django_filters.IsoDateTimeFilter(field_name="created_at", lookup_expr="gte")
    created_before = django_filters.IsoDateTimeFilter(field_name="created_at", lookup_expr="lte")
    keyword = django_filters.CharFilter(method="filter_keyword")
    read = django_filters.BooleanFilter(field_name="read")
    tags = django_filters.CharFilter(method="filter_tags")

    class Meta:
        model = Message
        fields = [
            "sender",
            "read",
            # created_after/created_before/keyword/tags handled above
        ]

    def filter_keyword(self, queryset, name, value):
        if not value:
            return queryset
        # Search in content and bot_response for keyword
        return queryset.filter(
            Q(content__icontains=value) | Q(bot_response__icontains=value)
        )

    def filter_tags(self, queryset, name, value):
        if not value:
            return queryset
        names = [t.strip() for t in value.split(",") if t.strip()]
        return queryset.filter(tags__name__in=names).distinct()
