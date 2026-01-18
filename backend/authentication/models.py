from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    # Ensure email is unique and used for authentication
    email = models.EmailField(unique=True)
    
    # Salt for PBKDF2 key derivation (publicly accessible)
    public_salt = models.CharField(max_length=255, blank=True)

    # Tell Django to use email as the unique identifier for login
    USERNAME_FIELD = 'email'
    
    # These fields are required when creating a user via createsuperuser
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email # Returning email is more standard for this setup