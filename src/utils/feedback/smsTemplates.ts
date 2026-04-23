export interface SMSTemplateData {
  recipientName?: string;
  recipientPhone: string;
  serviceType: string;
  location?: string;
  rating?: number;
  feedbackUrl?: string;
}

export const smsTemplates = {
  // Immediate thank you after feedback submission
  thankYou: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Hi ${data.recipientName || 'there'}! Thanks for your feedback about WorkCentral. We appreciate you! 🙏`
  }),

  // Low rating alert to staff
  lowRatingAlert: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `⚠️ URGENT: ${data.rating}-star feedback received for ${data.serviceType} at ${data.location}. Action required within 24hrs.`
  }),

  // Follow-up request
  feedbackRequest: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Hi ${data.recipientName || 'there'}! Thanks for visiting WorkCentral ${data.location ? `at ${data.location}` : ''}. Mind sharing your experience? ${data.feedbackUrl || ''}`
  }),

  // Service recovery
  serviceRecovery: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Hi ${data.recipientName}, we're sorry about your recent experience at WorkCentral. Our team will contact you within 24hrs to make it right. Thank you for your patience.`
  }),

  // Testimonial request
  testimonialRequest: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Hi ${data.recipientName}! 🌟 Loved your ${data.rating}-star feedback! Would you share your success story? Get 20% off your next booking: ${window.location.origin}/testimonials`
  }),

  // Booking confirmation with feedback link
  bookingConfirmation: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Your WorkCentral booking is confirmed! ${data.location ? `Location: ${data.location}` : ''} We'd love your feedback after your visit: ${data.feedbackUrl || ''}`
  }),

  // Post-service follow-up
  postServiceFollowUp: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Hi ${data.recipientName}! Hope you enjoyed your ${data.serviceType.replace('_', ' ')} experience at WorkCentral. Quick 2-min feedback? ${data.feedbackUrl || ''}`
  }),

  // Retention check for members
  retentionCheck: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Hi ${data.recipientName}! How's your WorkCentral experience been? We'd love to hear how we can serve you better: ${data.feedbackUrl || ''}`
  }),

  // Win-back for detractors
  winBack: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Hi ${data.recipientName}, we'd love another chance to serve you! Special offer just for you - get 30% off your next visit. Reply YES to claim.`
  }),

  // Referral incentive
  referralIncentive: (data: SMSTemplateData) => ({
    to: data.recipientPhone,
    body: `Hi ${data.recipientName}! Love WorkCentral? Refer friends & get $50 credit per referral. Your link: ${window.location.origin}/referral/${data.recipientPhone.slice(-4)}`
  })
};
