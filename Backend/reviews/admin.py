from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from .models import Review

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['id', 'user_info', 'restaurant_link', 'rating_stars', 'short_comment', 'created_at']
    list_filter = ['rating', 'created_at', 'restaurant']
    search_fields = ['user__username', 'user__email', 'restaurant__name', 'comment']
    readonly_fields = ['created_at']
    ordering = ['-created_at']
    raw_id_fields = ['user', 'restaurant']
    list_per_page = 20

    def user_info(self, obj):
        return format_html(
            '<div><strong>{}</strong><br/><small>{}</small></div>',
            obj.user.get_full_name() or obj.user.username,
            obj.user.email
        )
    user_info.short_description = 'User'
    user_info.admin_order_field = 'user__username'

    def restaurant_link(self, obj):
        return format_html(
            '<a href="/admin/restaurants/restaurant/{}/change/">{}</a>',
            obj.restaurant.id,
            obj.restaurant.name
        )
    restaurant_link.short_description = 'Restaurant'
    restaurant_link.admin_order_field = 'restaurant__name'

    def rating_stars(self, obj):
        stars = '★' * obj.rating + '☆' * (5 - obj.rating)
        return format_html(
            '<span style="color: #FFD700; letter-spacing: 2px;">{}</span>',
            stars
        )
    rating_stars.short_description = 'Rating'
    rating_stars.admin_order_field = 'rating'

    def short_comment(self, obj):
        if not obj.comment:
            return '-'
        return format_html(
            '<span title="{}">{}</span>',
            obj.comment,
            (obj.comment[:75] + '...') if len(obj.comment) > 75 else obj.comment
        )
    short_comment.short_description = 'Comment'

    fieldsets = (
        ('Review Information', {
            'fields': (
                ('user', 'restaurant'),
                'rating',
                'comment',
            )
        }),
        ('Metadata', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        })
    )

    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user', 'restaurant')
