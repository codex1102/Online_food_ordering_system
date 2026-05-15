from rest_framework import serializers
from .models import Review
from restaurants.models import Restaurant
from restaurants.serializers import RestaurantSerializer
from django.contrib.auth.models import User

class ReviewUserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name']

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.username

class ReviewSerializer(serializers.ModelSerializer):
    user = ReviewUserSerializer(read_only=True)
    restaurant = RestaurantSerializer(read_only=True)
    restaurant_id = serializers.PrimaryKeyRelatedField(
        source='restaurant',
        queryset=Restaurant.objects.all(),
        write_only=True
    )
    
    class Meta:
        model = Review
        fields = [
            'id', 'user', 'restaurant', 'restaurant_id',
            'order', 'rating', 'comment', 'is_visible',
            'created_at'
        ]
        read_only_fields = ['created_at', 'is_visible']

    def validate(self, data):
        # Ensure order belongs to the authenticated user
        request = self.context.get('request')
        if request and request.method == 'POST':
            order = data.get('order')
            if order and order.user != request.user:
                raise serializers.ValidationError({"order": "You can only review your own orders"})
            
            # Validate rating
            rating = data.get('rating')
            if not rating or not (1 <= rating <= 5):
                raise serializers.ValidationError({"rating": "Rating must be between 1 and 5"})
            
            # Ensure comment is not empty
            comment = data.get('comment', '').strip()
            if not comment:
                data['comment'] = ' '  # Set a space if empty
                
        return data

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)