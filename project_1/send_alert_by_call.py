from twilio.rest import Client
from twilio.twiml.voice_response import VoiceResponse
import geocoder
import time

# Your Twilio and recipient details
account_sid = 'ac_sid'
auth_token = 'auth_token'
twilio_phone_number = '+12296004245' # The phone number provided by Twili
to_phone_number = ''  # The phone number to send the alert to

# --- The function to make the voice call ---
def make_voice_alert_call():
    """Function to get location and make a voice call alert."""
    try:
        # Get the location information
        g = geocoder.ip('me')
        if g.ok:
            location_details = f"{g.city}, {g.state}, {g.country}"
        else:
            location_details = "Location data not found."

        # Craft the message that will be spoken
        warning_message = "Urgent voice alert. I'm in danger. Please help me."
        
        # Create TwiML to be spoken by Twilio
        response = VoiceResponse()
        response.say(warning_message, voice='alice cooper')  # You can choose a different voice
        response.say(f"The location of the alert is: {location_details}")

        # The 'twiml' parameter tells Twilio to execute these instructions
        client = Client(account_sid, auth_token)
        call = client.calls.create(
            twiml=str(response),
            to=to_phone_number,
            from_=twilio_phone_number
        )
        
        print(f"Voice alert initiated successfully! Call SID: {call.sid}")
        
    except Exception as e:
        print(f"Failed to initiate voice alert. Error: {e}")

# --- Example of how to trigger the voice alert ---
if __name__ == "__main__":
    print("Initiating a voice call alert...")
    make_voice_alert_call()