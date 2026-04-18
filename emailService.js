import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransporter({
  service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export const sendPasswordResetEmail = async (email, resetUrl) => {
  const mailOptions = {
    from: `"PlanMate" <${process.env.EMAIL_USERNAME}>`,
    to: email,
    subject: 'PlanMate - Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #4F46E5; margin: 0;">PlanMate</h2>
          <p style="color: #6B7280; margin: 5px 0;">Event Planning Platform</p>
        </div>
        
        <h3 style="color: #1F2937; margin-bottom: 20px;">Password Reset Request</h3>
        
        <p style="color: #4B5563; line-height: 1.6; margin-bottom: 25px;">
          You requested a password reset for your PlanMate account. Click the button below to create a new password:
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #4F46E5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 16px;">
            Reset Your Password
          </a>
        </div>
        
        <p style="color: #6B7280; font-size: 14px; margin-bottom: 10px;">
          This link will expire in 1 hour for security reasons.
        </p>
        
        <p style="color: #6B7280; font-size: 14px; margin-bottom: 5px;">
          If you didn't request this, please ignore this email and your password will remain unchanged.
        </p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; text-align: center;">
          <p style="color: #9CA3AF; font-size: 12px;">
            © 2025 PlanMate. All rights reserved.<br>
            Matara, Sri Lanka
          </p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

export const sendPasswordResetSuccessEmail = async (email) => {
  const mailOptions = {
    from: `"PlanMate" <${process.env.EMAIL_USERNAME}>`,
    to: email,
    subject: 'PlanMate - Password Reset Successful',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #4F46E5; margin: 0;">PlanMate</h2>
          <p style="color: #6B7280; margin: 5px 0;">Event Planning Platform</p>
        </div>
        
        <div style="text-align: center; margin-bottom: 25px;">
          <div style="background-color: #D1FAE5; color: #065F46; padding: 15px; border-radius: 8px; display: inline-block;">
            <span style="font-size: 24px; margin-right: 10px;">✓</span>
            <strong>Password Reset Successful</strong>
          </div>
        </div>
        
        <p style="color: #4B5563; line-height: 1.6; margin-bottom: 20px;">
          Your PlanMate account password has been successfully reset.
        </p>
        
        <div style="background-color: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="color: #374151; margin: 0; font-size: 14px;">
            <strong>Security Tip:</strong> If you didn't make this change, please contact our support team immediately.
          </p>
        </div>
        
        <p style="color: #4B5563; line-height: 1.6;">
          You can now login to your account using your new password.
        </p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; text-align: center;">
          <p style="color: #9CA3AF; font-size: 12px;">
            © 2025 PlanMate. All rights reserved.<br>
            Matara, Sri Lanka
          </p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

export const sendContactConfirmation = async (name, email) => {
  const mailOptions = {
    from: `"PlanMate" <${process.env.EMAIL_USERNAME}>`,
    to: email,
    subject: 'Thank you for contacting PlanMate',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #4F46E5; margin: 0;">PlanMate</h2>
          <p style="color: #6B7280; margin: 5px 0;">Event Planning Platform</p>
        </div>
        
        <h3 style="color: #1F2937; margin-bottom: 20px;">Thank you for contacting us!</h3>
        
        <p style="color: #4B5563; line-height: 1.6; margin-bottom: 15px;">
          Dear <strong>${name}</strong>,
        </p>
        
        <p style="color: #4B5563; line-height: 1.6; margin-bottom: 20px;">
          We have received your message and our team will get back to you within 24 hours.
        </p>
        
        <p style="color: #4B5563; line-height: 1.6;">
          Best regards,<br>
          <strong>The PlanMate Team</strong>
        </p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; text-align: center;">
          <p style="color: #9CA3AF; font-size: 12px;">
            © 2025 PlanMate. All rights reserved.<br>
            Matara, Sri Lanka
          </p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};