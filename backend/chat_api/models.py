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
    bot_response = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.get_sender_display()}: {self.content[:30]}"
