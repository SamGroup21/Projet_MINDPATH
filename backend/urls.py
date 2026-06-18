from django.contrib import admin
from django.urls import path, include
from rest_framework.authtoken.views import obtain_auth_token

urlpatterns = [
    path('admin/', admin.site.urls),
    # REST Framework Browsable API Login/Logout
    path('api-auth/', include('rest_framework.urls', namespace='rest_framework')),
    # Endpoint to get Auth Token by passing username and password in POST request
    path('api/auth/token/', obtain_auth_token, name='api-token-auth'),
    # Chat app API endpoints
    path('api/', include('chat.urls')),
]
