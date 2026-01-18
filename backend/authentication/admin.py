from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

class CustomUserAdmin(UserAdmin):
    # Add the new field to the list view
    list_display = ('email', 'username', 'public_salt', 'is_staff')
    
    # Add the field to the user edit page
    # We place the new field in a new "Encryption Security" section
    fieldsets = UserAdmin.fieldsets + (
        ('Encryption Security', {'fields': ('public_salt',)}),
    )
    
    # Add the field when creating a new user from the admin panel
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Encryption Security', {'fields': ('public_salt',)}),
    )

# Register the model with the new settings
admin.site.register(User, CustomUserAdmin)
