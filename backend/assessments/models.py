from django.db import models
from django.conf import settings

class Assessment(models.Model):
    SOURCE_CHOICES=[
        ('ai_generated','AI_Generated'),
        ('manual','Manual')
    ]
    
    DIFFICULTY_CHOICES=[
        ('easy','Easy'),
        ('medium','Medium'),
        ('hard','Hard')
    ]
    
    user=models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='assessments'
    )
    
    title=models.CharField(max_length=255)
    description=models.TextField(blank=True)

    source=models.CharField(max_length=20,choices=SOURCE_CHOICES,default='manual')
    difficulty=models.CharField(max_length=10,choices=DIFFICULTY_CHOICES,default='medium')

    time_limit=models.PositiveIntegerField(null=True,blank=True,help_text='Time limit in minutes')
    passing_percentage=models.PositiveIntegerField(default=40)
    max_attempts=models.PositiveIntegerField(null=True,blank=True,help_text='Maximum allowed attempts; null means unlimited')
    is_published = models.BooleanField(default=False)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title
    
class Question(models.Model):
    QUESTION_TYPE_CHOICE=[
        ('mcq','Multiple Choice Question')
    ]
    
    assessment=models.ForeignKey(Assessment,on_delete=models.CASCADE,related_name='questions')
    question_text=models.TextField()
    question_type=models.CharField(max_length=30,choices=QUESTION_TYPE_CHOICE,default='mcq')
    options=models.JSONField()
    correct_answer=models.CharField(max_length=255)
    explanation=models.TextField(blank=True)
    marks=models.DecimalField(max_digits=6,decimal_places=2,default=1)
    order=models.PositiveIntegerField()
    created_at=models.DateTimeField(auto_now_add=True)

    class Meta:
        # Keep questions in their assigned sequence and prevent duplicate positions.
        ordering=['order']
        constraints=[
            models.UniqueConstraint(
                fields=['assessment','order'],
                name='unique_question_order_per_assessment'
            )
        ]
        
    def __str__(self):
        return self.question_text[:100]
    
    
    
# It will help us in three ways as our platform grows:

# 1. Correct question sequence: When a student starts an assessment, questions automatically appear in the intended order without manually sorting them in every API.
# 2. Data consistency: If Gemini accidentally generates two questions with the same order, the database prevents duplicate positions.
# 3. Future maintenance: When we add question reordering, editing, deleting or regenerating questions, these rules help maintain a consistent question sequence.
# Simple note for your diary:
# Meta ensures questions are automatically retrieved in the correct order and prevents duplicate question positions within an assessment, maintaining database consistency as the platform grows.

# fields=['assesment','order'], This means the combination of assesment and order must be unique, not that each field must be individually unique.


class AssessmentAttempt(models.Model):
    STATUS_CHOICE=[
        ('in_progress','In Progress'),
        ('submitted','Submitted')
    ]
    
    assessment=models.ForeignKey(Assessment,on_delete=models.CASCADE,related_name='attempts')
    user=models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='assessment_attempts'
    )
    status=models.CharField(max_length=20,choices=STATUS_CHOICE,default='in_progress')
    started_at=models.DateTimeField(auto_now_add=True)
    submitted_at=models.DateTimeField(null=True,blank=True)
    score=models.DecimalField(max_digits=8,decimal_places=2,default=0)
    total_marks=models.DecimalField(max_digits=8,decimal_places=2,default=0)
    percentage=models.DecimalField(max_digits=5,decimal_places=2,default=0)

    is_passed=models.BooleanField(default=False)

    def __str__(self):
        return f'{self.user} - {self.assessment}'


class AttemptAnswer(models.Model):
    attempt=models.ForeignKey(AssessmentAttempt,on_delete=models.CASCADE,related_name='answers')
    question=models.ForeignKey(Question,on_delete=models.CASCADE,related_name='attempt_answers')
    selected_answer=models.CharField(max_length=255)
    is_correct=models.BooleanField(default=False)
    marks_awarded=models.DecimalField(max_digits=8,decimal_places=2,default=0)
    answered_at=models.DateTimeField(auto_now=True)

    class Meta:
        # A question can have only one answer record per attempt.
        constraints=[
            models.UniqueConstraint(
                fields=['attempt','question'],
                name='unique_question_answer_per_attempt'
            )
        ]
    
    def __str__(self):
        return f'{self.attempt} - {self.question}'

# fields=['attempt', 'question'] This means the combination of attempt and question must be unique, not that each field must be individually unique.
# The pair (attempt, question) must be unique. This prevents duplicate answers while allowing students to attempt the same question again in a different attempt.
