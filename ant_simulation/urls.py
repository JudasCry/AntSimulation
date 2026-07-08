from django.contrib import admin
from django.urls import path
from ants import views

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/start/', views.start_simulation, name='start'),
    path('api/step/', views.step_simulation, name='step'),
    path('api/state/', views.get_state, name='state'),
]
