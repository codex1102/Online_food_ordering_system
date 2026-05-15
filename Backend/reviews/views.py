from django.shortcuts import render, get_object_or_404
from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Avg, Count
from .models import Review
from .serializers import ReviewSerializer
from restaurants.models import Restaurant
from orders.models import Order

class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = Review.objects.select_related('user', 'restaurant', 'order').order_by('-created_at')
        restaurant_id = self.request.query_params.get('restaurant')
        order_id = self.request.query_params.get('order')
        
        if restaurant_id:
            queryset = queryset.filter(restaurant_id=restaurant_id)
        if order_id:
            queryset = queryset.filter(order_id=order_id)
            
        return queryset

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def create(self, request, *args, **kwargs):
        try:
            # Check if required fields are provided
            restaurant_id = request.data.get('restaurant_id')
            order_id = request.data.get('order')
            rating = request.data.get('rating')
            
            if not restaurant_id or not order_id or not rating:
                return Response(
                    {'error': 'Restaurant ID, order ID, and rating are required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Get the order and verify it belongs to the user
            try:
                order = Order.objects.get(id=order_id, user=request.user)
                if order.status.lower() != 'delivered':
                    return Response(
                        {'error': 'You can only review delivered orders'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            except Order.DoesNotExist:
                return Response(
                    {'error': 'Order not found or you do not have permission to review this order'},
                    status=status.HTTP_404_NOT_FOUND
                )
                
            # Check if user has already reviewed this order
            if Review.objects.filter(user=request.user, order_id=order_id).exists():
                return Response(
                    {'error': 'You have already reviewed this order'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Create the review
            review_data = {
                'user': request.user,
                'restaurant_id': restaurant_id,
                'order': order,
                'rating': rating,
                'comment': request.data.get('comment', '').strip() or ' '
            }
            
            review = Review.objects.create(**review_data)
            
            # Update restaurant rating
            restaurant = get_object_or_404(Restaurant, id=restaurant_id)
            avg_rating = Review.objects.filter(restaurant=restaurant).aggregate(Avg('rating'))['rating__avg']
            restaurant.rating = round(avg_rating, 1) if avg_rating else 0
            restaurant.save()
            
            serializer = self.get_serializer(review)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=False, methods=['get'], url_path='restaurant/(?P<restaurant_id>[^/.]+)')
    def restaurant_reviews(self, request, restaurant_id=None):
        reviews = self.get_queryset().filter(restaurant_id=restaurant_id)
        page = self.paginate_queryset(reviews)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
            
        serializer = self.get_serializer(reviews, many=True)
        return Response(serializer.data)
