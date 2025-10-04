const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  // For development and production, use Gmail or other email service
  return nodemailer.createTransporter({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send password email to new user
const sendPasswordEmail = async (email, firstName, password) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@expenxio.com',
      to: email,
      subject: 'Welcome to EXPENXIO - Your Account Details',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .password-box { background: #fff; border: 2px dashed #667eea; padding: 20px; margin: 20px 0; text-align: center; border-radius: 8px; }
            .password { font-size: 24px; font-weight: bold; color: #667eea; letter-spacing: 2px; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to EXPENXIO!</h1>
              <p>Your expense management account has been created</p>
            </div>
            
            <div class="content">
              <h2>Hello ${firstName},</h2>
              
              <p>Your administrator has created an EXPENXIO account for you. Below are your login credentials:</p>
              
              <p><strong>Email:</strong> ${email}</p>
              
              <div class="password-box">
                <p><strong>Temporary Password:</strong></p>
                <div class="password">${password}</div>
              </div>
              
              <div class="warning">
                <strong>⚠️ Important Security Notice:</strong><br>
                This is a temporary password. You will be required to change it when you first log in.
                Please keep this password secure and don't share it with anyone.
              </div>
              
              <h3>Next Steps:</h3>
              <ol>
                <li>Visit the EXPENXIO login page</li>
                <li>Enter your email and the temporary password above</li>
                <li>Create a new secure password when prompted</li>
                <li>Start managing your expenses!</li>
              </ol>
              
              <p>If you have any questions or need assistance, please contact your administrator or our support team.</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" 
                   style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
                   Login to EXPENXIO
                </a>
              </div>
            </div>
            
            <div class="footer">
              <p>This email was sent by EXPENXIO Expense Management System</p>
              <p>If you received this email in error, please contact your administrator.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    
    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 Email sent successfully!');
      console.log('📧 Preview URL:', nodemailer.getTestMessageUrl(result));
    }
    
    return result;
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, firstName, resetToken) => {
  try {
    const transporter = createTransporter();
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@expenxio.com',
      to: email,
      subject: 'EXPENXIO - Password Reset Request',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold; margin: 20px 0; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            
            <div class="content">
              <h2>Hello ${firstName},</h2>
              
              <p>We received a request to reset your EXPENXIO account password. If you made this request, click the button below to reset your password:</p>
              
              <div style="text-align: center;">
                <a href="${resetUrl}" class="button">Reset Your Password</a>
              </div>
              
              <div class="warning">
                <strong>⚠️ Security Notice:</strong><br>
                This link will expire in 1 hour for security reasons.
                If you didn't request this password reset, please ignore this email.
              </div>
              
              <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>
            </div>
            
            <div class="footer">
              <p>This email was sent by EXPENXIO Expense Management System</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    
    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 Password reset email sent!');
      console.log('📧 Preview URL:', nodemailer.getTestMessageUrl(result));
    }
    
    return result;
  } catch (error) {
    console.error('Password reset email error:', error);
    throw error;
  }
};

module.exports = {
  sendPasswordEmail,
  sendPasswordResetEmail
};