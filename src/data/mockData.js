export const mockMeetings = [
  {
    id: 1,
    title: 'Product Feedback Meeting',
    date: 'Oct 5, 12:30 PM',
    status: 'Processing',
    summary: {
      keyTakeaways: [
        'UI improvements are needed for the dashboard',
        'Users requesting better filtering options',
        'Mobile responsiveness needs attention',
      ],
      actionItems: [
        'Create wireframes for new dashboard layout',
        'Implement advanced filtering by end of sprint',
        'Test mobile views on multiple devices',
      ],
      participants: ['Sarah', 'John', 'Mike'],
    },
    transcript: [
      '[00:00:15] Sarah: Welcome everyone to today\'s product feedback session.',
      '[00:01:10] John: We should improve UI next sprint. The current dashboard needs work.',
      '[00:02:05] Mike: I agree. Users have been asking for better filters.',
      '[00:03:20] Sarah: Let\'s make that a priority. I\'ll create the wireframes.',
      '[00:04:15] John: Sounds good. We should also focus on mobile responsiveness.',
    ],
  },
  {
    id: 2,
    title: 'Acmehealth Pharma',
    date: 'Oct 5, 1:30 PM',
    status: 'Completed',
    summary: {
      keyTakeaways: [
        'Q4 goals are on track',
        'New partnership opportunities discussed',
        'Budget allocation for next quarter approved',
      ],
      actionItems: [
        'Follow up with potential partners by next week',
        'Finalize Q4 budget report',
        'Schedule follow-up meeting for November',
      ],
      participants: ['Priya', 'David', 'Lisa'],
    },
    transcript: [
      '[00:00:10] Priya: Let\'s review our Q4 progress.',
      '[00:01:25] David: We\'re on track with all major milestones.',
      '[00:02:40] Lisa: I\'d like to discuss the partnership opportunities.',
      '[00:03:55] Priya: Great. Let\'s finalize the plan by tomorrow.',
      '[00:05:10] David: I\'ll send out the updated budget report.',
    ],
  },
  {
    id: 3,
    title: 'Quarterly Review',
    date: 'Oct 4, 3:00 PM',
    status: 'Completed',
    summary: {
      keyTakeaways: [
        'Revenue targets exceeded by 15%',
        'Customer satisfaction scores improved',
        'Team expansion planned for Q1 next year',
      ],
      actionItems: [
        'Prepare Q1 hiring plan',
        'Update quarterly reports for stakeholders',
        'Schedule team celebration event',
      ],
      participants: ['Alex', 'Maria', 'Chris', 'Jenny'],
    },
    transcript: [
      '[00:00:20] Alex: Welcome to our quarterly review.',
      '[00:01:35] Maria: I\'m pleased to report we exceeded revenue targets.',
      '[00:02:50] Chris: Customer satisfaction has also improved significantly.',
      '[00:04:05] Jenny: Should we start planning team expansion?',
      '[00:05:20] Alex: Yes, let\'s prepare the Q1 hiring plan.',
    ],
  },
];

export const mockUploads = [
  {
    id: 1,
    filename: 'product_feedback.mp3',
    date: 'Oct 5, 12:30 PM',
    status: 'Processing',
    meetingId: 1,
  },
  {
    id: 2,
    filename: 'acmehealth_pharma.mp4',
    date: 'Oct 5, 1:30 PM',
    status: 'Completed',
    meetingId: 2,
  },
  {
    id: 3,
    filename: 'quarterly_review.mp3',
    date: 'Oct 4, 3:00 PM',
    status: 'Completed',
    meetingId: 3,
  },
];
