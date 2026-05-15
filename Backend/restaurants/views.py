from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly, AllowAny
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Avg
from .models import Restaurant, MenuItem
from .serializers import RestaurantSerializer, MenuItemSerializer, RestaurantWithMenuSerializer

# Create your views here.

class RestaurantViewSet(viewsets.ModelViewSet):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantWithMenuSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'rating']:
            permission_classes = [AllowAny]
        else:
            permission_classes = [IsAuthenticated]
        return [permission() for permission in permission_classes]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=['get'])
    def rating(self, request, pk=None):
        restaurant = self.get_object()
        avg_rating = restaurant.reviews.aggregate(Avg('rating'))['rating__avg']
        rating_count = restaurant.reviews.count()
        
        return Response({
            'rating': round(avg_rating, 1) if avg_rating else 0.0,
            'rating_count': rating_count
        })

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

class MenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            permission_classes = [AllowAny]
        else:
            permission_classes = [IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
