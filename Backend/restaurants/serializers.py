from rest_framework import serializers
from django.db.models import Avg
from .models import Restaurant, MenuItem

class RestaurantSerializer(serializers.ModelSerializer):
    rating = serializers.SerializerMethodField()
    rating_count = serializers.SerializerMethodField()

    class Meta:
        model = Restaurant
        fields = [
            'id', 'name', 'description', 'address', 'phone', 'image',
            'cuisine_type', 'rating', 'delivery_time', 'price_range',
            'is_open', 'created_at', 'rating_count'
        ]

    def get_rating(self, obj):
        avg_rating = obj.reviews.aggregate(Avg('rating'))['rating__avg']
        return round(avg_rating, 1) if avg_rating else 0.0

    def get_rating_count(self, obj):
        return obj.reviews.count()

class MenuItemSerializer(serializers.ModelSerializer):
    restaurant = RestaurantSerializer(read_only=True)
    restaurant_id = serializers.PrimaryKeyRelatedField(
        source='restaurant',
        queryset=Restaurant.objects.all(),
        write_only=True
    )

    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'image', 'available', 'restaurant', 'restaurant_id']

class RestaurantWithMenuSerializer(RestaurantSerializer):
    menu_items = MenuItemSerializer(many=True, read_only=True)

    class Meta:
        model = Restaurant
        fields = [
            'id', 'name', 'description', 'address', 'phone', 'image',
            'cuisine_type', 'rating', 'delivery_time', 'price_range',
            'is_open', 'created_at', 'rating_count', 'menu_items'
        ] 