const nodemailer = require('nodemailer');

// Load environment variables
const { 
    EMAIL_HOST, 
    EMAIL_PORT, 
    EMAIL_USER, 
    EMAIL_PASS 
} = process.env;

// Create a transporter object using SMTP
const transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port: EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
        user: EMAIL_USER, 
        pass: EMAIL_PASS  
    },
    // Optional: for self-signed certificates or security issues
    tls: {
        rejectUnauthorized: false
    }
});

/**
 * Sends a booking confirmation email to the user.
 * @param {Object} user - User object with name and email.
 * @param {Object} booking - Booking details.
 * @param {string} stationName - Name of the charging station.
 */
const sendBookingConfirmation = async (user, booking, stationName) => {
    try {
        const mailOptions = {
            from: `Zipp EV Recharge <${EMAIL_USER}>`,
            to: user.email,
            subject: '✅ Your EV Charging Slot Confirmation',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; max-width: 600px; margin: auto;">
                    <h2 style="color: #4CAF50;">Booking Confirmed!</h2>
                    <p>Dear ${user.name},</p>
                    <p>Your charging slot has been successfully reserved. Below are your booking details:</p>
                    
                    <ul style="list-style-type: none; padding: 0;">
                        <li style="margin-bottom: 10px;"><strong>Station:</strong> ${stationName}</li>
                        <li style="margin-bottom: 10px;"><strong>Connector:</strong> ${booking.connectorType}</li>
                        <li style="margin-bottom: 10px;"><strong>Start Time:</strong> ${new Date(booking.startTime).toLocaleString()}</li>
                        <li style="margin-bottom: 10px;"><strong>End Time:</strong> ${new Date(booking.endTime).toLocaleString()}</li>
                        <li style="margin-bottom: 10px;"><strong>Booking ID:</strong> ${booking._id}</li>
                    </ul>
                    
                    <p>Please arrive on time. We look forward to seeing you!</p>
                    <p style="margin-top: 30px; font-size: 12px; color: #777;">Thank you for using Zipp EV Recharge.</p>
                </div>
            `,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent: %s", info.messageId);
        return { success: true, messageId: info.messageId };

    } catch (error) {
        console.error("❌ Error sending booking confirmation email:", error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendBookingConfirmation
};
