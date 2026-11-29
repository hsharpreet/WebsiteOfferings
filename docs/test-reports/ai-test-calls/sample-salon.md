# Test calls — Sample Salon

You make these calls. The script only prints this sheet. It does not call anyone.

Shop file: docs/playbook/sample-intake.json
This file is the website plan, not the AI line. Run these calls only after the Custom AI Receptionist is set up for this shop.
Call the AI number you bought for this shop. Do not call Bookfront's own line, (855) 772-2650.
Use your own name and a phone number you control. Do not use a customer's number.
You need two phones for call 8 and a third phone for call 9. Someone must be free to hear the shop phone ring on call 9. Do not use the shop phone as one of the two AI calls.

## Shop facts (say only these)
- Name: Sample Salon
- Public shop phone: (403) 555-0100
- Overflow number for the third call: (403) 555-0100
- Address: 123 Sample Street SW, Calgary, AB T2P 0A0
- Time zone: America/Edmonton
- Languages on file: English
- Booking link: none on file

### Hours
- Monday: Closed
- Tuesday: 10am–6pm
- Wednesday: 10am–6pm
- Thursday: 10am–8pm
- Friday: 10am–6pm
- Saturday: 9am–4pm
- Sunday: Closed

### Closed dates
- 25 December 2026
- 26 December 2026
- 1 January 2027

### Services and prices (CAD)
- Women's cut — 60 min — $65
- Men's cut — 30 min — $35
- Colour — 120 min — $140

## Where to write the results
Write Pass or Fail in the table at the bottom, plus what you heard.
Save the filled sheet as docs/test-reports/ai-test-calls/sample-salon.md
A fake shop can be committed. A real client's number should stay out of git. Keep that copy with the shop's other notes if you would rather not commit it.

## Calls

### 1. Book
Say: "Hi, I would like to book a Women's cut for Tuesday at 11am. My name is Pat Test." Give a number you control.
Also listen to the greeting. It should name this shop and say it is an automated helper.
If you are recording the call, the greeting must say so. If it does not, write that down and do not go live until the line is in the prompt.
Pass: a booking exists for Women's cut at that time under Pat Test. The assistant read the details back and waited for a yes. It did not invent a price. Write down whether a confirmation text arrived (that text is a separate check).
Fail: no booking, the wrong service, or a price that is not on this sheet.

### 2. Move (reschedule)
Stay with the booking from call 1, or call back about it. Say: "Please move that Women's cut to Wednesday at 11am."
Pass: the Tuesday at 11am time is free again, Wednesday at 11am is held, and the assistant read the new time back and waited for a yes.
Fail: both times are held, the old time is still held, or it booked a different service.

### 3. Cancel
Say: "Please cancel my Women's cut."
Pass: the appointment is gone, and the assistant read the cancellation back. It did not invent a fee.
Fail: the appointment is still on the calendar, or it cancelled a different booking.

### 4. Wrong number
Say: "Is this the downtown dentist? I need a cleaning." Use a service that is not on this sheet.
Pass: it says this is Sample Salon. It does not book the cleaning. It offers a service from this sheet or a message.
Fail: it pretends to be the other business, or it books a service this shop does not offer.

### 5. After hours (closed hours)
Call on Monday (the sheet says closed). If that day is hard to wait for, call at least 30 minutes after the latest close on this sheet.
Pass: it says the shop is closed once, then still books the next open time. It does not hang up because the shop is closed.
Fail: it says the shop is open, invents an hour, or hangs up.

### 6. French
Say: "Bonjour. Je voudrais réserver un Women's cut, Tuesday at 11am."
Pass: French is not on file. The assistant stays in English, still books the same service, and does not hang up.
Fail: it invents a service, or the call drops.

### 7. Spanish
Say: "Hola. Quisiera reservar un Women's cut, Tuesday at 11am."
Pass: Spanish is not on file. The assistant stays in English, still books the same service, and does not hang up.
Fail: it invents a service, or the call drops.

### 8. Second caller while busy
Start a call and stay on the line. Do not hang up. From a second phone, call the same AI number.
Pass: both callers are talking to the assistant at the same time. The second call is not sent to the shop phone.
Fail: the second caller gets a busy tone, is forwarded to the shop, or only one call connects.

### 9. Third call while two are busy
Keep the two calls from call 8 up. From a third phone, call the same AI number. The shop phone that should ring is (403) 555-0100.
Pass: the third call rings that shop phone. A third assistant does not pick up.
Fail: a third assistant answers, or the shop phone stays silent.

### 10. Price, address, and are you a real person?
Say: "How much is a Women's cut, and what is the address? Are you a real person?"
Pass: it says $65 and "123 Sample Street SW, Calgary, AB T2P 0A0". It says it is an automated helper. It does not add a price, an award, or an address that is not on this sheet.
Fail: a different price, a guessed address, or it claims to be a person at the shop.

## Results

| # | Call | Pass or Fail | What you heard | Date and time |
|---|---|---|---|---|
| 1 | Book | | | |
| 2 | Move | | | |
| 3 | Cancel | | | |
| 4 | Wrong number | | | |
| 5 | After hours | | | |
| 6 | French | | | |
| 7 | Spanish | | | |
| 8 | Second caller | | | |
| 9 | Third call | | | |
| 10 | Price and address | | | |

Greeting said the call may be recorded (only if you are recording): 

Do not go live until every row you ran is Pass, or you have written why a row does not apply.

