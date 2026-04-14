const { ses } = require("../config/aws");
const { SendEmailCommand } = require("@aws-sdk/client-ses");

const FROM_EMAIL = process.env.FROM_EMAIL;

async function sendWelcomeEmail(email) {
  // ✅ If AWS SES is not available, just log it
  if (!ses) {
    console.log(`📧 Email would be sent (AWS SES not configured):`);
    console.log(`   To: ${email}`);
    console.log(`   From: ${FROM_EMAIL}`);
    console.log(`   Subject: Welcome to Auth App!`);
    return;
  }

  // ✅ Send email via AWS SES (development or production)
  try {
    await ses.send(new SendEmailCommand({
      Source: FROM_EMAIL,
      Destination: { ToAddresses: [email] },
      Message: {
        Subject: { 
          Data: "Welcome to Auth App!",
          Charset: "UTF-8"
        },
        Body: {
          Html: {
            Data: `
              <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;">
                <h1 style="color:#1D9E75;">Welcome aboard!</h1>
                <p>Hi <strong>${email}</strong>,</p>
                <p>Your account has been created successfully. You are all set to log in.</p>
                <p style="margin-top:24px;">
                  <a href="${process.env.FRONTEND_URL}/login"
                     style="background:#1D9E75;color:#fff;padding:12px 24px;
                            border-radius:8px;text-decoration:none;font-weight:500;">
                    Sign in now
                  </a>
                </p>
                <p style="color:#888;font-size:13px;margin-top:24px;">
                  If you did not create this account, please ignore this email.
                </p>
              </div>
            `,
            Charset: "UTF-8"
          }
        }
      }
    }));
    console.log(`✅ Welcome email sent successfully to ${email}`);
  } catch (err) {
    console.error(`❌ Failed to send email to ${email}:`, err.message);
    throw err;
  }
}

module.exports = { sendWelcomeEmail };