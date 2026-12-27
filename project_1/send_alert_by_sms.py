import geocoder
from twilio.rest import Client

# Your Account SID and Auth Token from twilio.com/console
# It's best practice to store these in a separate config file or environment variables
# For this simple example, we'll put them here.
account_sid = ''
auth_token = ''
twilio_phone_number = '+12296004245' # The phone number provided by Twilio

# The phone number to send the alert to (e.g., your own phone number)
to_phone_number = ''  # The phone number to send the alert to

# --- Get the Location Information ---
# This gets the current public IP address and tries to get location data
g = geocoder.ip('me')

# Check if location data was found
if g.ok:
    location_details = f"{g.street},{g.city}, {g.state}, {g.country}"
else:
    location_details = "Location data not found."

# --- Craft the Message ---
warning_message = "Urgent alert: I'm in danger. Please help me."
alert_message = f"ALERT! {warning_message}\nLocation: {location_details}"

# --- Send the SMS Alert ---
client = Client(account_sid, auth_token)

try:
    message = client.messages.create(
        to=to_phone_number,
        from_=twilio_phone_number,
        body=alert_message
    )
    print(f"Alert sent successfully! Message SID: {message.sid}")
except Exception as e:
    print(f"Failed to send alert. Error: {e}")