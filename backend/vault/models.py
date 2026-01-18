from django.db import models
from django.conf import settings

class WorkSession(models.Model):
    # Link the session to our custom User
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sessions')
    
    # Metadata (Not encrypted, but non-sensitive)
    activity_type = models.CharField(max_length=100, default="General Work")
    
    # Encrypted data - the server cannot read these
    encrypted_title = models.TextField()
    encrypted_notes = models.TextField(blank=True, null=True)
    encrypted_steps = models.TextField(blank=True, null=True)
    
    # Timing metadata
    # The frontend provides the start_time when the session actually began
    start_time = models.DateTimeField(null=True, blank=True)
    # end_time is when the record is created in the vault
    end_time = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    
    # Duration in seconds (calculated on the frontend)
    duration = models.IntegerField(default=0)
    
    # Status of the session
    is_active = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False)

    def __str__(self):
        return f"Session {self.id} for {self.user.email}"