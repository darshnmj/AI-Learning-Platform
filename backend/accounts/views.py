
from rest_framework.response import Response
from .serializers import UserProfileSerializer,UserRegistrationSerializer
from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated,AllowAny
from .models import UserProfile


@api_view(['GET','PUT','PATCH'])
@permission_classes([IsAuthenticated])
def user_profile_view(request):
    profile,created=UserProfile.objects.get_or_create(user=request.user)

    if request.method=='GET':
        serializer=UserProfileSerializer(profile)
        return Response(serializer.data,status=200)

    serializer=UserProfileSerializer(
        profile,
        data=request.data,
        partial=(request.method == 'PATCH'),
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data,status=200)
    
    return Response(serializer.errors,status=400)
    

@api_view(['POST'])
@permission_classes([AllowAny])
def user_registration_view(request):
    serializer=UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data,status=201)
    
    return Response(serializer.errors,status=400)
