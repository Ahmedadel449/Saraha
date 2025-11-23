export const htmlBody = (otp, sub = "Verify Your Email Address") => {
    
return `<!DOCTYPE html>
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Email Verification</title>
<link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/font-awesome/4.7.0/css/font-awesome.min.css" />
<style type="text/css">
    /* Base Styles */
    body {
        margin: 0;
        padding: 0;
        background-color: #e8f0fe;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        line-height: 1.6;
        color: #2c3e50;
        -webkit-text-size-adjust: 100%;
        -ms-text-size-adjust: 100%;
    }

    /* Main Container */
    .main-container {
        max-width: 600px;
        width: 100%;
        margin: 0 auto;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 8px 22px rgba(44, 62, 80, 0.12);
        background-color: #ffffff;
    }

    /* Header */
    .header {
        background: linear-gradient(135deg, #2980b9, #f39c12);
        padding: 35px 20px;
        text-align: center;
        color: #fff;
        font-weight: 700;
        font-size: 36px;
        letter-spacing: 3px;
        text-transform: uppercase;
        user-select: none;
    }

    /* Accent underline */
    .header-underline {
        height: 5px;
        width: 110px;
        background: #fceabb;
        margin: 12px auto 0;
        border-radius: 3px;
        box-shadow: 0 0 14px #f39c12;
    }

    /* Content */
    .content {
        padding: 40px 30px;
        text-align: center;
    }

    .content h1 {
        color: #34495e;
        font-size: 28px;
        margin-bottom: 18px;
        font-weight: 700;
    }

    .content p {
        color: #555555;
        font-size: 16px;
        margin-bottom: 25px;
    }

    /* Verification Code Box */
    .verification-code {
        background: #fef7e7;
        border-radius: 14px;
        padding: 30px;
        margin: 30px 0;
        border: 2px solid #f39c12;
        box-shadow: inset 0 0 14px #f9d37c;
        user-select: all;
    }

    .code {
        font-size: 40px;
        letter-spacing: 12px;
        color: #2980b9;
        font-weight: 900;
        padding: 15px 0;
        margin: 0;
        font-family: 'Courier New', Courier, monospace;
    }

    .expiry-note {
        color: #a67e00;
        font-size: 14px;
        margin-top: 10px;
        font-style: italic;
    }

    /* Button */
    .btn-confirm {
        background: #f39c12;
        color: white !important;
        padding: 14px 36px;
        text-decoration: none;
        border-radius: 50px;
        display: inline-block;
        font-weight: 700;
        font-size: 18px;
        margin: 30px 0;
        box-shadow: 0 6px 18px rgba(243, 156, 18, 0.4);
        transition: background-color 0.3s ease;
    }
    .btn-confirm:hover {
        background: #d48806;
        box-shadow: 0 8px 22px rgba(212, 136, 6, 0.6);
    }

    /* Footer */
    .footer {
        background-color: #dbe9fd;
        padding: 30px 20px;
        text-align: center;
        font-size: 14px;
        color: #536878;
    }

    .footer h3 {
        color: #2c3e50;
        margin-top: 0;
        margin-bottom: 15px;
        font-size: 17px;
        font-weight: 600;
    }

    .social-icon {
        margin: 0 10px;
        display: inline-block;
        transition: transform 0.3s ease;
        filter: grayscale(40%);
    }
    .social-icon:hover {
        transform: scale(1.1);
        filter: none;
    }

    .footer a {
        color: #f39c12;
        text-decoration: none;
        font-weight: 600;
    }
    .footer a:hover {
        text-decoration: underline;
    }

    /* Responsive */
    @media only screen and (max-width: 600px) {
        .main-container {
            width: 100% !important;
            border-radius: 0;
            box-shadow: none;
        }

        .header {
            font-size: 28px;
            padding: 25px 15px;
        }

        .content {
            padding: 30px 20px;
        }

        .content h1 {
            font-size: 22px;
        }

        .verification-code {
            padding: 20px;
            margin: 25px 0;
        }

        .code {
            font-size: 28px;
            letter-spacing: 8px;
        }

        .btn-confirm {
            padding: 12px 28px;
            font-size: 16px;
        }

        .footer {
            padding: 25px 15px;
            font-size: 13px;
        }

        .footer h3 {
            font-size: 15px;
        }
    }
</style>
</head>
<body style="margin:0; padding:20px 0;">
    <center>
        <table border="0" cellpadding="0" cellspacing="0" width="100%">
            <tr>
                <td align="center" valign="top">
                    <!-- Main Container -->
                    <table class="main-container" border="0" cellpadding="0" cellspacing="0" width="600">
                        <!-- Header -->
                        <tr>
                            <td class="header" role="banner">
                                SARAHA
                                <div class="header-underline"></div>
                            </td>
                        </tr>

                        <!-- Content -->
                        <tr>
                            <td class="content">
                                <h1>${sub}</h1>
                                <p>Thank you for signing up! Please use the following verification code to confirm your email address:</p>

                                <div class="verification-code" role="contentinfo" aria-label="Verification code">
                                    <p style="margin: 0 0 10px 0; color: #555;">Your verification code:</p>
                                    <div class="code">${otp}</div>
                                    <p class="expiry-note">This code will expire in 30 minutes</p>
                                </div>

                                <p>If you didn't request this code, you can safely ignore this email.</p>

                                <div style="text-align: center;">
                                    <a href="#" class="btn-confirm" role="button">Confirm Email</a>
                                </div>
                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td class="footer" role="contentinfo">
                                <h3>Connect With Us</h3>
                                <div>
                                    <a href="${process.env.facebookLink}" class="social-icon" aria-label="Facebook">
                                        <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35062_erj5dx.png" width="36" height="36" alt="Facebook" style="border:0; display:block;">
                                    </a>
                                    <a href="${process.env.instegram}" class="social-icon" aria-label="Instagram">
                                        <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35063_zottpo.png" width="36" height="36" alt="Instagram" style="border:0; display:block;">
                                    </a>
                                    <a href="${process.env.twitterLink}" class="social-icon" aria-label="Twitter">
                                        <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group_35064_i8qtfd.png" width="36" height="36" alt="Twitter" style="border:0; display:block;">
                                    </a>
                                </div>
                                <p style="margin: 10px 0 0 0;">
                                    &copy; 2023 Your Company. All rights reserved.<br />
                                    <a href="#" >Privacy Policy</a> | 
                                    <a href="#" >Terms of Service</a>
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </center>
</body>
</html>
`
}