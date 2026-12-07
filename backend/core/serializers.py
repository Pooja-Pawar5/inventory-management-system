

from django.db import transaction
from rest_framework import serializers
from .models import Product, Order, OrderItem, StockMovement


class ProductSerializer(serializers.ModelSerializer):

    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Product name cannot be empty."
            )
        return value

    def validate_sku(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "SKU cannot be empty."
            )
        return value

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Price must be greater than zero."
            )
        return value

    class Meta:
        model = Product
        fields = '__all__'

class OrderItemSerializer(serializers.ModelSerializer):
    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'quantity', 'price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = ['id', 'customer_name', 'status', 'total_amount', 'created_at', 'items']
        read_only_fields = ['total_amount', 'created_at']



    def validate(self, data):
            items = data.get('items', [])

            if self.instance is None and not items:
                raise serializers.ValidationError(
                    "At least one product is required."
                )

            if items:
                product_quantities = {}

                for item in items:
                    product_id = item['product'].id
                    product_quantities[product_id] = (
                        product_quantities.get(product_id, 0) + item['quantity']
                    )

                for item in items:
                    product = item['product']

                    if product_quantities[product.id] > product.quantity:
                        raise serializers.ValidationError(
                            f"Insufficient stock for {product.name}. "
                            f"Available stock: {product.quantity}"
                        )

            return data
    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = Order.objects.create(**validated_data)
        total = 0

        for item in items_data:
            product = Product.objects.select_for_update().get(id=item['product'].id)
            quantity = item['quantity']

            if quantity > product.quantity:
                raise serializers.ValidationError(
                    f"Insufficient stock for {product.name}."
                )

            price = product.price
            total += price * quantity

            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                price=price
            )

            product.quantity -= quantity
            product.save()

            StockMovement.objects.create(
                product=product,
                movement_type='OUT',
                quantity=quantity,
                note=f'Order #{order.id} created'
            )

        order.total_amount = total
        order.save()

        return order


class StockMovementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    class Meta:
        model = StockMovement
        fields = [
            'id',
            'product',
            'product_name',
            'movement_type',
            'quantity',
            'note',
            'created_at'
        ]