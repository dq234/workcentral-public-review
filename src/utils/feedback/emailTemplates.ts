export interface EmailTemplateData {
  recipientName?: string;
  recipientEmail: string;
  serviceType: string;
  location?: string;
  rating: number;
  feedbackText?: string;
  companyName?: string;
}

export const emailTemplates = {
  // Thank you email for all feedback
  thankYou: (data: EmailTemplateData) => ({
    subject: `Thank you for your feedback, ${data.recipientName || 'valued customer'}!`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; }
            .footer { background: #1f2937; color: #9ca3af; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .stars { color: #fbbf24; font-size: 24px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Thank You for Your Feedback!</h1>
            </div>
            <div class="content">
              <p>Hi ${data.recipientName || 'there'},</p>
              
              <p>Thank you for taking the time to share your experience with WorkCentral's <strong>${data.serviceType.replace('_', ' ')}</strong> service${data.location ? ` at ${data.location}` : ''}.</p>
              
              <div class="stars">${'★'.repeat(data.rating)}${'☆'.repeat(5 - data.rating)}</div>
              
              <p>Your feedback helps us continuously improve our services and create better experiences for our entire business community.</p>
              
              ${data.rating >= 4 ? `
                <p><strong>We're thrilled you had a great experience!</strong> Would you consider sharing your success story with others?</p>
                <a href="${window.location.origin}/testimonials" class="button">Share Your Success Story</a>
              ` : ''}
              
              ${data.rating <= 2 ? `
                <p><strong>We're sorry we didn't meet your expectations.</strong> Our team will review your feedback and reach out within 24 hours to make things right.</p>
              ` : ''}
              
              <p>If you have any immediate concerns, please don't hesitate to contact us directly.</p>
              
              <p>Best regards,<br>The WorkCentral Team</p>
            </div>
            <div class="footer">
              <p>WorkCentral Business Solutions</p>
              <p>Building Success Together 🚀</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
      Hi ${data.recipientName || 'there'},
      
      Thank you for taking the time to share your experience with WorkCentral's ${data.serviceType.replace('_', ' ')} service.
      
      Your ${data.rating}-star feedback helps us continuously improve our services.
      
      ${data.rating >= 4 ? "We're thrilled you had a great experience! Consider sharing your success story with others." : ''}
      ${data.rating <= 2 ? "We're sorry we didn't meet your expectations. Our team will review your feedback and reach out within 24 hours." : ''}
      
      Best regards,
      The WorkCentral Team
    `
  }),

  // Service recovery email for low ratings
  serviceRecovery: (data: EmailTemplateData) => ({
    subject: `We Want to Make This Right - ${data.companyName || 'WorkCentral'}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; }
            .footer { background: #1f2937; color: #9ca3af; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 24px; background: #ef4444; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .urgent-box { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>We're Sorry</h1>
            </div>
            <div class="content">
              <p>Dear ${data.recipientName || 'valued customer'},</p>
              
              <div class="urgent-box">
                <p><strong>We noticed you gave us ${data.rating} stars.</strong> This is not the experience we strive to deliver.</p>
              </div>
              
              <p>Your feedback regarding our <strong>${data.serviceType.replace('_', ' ')}</strong> service is extremely important to us.</p>
              
              ${data.feedbackText ? `
                <p>You mentioned:</p>
                <blockquote style="border-left: 3px solid #e5e7eb; padding-left: 15px; margin: 20px 0; color: #6b7280;">
                  "${data.feedbackText}"
                </blockquote>
              ` : ''}
              
              <p><strong>Here's what we're doing:</strong></p>
              <ul>
                <li>Our team is reviewing your feedback right now</li>
                <li>A supervisor will contact you within 24 hours</li>
                <li>We're implementing immediate improvements based on your input</li>
              </ul>
              
              <p>We value your business and would like the opportunity to make this right.</p>
              
              <a href="mailto:support@workcentral.com?subject=Feedback Follow-up" class="button">Contact Us Directly</a>
              
              <p>Thank you for giving us the chance to improve.</p>
              
              <p>Sincerely,<br>The WorkCentral Leadership Team</p>
            </div>
            <div class="footer">
              <p>WorkCentral Business Solutions</p>
              <p>Your success is our priority</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
      Dear ${data.recipientName || 'valued customer'},
      
      We noticed you gave us ${data.rating} stars. This is not the experience we strive to deliver.
      
      Your feedback is extremely important to us and we want to make this right.
      
      Our team is reviewing your feedback and a supervisor will contact you within 24 hours.
      
      Thank you for giving us the chance to improve.
      
      Sincerely,
      The WorkCentral Leadership Team
    `
  }),

  // Testimonial request for high ratings
  testimonialRequest: (data: EmailTemplateData) => ({
    subject: `We'd Love to Feature Your Success Story! 🌟`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; }
            .footer { background: #1f2937; color: #9ca3af; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .success-box { background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; }
            .stars { color: #fbbf24; font-size: 32px; text-align: center; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Thank You for Being Amazing! 🎉</h1>
            </div>
            <div class="content">
              <p>Hi ${data.recipientName || 'there'},</p>
              
              <div class="stars">${'★'.repeat(data.rating)}</div>
              
              <div class="success-box">
                <p><strong>WOW! Thank you for the ${data.rating}-star rating!</strong></p>
                <p>We're absolutely thrilled you had such a positive experience with our ${data.serviceType.replace('_', ' ')} service.</p>
              </div>
              
              <p>Your success story could inspire other entrepreneurs and business owners in our community!</p>
              
              <p><strong>Would you be willing to:</strong></p>
              <ul>
                <li>Share your testimonial on our website?</li>
                <li>Tell us how WorkCentral helped your business grow?</li>
                <li>Join our success stories showcase?</li>
              </ul>
              
              <p><strong>As a thank you, we'd love to offer you:</strong></p>
              <ul>
                <li>Featured spotlight in our community newsletter</li>
                <li>20% discount on your next booking</li>
                <li>Complimentary professional headshot session</li>
              </ul>
              
              <a href="${window.location.origin}/testimonials/submit" class="button">Share My Success Story</a>
              
              <p>Thank you for being part of our community and helping us grow!</p>
              
              <p>Best regards,<br>The WorkCentral Team</p>
            </div>
            <div class="footer">
              <p>WorkCentral Business Solutions</p>
              <p>Celebrating Success Together 🚀</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
      Hi ${data.recipientName || 'there'},
      
      Thank you for the ${data.rating}-star rating!
      
      We're absolutely thrilled you had such a positive experience.
      
      Your success story could inspire other entrepreneurs in our community!
      
      Would you be willing to share your testimonial? As a thank you, we'll offer:
      - Featured spotlight in our newsletter
      - 20% discount on your next booking
      - Complimentary professional headshot session
      
      Visit: ${window.location.origin}/testimonials/submit
      
      Best regards,
      The WorkCentral Team
    `
  }),

  // Referral incentive for promoters
  referralIncentive: (data: EmailTemplateData) => ({
    subject: `Share WorkCentral & Earn Rewards! 🎁`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; }
            .footer { background: #1f2937; color: #9ca3af; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 24px; background: #8b5cf6; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .reward-box { background: #faf5ff; border: 2px solid #8b5cf6; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Love WorkCentral? Share the Love! 💜</h1>
            </div>
            <div class="content">
              <p>Hi ${data.recipientName || 'there'},</p>
              
              <p>Based on your amazing ${data.rating}-star feedback, we have something special for you!</p>
              
              <div class="reward-box">
                <h2 style="color: #8b5cf6; margin-top: 0;">Referral Rewards Program</h2>
                <p><strong>Give $50, Get $50</strong></p>
                <p>For every business you refer that signs up:</p>
                <ul style="list-style: none; padding: 0;">
                  <li>✨ They get $50 credit</li>
                  <li>✨ You get $50 credit</li>
                  <li>✨ Unlimited referrals!</li>
                </ul>
              </div>
              
              <p><strong>Your unique referral link:</strong></p>
              <p style="background: #fff; padding: 10px; border-radius: 4px; word-break: break-all;">
                ${window.location.origin}/referral/${data.recipientEmail.split('@')[0]}
              </p>
              
              <p>Share with fellow entrepreneurs who could benefit from our services!</p>
              
              <a href="${window.location.origin}/referrals" class="button">View My Referral Dashboard</a>
              
              <p>Thank you for being an amazing advocate for WorkCentral!</p>
              
              <p>Best regards,<br>The WorkCentral Team</p>
            </div>
            <div class="footer">
              <p>WorkCentral Business Solutions</p>
              <p>Growing Together 🌱</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
      Hi ${data.recipientName || 'there'},
      
      Based on your amazing feedback, we have something special for you!
      
      REFERRAL REWARDS PROGRAM
      Give $50, Get $50
      
      For every business you refer:
      - They get $50 credit
      - You get $50 credit
      - Unlimited referrals!
      
      Your unique referral link:
      ${window.location.origin}/referral/${data.recipientEmail.split('@')[0]}
      
      Share with fellow entrepreneurs!
      
      Best regards,
      The WorkCentral Team
    `
  })
};
