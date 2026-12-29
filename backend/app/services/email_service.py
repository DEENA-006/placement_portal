"""
Real Email Verification Service for Campus360
Sends OTP emails via SMTP (Gmail App Password recommended).
Falls back to console logging when EMAIL_ENABLED=False.
"""
import random
import string
import asyncio
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)

# In-memory OTP store: { email -> (otp_code, expires_at) }
# In production, migrate this to Redis or a DB table.
_otp_store: dict[str, tuple[str, datetime]] = {}


def _generate_otp(length: int = 6) -> str:
    """Generates a secure numeric OTP."""
    return "".join(random.choices(string.digits, k=length))


def _get_from_email() -> str:
    return settings.SMTP_FROM_EMAIL or settings.SMTP_USERNAME or "noreply@campus360.in"


async def send_otp_email(to_email: str, otp: str, purpose: str = "Email Verification") -> tuple[bool, str]:
    """
    Sends a real OTP email via SMTP (aiosmtplib).
    Returns (delivered: bool, message: str)
    """
    subject = f"Campus360 – Your {purpose} Code: {otp}"
    body = f"""<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f0fdf4;margin:0;padding:0;">
  <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);border:1px solid #d1fae5;">
    <div style="background:linear-gradient(135deg,#059669 0%,#047857 100%);padding:32px 36px;text-align:center;">
      <div style="font-size:28px;font-weight:900;color:#fff;letter-spacing:-0.5px;">🎓 Campus360</div>
      <div style="font-size:13px;color:#a7f3d0;margin-top:4px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Student Success Platform</div>
    </div>
    <div style="padding:36px;">
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#064e3b;">{purpose}</h2>
      <p style="color:#374151;font-size:14px;margin:0 0 24px;line-height:1.6;">
        Use the verification code below to confirm your email address. This code expires in <strong>{settings.OTP_EXPIRE_MINUTES} minutes</strong>.
      </p>
      <div style="text-align:center;margin:28px 0;">
        <div style="display:inline-block;background:#ecfdf5;border:2px solid #6ee7b7;border-radius:12px;padding:20px 40px;">
          <div style="font-size:40px;font-weight:900;letter-spacing:12px;color:#065f46;font-family:'Courier New',monospace;">{otp}</div>
        </div>
      </div>
      <p style="font-size:12px;color:#9ca3af;text-align:center;margin:0;">
        If you didn't request this, ignore this email – your account remains safe.
      </p>
    </div>
    <div style="background:#f9fafb;padding:16px 36px;border-top:1px solid #e5e7eb;text-align:center;">
      <p style="font-size:11px;color:#9ca3af;margin:0;">Campus360 &copy; {datetime.now().year} &nbsp;|&nbsp; Verified Student Success Platform</p>
    </div>
  </div>
</body>
</html>"""

    if not settings.EMAIL_ENABLED or not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        # Development fallback: print OTP to console
        logger.warning(
            f"[Campus360 OTP – SMTP_NOT_CONFIGURED] To={to_email} | OTP={otp} | Purpose={purpose}"
        )
        print(f"\n{'='*60}")
        print(f"  📧 CAMPUS360 EMAIL VERIFICATION OTP (Dev Mode)")
        print(f"  To      : {to_email}")
        print(f"  Purpose : {purpose}")
        print(f"  OTP Code: {otp}")
        print(f"  Expires : {settings.OTP_EXPIRE_MINUTES} minutes")
        print(f"  Note    : Direct inbox delivery requires SMTP credentials in backend/.env")
        print(f"{'='*60}\n")
        return False, "SMTP credentials are not configured in backend/.env yet."

    def _send_sync():
        import smtplib
        import ssl
        from email.mime.multipart import MIMEMultipart
        from email.mime.text import MIMEText

        msg = MIMEMultipart("alternative")
        msg["From"] = f"{settings.SMTP_FROM_NAME} <{_get_from_email()}>"
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "html", "utf-8"))

        server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20)
        server.ehlo()
        context = ssl.create_default_context()
        server.starttls(context=context)
        server.ehlo()
        clean_pw = settings.SMTP_PASSWORD.replace(" ", "")
        server.login(settings.SMTP_USERNAME, clean_pw)
        server.sendmail(_get_from_email(), [to_email], msg.as_string())
        server.quit()

    try:
        await asyncio.to_thread(_send_sync)
        logger.info(f"OTP email sent successfully to {to_email}")
        return True, f"Verification code sent to {to_email}."

    except Exception as e:
        logger.error(f"Failed to send OTP email to {to_email}: {e}")
        return False, f"SMTP delivery failed: {str(e)}"


def store_otp(email: str, otp: str) -> None:
    """Stores an OTP with its expiry time."""
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
    _otp_store[email.lower().strip()] = (otp, expires_at)


def verify_otp(email: str, otp_input: str) -> tuple[bool, str]:
    """
    Verifies OTP for an email.
    Returns (is_valid: bool, message: str)
    """
    key = email.lower().strip()
    entry = _otp_store.get(key)

    if not entry:
        return False, "No verification code found. Please request a new one."

    stored_otp, expires_at = entry

    # Make expires_at timezone-aware if needed
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if datetime.now(timezone.utc) > expires_at:
        _otp_store.pop(key, None)
        return False, "Verification code has expired. Please request a new one."

    if stored_otp != otp_input.strip():
        return False, "Incorrect verification code. Please check and try again."

    # Valid – remove from store after successful verification
    _otp_store.pop(key, None)
    return True, "Email verified successfully."


def invalidate_otp(email: str) -> None:
    """Clears any pending OTP for an email."""
    _otp_store.pop(email.lower().strip(), None)


async def generate_and_send_otp(email: str, purpose: str = "Email Verification") -> tuple[str, bool, str]:
    """Generates an OTP, stores it, and sends the email. Returns (otp, delivered, message)."""
    otp = _generate_otp(6)
    store_otp(email, otp)
    delivered, message = await send_otp_email(email, otp, purpose)
    return otp, delivered, message
