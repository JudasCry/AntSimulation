from rest_framework import serializers

class ColonySerializer(serializers.Serializer):
    x = serializers.IntegerField()
    y = serializers.IntegerField()
    name = serializers.CharField()
    color = serializers.CharField()
    food = serializers.IntegerField()
    water = serializers.IntegerField()
    size = serializers.IntegerField()
    population = serializers.IntegerField()
    queens = serializers.IntegerField()
    soldiers = serializers.IntegerField()
    workers = serializers.IntegerField()
    larvae = serializers.IntegerField()

class AntSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    x = serializers.IntegerField()
    y = serializers.IntegerField()
    health = serializers.IntegerField()
    role = serializers.CharField()
    worker_role = serializers.CharField()
    is_alive = serializers.BooleanField()
    color = serializers.CharField()

class ResourceSerializer(serializers.Serializer):
    x = serializers.IntegerField()
    y = serializers.IntegerField()
    type = serializers.CharField()
    amount = serializers.IntegerField()

class StateSerializer(serializers.Serializer):
    colonies = ColonySerializer(many=True)
    ants = AntSerializer(many=True)
    resources = ResourceSerializer(many=True)
    step = serializers.IntegerField()