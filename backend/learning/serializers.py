from rest_framework import serializers
from .models import Course,Subject,Topic,Note

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model=Course
        fields='__all__'
        read_only_fields=['id','user','created_at','updated_at']
        
class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model=Subject
        fields='__all__'
        read_only_fields=['id','user','created_at','updated_at']
    
    def validate_course(self, value):                               #Validate course ownership whenever a subject is created or updated. This is better than checking only inside the creation view because the serializer handles both operations.
        if value and value.user != self.context['request'].user:
            raise serializers.ValidationError(
                'You cannot assign a course that belongs to another user.'
            )

        return value

# Your subject_detail view already ensures users can access only their own subjects.
# But during PUT or PATCH, the user could potentially assign a course belonging to another user.
# We'll prevent that.
# ohk insted of only do validate in the This is better than checking only inside the creation view because the serializer handles both operations.

class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model=Topic
        fields='__all__'
        read_only_fields=['id','created_at','updated_at']

    def validate_subject(self, value):
        if value.user != self.context['request'].user:
            raise serializers.ValidationError(
                'You cannot assign a topic to another user\'s subject.'
            )

        return value

# A Topic belongs to a Subject, and that Subject belongs to a user.
# We must ensure a user cannot move a topic under another user's subject during creation or updating.

class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model=Note
        fields='__all__'
        read_only_fields=['id','user','created_at','updated_at']
    
    
    def validate(self, data):
        user=self.context['request'].user
        course=data.get('course')
        subject=data.get('subject')
        topic=data.get('topic')

        if course and course.user != user:
            raise serializers.ValidationError({
                'course': 'You cannot select another user\'s course.'
            })
        
        if subject and subject.user != user:
            raise serializers.ValidationError({
                'subject': 'You cannot select another user\'s subject.'
            })

        if topic and topic.subject.user != user:
            raise serializers.ValidationError({
                'topic': 'You cannot select another user\'s topic.'
            })

        return data

# Ensure users can associate notes only with their own learning content, 
# without enforcing unnecessary relationships between Course, Subject and Topic.

# It checks two things:
# 1. topic – Checks whether the user selected a topic. If no topic was selected (None), the condition stops here.
# 2. topic.subject.user != user – If a topic was selected, it follows the relationship:
#    Topic → Subject → User
#    It checks whether the selected topic's subject belongs to the currently logged-in user.