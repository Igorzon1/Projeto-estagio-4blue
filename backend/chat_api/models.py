from django.db import models

class Message(models.Model):
    SENDER_A = "A"
    SENDER_B = "B"
    SENDER_CHOICES = [
        (SENDER_A, "Usuário A"),
        (SENDER_B, "Usuário B"),
    ]

    sender = models.CharField(max_length=1, choices=SENDER_CHOICES)
    content = models.TextField()
    bot_response = models.TextField(blank=True) # Preenchido automaticamente
    created_at = models.DateTimeField(auto_now_add=True)
    read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        # Index composto: vital para filtrar histórico por usuário com performance
        indexes = [
            models.Index(fields=["sender", "created_at"]),
        ]

    def __str__(self):
        return f"{self.get_sender_display()}: {self.content[:30]}"

    def save(self, *args, **kwargs):
        # AUTOMATIZAÇÃO: O Bot responde aqui.
        # Isso garante que mesmo se criarmos msg pelo shell ou admin, o bot responde.
        if not self.bot_response:
            self.bot_response = self._generate_response()
        super().save(*args, **kwargs)

    def _generate_response(self):
        """Simula inteligência do bot baseada no conteúdo"""
        msg = self.content.lower()
        if "preço" in msg or "valor" in msg:
            return "Nossos planos começam a partir de R$ 99,90."
        elif "olá" in msg or "oi" in msg:
            return f"Olá! Sou o assistente do {self.get_sender_display()}. Como ajudo?"
        return "Recebemos sua mensagem. Em breve um atendente responderá."